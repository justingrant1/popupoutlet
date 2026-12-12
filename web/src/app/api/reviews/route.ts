import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getProduct } from "@/lib/catalog";
import { supabaseAdmin, REVIEWS_TAG } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/reviews — customer review submission.
 *  - Email matches a PAID order containing this product → verified + published immediately.
 *  - Otherwise                                          → saved as 'pending' for manual approval
 *    (Supabase Table Editor → reviews → set status = 'published').
 * Reviews are never fabricated: nothing is shown or counted until a real customer submits it.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort per-instance rate limit (serverless instances don't share memory, so this only
// slows down naive abuse; the unique (product, email) index is the hard guarantee).
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

function clean(v: unknown, max: number): string {
  return typeof v === "string"
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/\s+/g, " ").trim().slice(0, max)
    : "";
}

/** Escape LIKE wildcards so an email can be matched case-insensitively and literally. */
function likeLiteral(s: string): string {
  return s.replace(/[\\%_]/g, (c) => "\\" + c);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real users never see or fill this field. Pretend success so bots move on.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true, status: "pending" });
  }

  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  }

  const handle = clean(body.handle, 200);
  const product = getProduct(handle);
  if (!product) return NextResponse.json({ error: "Unknown product." }, { status: 400 });

  const rating = Number(body.rating);
  const author = clean(body.author, 60);
  const email = clean(body.email, 200).toLowerCase();
  const title = clean(body.title, 120);
  const text = typeof body.body === "string" ? body.body.replace(/\r\n/g, "\n").trim().slice(0, 3000) : "";

  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return NextResponse.json({ error: "Please choose a star rating." }, { status: 400 });
  if (author.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (title.length < 3) return NextResponse.json({ error: "Please add a short title." }, { status: 400 });
  if (text.length < 10) return NextResponse.json({ error: "Please write at least a sentence or two." }, { status: 400 });

  let sb;
  try {
    sb = supabaseAdmin();
  } catch {
    return NextResponse.json({ error: "Reviews are temporarily unavailable." }, { status: 503 });
  }

  // Verified buyer? Look for a PAID order with this email that contains this product.
  let verified = false;
  let orderId: string | null = null;
  try {
    const { data } = await sb
      .from("order_items")
      .select("order_id, orders!inner(status, email)")
      .eq("product_handle", handle)
      .eq("orders.status", "paid")
      .ilike("orders.email", likeLiteral(email))
      .limit(1);
    if (data && data.length) {
      verified = true;
      orderId = (data[0] as { order_id: string }).order_id;
    }
  } catch {
    // If the lookup fails we simply treat the review as unverified/pending.
  }

  const status = verified ? "published" : "pending";
  const { error } = await sb.from("reviews").insert({
    product_handle: handle,
    author,
    email,
    rating,
    title,
    body: text,
    verified,
    order_id: orderId,
    status,
  });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "You've already reviewed this product. Thank you!" }, { status: 409 });
    }
    return NextResponse.json({ error: "We couldn't save your review. Please try again." }, { status: 500 });
  }

  if (status === "published") revalidateTag(REVIEWS_TAG);
  return NextResponse.json({ ok: true, status });
}
