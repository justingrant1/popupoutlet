import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Marks the order paid (idempotent) and guarantees order + order_items exist:
 * if the pending row written by /api/checkout is missing (e.g. a transient DB error back then),
 * it is rebuilt from the Stripe session. DB failures return 500 so Stripe retries the webhook.
 */
async function recordPaidOrder(session: Stripe.Checkout.Session) {
  const sb = supabaseAdmin();

  const found = await sb.from("orders").select("id").eq("stripe_session_id", session.id).maybeSingle();
  if (found.error) throw new Error("orders lookup: " + found.error.message);

  const fields = {
    status: "paid",
    email: session.customer_details?.email ?? null,
    stripe_payment_intent: typeof session.payment_intent === "string" ? session.payment_intent : null,
    amount_total: session.amount_total ?? null,
    currency: session.currency ?? "usd",
  };

  let orderId = found.data?.id as string | undefined;
  if (orderId) {
    const up = await sb.from("orders").update(fields).eq("id", orderId);
    if (up.error) throw new Error("orders update: " + up.error.message);
  } else {
    const ins = await sb.from("orders").insert({ stripe_session_id: session.id, ...fields }).select("id").single();
    if (ins.error || !ins.data) throw new Error("orders insert: " + (ins.error?.message || "no row"));
    orderId = ins.data.id as string;
  }

  const items = await sb.from("order_items").select("id", { count: "exact", head: true }).eq("order_id", orderId);
  if (items.error) throw new Error("order_items count: " + items.error.message);
  if ((items.count || 0) === 0) {
    const lines = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100, expand: ["data.price.product"] });
    const rows = lines.data.map((li) => {
      const product = li.price?.product as Stripe.Product | undefined;
      const qty = li.quantity || 1;
      const name = product?.name || li.description || "Item";
      const [title, ...rest] = name.split(" — ");
      return {
        order_id: orderId,
        product_handle: product?.metadata?.handle || "unknown",
        sku: product?.metadata?.sku || "unknown",
        title,
        variant: rest.join(" — ") || null,
        unit_amount: li.price?.unit_amount ?? Math.round((li.amount_subtotal || 0) / qty),
        quantity: qty,
      };
    });
    if (rows.length) {
      const ins = await sb.from("order_items").insert(rows);
      if (ins.error) throw new Error("order_items insert: " + ins.error.message);
    }
  }
}

export async function POST(req: NextRequest) {
  if (!stripe) return NextResponse.json({ error: "no stripe" }, { status: 500 });

  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const raw = await req.text();

  let event;
  try {
    if (sig && secret) {
      event = stripe.webhooks.constructEvent(raw, sig, secret);
    } else if (process.env.NODE_ENV !== "production") {
      // Dev-only fallback if no signing secret configured.
      event = JSON.parse(raw);
    } else {
      // Never accept unverified webhook payloads in production.
      return NextResponse.json(
        { error: "Webhook signature verification is not configured" },
        { status: 400 }
      );
    }
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  const paidEvent =
    event.type === "checkout.session.async_payment_succeeded" ||
    (event.type === "checkout.session.completed" && event.data.object?.payment_status === "paid");

  if (paidEvent) {
    // SKIP_SUPABASE_ORDERS=true is for local tests that must not touch the orders tables.
    if (process.env.SKIP_SUPABASE_ORDERS !== "true") {
      try {
        await recordPaidOrder(event.data.object as Stripe.Checkout.Session);
      } catch (err: any) {
        console.error("[webhook] order recording failed:", err?.message);
        // 500 => Stripe retries with backoff, so the order is not silently lost.
        return NextResponse.json({ error: "order recording failed" }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
