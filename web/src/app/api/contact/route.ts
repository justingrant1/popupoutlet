import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/contact - contact + trade-quote enquiries.
 *
 * Protections: strict validation + length limits, hidden honeypot, minimum fill time, per-IP
 * rate limit (durable via Supabase RPC `enquiry_rate_hit`, in-memory fallback), request size cap,
 * same-origin check, control-character stripping and HTML-escaped email bodies.
 *
 * Storage: Supabase table `enquiries` (see supabase/migrations/2026-12-12_enquiries.sql).
 * Email:   Resend, ONLY when RESEND_API_KEY, ENQUIRY_TO_EMAIL and ENQUIRY_FROM_EMAIL are all set.
 *          With any of them missing the enquiry is still stored and the email is marked "skipped".
 *          ENQUIRY_DRY_RUN=true validates and responds OK without storing or sending anything.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TOPICS = ["product", "shipping", "return", "damage", "warranty", "privacy", "other"];
const TOPIC_LABEL: Record<string, string> = {
  product: "Product question",
  shipping: "Shipping or tracking",
  return: "Return request",
  damage: "Damaged or defective item",
  warranty: "Warranty claim",
  privacy: "Privacy request",
  other: "Other question",
};

const mem = new Map<string, number[]>();
function memLimited(key: string): boolean {
  const now = Date.now();
  const recent = (mem.get(key) || []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  mem.set(key, recent);
  if (mem.size > 5000) mem.clear();
  return recent.length > 5;
}

function clean(v: unknown, max: number): string {
  return typeof v === "string"
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/\s+/g, " ").trim().slice(0, max)
    : "";
}
function cleanMultiline(v: unknown, max: number): string {
  return typeof v === "string"
    ? v.replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max)
    : "";
}
function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser / same-origin navigations may omit it
  try {
    const o = new URL(origin).host;
    const h = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
    return o === h;
  } catch {
    return false;
  }
}

async function sendEmail(e: {
  kind: string; name: string; email: string; phone: string; subject: string; lines: [string, string][]; message: string;
}): Promise<"sent" | "failed" | "skipped"> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  if (!key || !to || !from) return "skipped";
  const rows = e.lines
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(k)}</td><td>${esc(v)}</td></tr>`)
    .join("");
  const html = `<table style="font:14px/1.5 Arial,sans-serif">${rows}</table><p style="font:14px/1.6 Arial,sans-serif;white-space:pre-wrap">${esc(e.message)}</p>`;
  const text = e.lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n") + "\n\n" + e.message;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: to.split(",").map((s) => s.trim()).filter(Boolean),
        reply_to: e.email,
        subject: e.subject,
        html,
        text,
      }),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Request not allowed." }, { status: 403 });

  const len = Number(req.headers.get("content-length") || 0);
  if (len > 20_000) return NextResponse.json({ error: "Message is too large." }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot or inhumanly fast submit: pretend success so bots move on, store nothing.
  const elapsed = Number(body.elapsed);
  if ((typeof body.website === "string" && body.website.trim() !== "") || (Number.isFinite(elapsed) && elapsed < 1500)) {
    return NextResponse.json({ ok: true });
  }

  const kind = body.kind === "trade" ? "trade" : "contact";
  const name = clean(body.name, 100);
  const email = clean(body.email, 200).toLowerCase();
  const phone = clean(body.phone, 40);
  const message = cleanMultiline(body.message, 2000);
  const topic = TOPICS.includes(String(body.topic)) ? String(body.topic) : null;
  const order = clean(body.order, 70);
  const project = clean(body.project, 100);
  const model = clean(body.model, 140);
  const qtyRaw = clean(body.quantity, 10);
  const quantity = qtyRaw ? Number(qtyRaw) : null;
  const page = clean(body.page, 200);

  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Please enter your name.";
  if (!EMAIL_RE.test(email)) fields.email = "Please enter a valid email address.";
  if (message.length < 5) fields.message = "Please write a short message.";
  if (kind === "trade" && project.length < 2) fields.project = "Please tell us about the company or project.";
  if (quantity !== null && (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000))
    fields.quantity = "Please enter a whole number of units.";
  if (Object.keys(fields).length) {
    return NextResponse.json({ error: "Please check the highlighted fields.", fields }, { status: 400 });
  }

  // Dry run: everything validated, nothing stored or sent (used for local/staging smoke tests).
  if (process.env.ENQUIRY_DRY_RUN === "true") return NextResponse.json({ ok: true, dryRun: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ipHash = createHash("sha256").update(`${process.env.ENQUIRY_IP_SALT || "po"}:${ip}`).digest("hex");

  let sb: ReturnType<typeof supabaseAdmin> | null = null;
  try {
    sb = supabaseAdmin();
  } catch {
    sb = null;
  }

  // Durable per-IP limit (needs the migration); falls back to in-memory if the RPC is unavailable.
  let limited = false;
  if (sb) {
    const { data, error } = await sb.rpc("enquiry_rate_hit", { p_ip_hash: ipHash, p_limit: 5 });
    limited = error ? memLimited(ipHash) : data === false;
  } else {
    limited = memLimited(ipHash);
  }
  if (limited) {
    return NextResponse.json({ error: "Too many messages from this connection. Please try again later." }, { status: 429 });
  }

  if (!sb) {
    return NextResponse.json(
      { error: "We can't take messages online right now. Please email support@popupoutlet.com." },
      { status: 503 }
    );
  }

  const { data: row, error: insertError } = await sb
    .from("enquiries")
    .insert({
      kind,
      topic,
      name,
      email,
      phone: phone || null,
      order_number: order || null,
      project: project || null,
      model: model || null,
      quantity,
      message,
      page: page || null,
      ip_hash: ipHash,
      user_agent: clean(req.headers.get("user-agent"), 300) || null,
    })
    .select("id")
    .single();

  if (insertError || !row) {
    return NextResponse.json(
      { error: "We couldn't save your message. Please try again, or email support@popupoutlet.com." },
      { status: 500 }
    );
  }

  const subject =
    kind === "trade"
      ? `Trade quote request - ${project}`
      : `Contact: ${TOPIC_LABEL[topic || "other"] || "Question"} - ${name}`;
  const status = await sendEmail({
    kind,
    name,
    email,
    phone,
    subject,
    lines: [
      ["Type", kind],
      ["Name", name],
      ["Email", email],
      ["Phone", phone],
      ["Topic", topic ? TOPIC_LABEL[topic] : ""],
      ["Order number", order],
      ["Project", project],
      ["Model and finish", model],
      ["Quantity", quantity ? String(quantity) : ""],
      ["Page", page],
    ],
    message,
  });
  await sb.from("enquiries").update({ email_status: status }).eq("id", row.id);

  // The enquiry is safely stored even if the notification email could not be sent.
  return NextResponse.json({ ok: true });
}
