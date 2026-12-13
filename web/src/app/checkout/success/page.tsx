import type { Metadata } from "next";
import Link from "next/link";
import PurchaseTracker, { type PurchasePayload } from "@/components/PurchaseTracker";
import Icon from "@/components/Icon";
import { stripe } from "@/lib/stripe";
import { NOINDEX } from "@/lib/seo";

// Utility page: never indexed, no canonical (so it can't inherit the homepage's), always dynamic.
export const metadata: Metadata = {
  title: "Order confirmed",
  ...NOINDEX,
};
export const dynamic = "force-dynamic";

const SESSION_RE = /^cs_(test|live)_[A-Za-z0-9]+$/;

async function paidPurchase(sessionId: string | undefined): Promise<PurchasePayload | null> {
  if (!sessionId || !SESSION_RE.test(sessionId) || !stripe) return null;
  try {
    const s = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items.data.price.product", "total_details.breakdown"],
    });
    // Only a server-confirmed paid session may produce a purchase event.
    if (s.payment_status !== "paid") return null;
    const items = (s.line_items?.data || []).map((li) => {
      const product = li.price?.product as { metadata?: Record<string, string>; name?: string } | undefined;
      const qty = li.quantity || 1;
      return {
        item_id: product?.metadata?.sku || li.price?.id || "unknown",
        item_name: product?.name || li.description || "Item",
        price: Number(((li.amount_total ?? li.amount_subtotal ?? 0) / 100 / qty).toFixed(2)),
        quantity: qty,
      };
    });
    const promo = s.total_details?.breakdown?.discounts?.[0]?.discount?.coupon?.name || undefined;
    return {
      transaction_id: s.id,
      currency: (s.currency || "usd").toUpperCase(),
      value: Number(((s.amount_total || 0) / 100).toFixed(2)),
      tax: Number(((s.total_details?.amount_tax || 0) / 100).toFixed(2)),
      shipping: Number(((s.total_details?.amount_shipping || 0) / 100).toFixed(2)),
      coupon: promo,
      items,
    };
  } catch {
    return null;
  }
}

export default async function SuccessPage({ searchParams }: { searchParams?: { session_id?: string } }) {
  const purchase = await paidPurchase(searchParams?.session_id);

  if (!purchase) {
    // No session, or Stripe does not report it as paid: no analytics, no "paid" claim.
    return (
      <div className="wrap page-wrap">
        <div className="confirm">
          <h1>We couldn’t confirm your order</h1>
          <p>
            If you just completed a payment, check your email for a receipt from Stripe, or contact us with your
            order details and we’ll look into it right away.
          </p>
          <Link className="btn gold" href="/contact?topic=shipping">Contact support</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap page-wrap">
      <PurchaseTracker purchase={purchase} />
      <div className="confirm">
        <div className="tick"><Icon name="bolt" size={28} /></div>
        <h1>Thank you for your order!</h1>
        <p>
          Your payment was successful and a confirmation email is on its way. Your pop-up outlet will ship within 1–2
          business days.
        </p>
        <Link className="btn gold" href="/collections/all">Continue shopping</Link>
      </div>
    </div>
  );
}
