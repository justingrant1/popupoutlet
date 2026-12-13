"use client";

import { useEffect } from "react";
import { gaEvent } from "@/lib/analytics";
import { useCart } from "./CartProvider";

export type PurchasePayload = {
  transaction_id: string;
  currency: string;
  value: number;
  tax: number;
  shipping: number;
  coupon?: string;
  items: { item_id: string; item_name: string; item_variant?: string; price: number; quantity: number }[];
};

/**
 * Sends GA4 `purchase` exactly once per Stripe session, and ONLY with data the server obtained from
 * Stripe after confirming payment_status === "paid" (this component is rendered by the server
 * page only in that case). Duplicate protection, in layers:
 *   1. localStorage flag per transaction id (survives refresh, back/forward, repeat visits),
 *   2. sessionStorage flag (when localStorage is unavailable),
 *   3. GA4 itself de-duplicates purchases that share a transaction_id.
 * Also empties the local cart: the order is paid.
 */
export default function PurchaseTracker({ purchase }: { purchase: PurchasePayload }) {
  const { clear, hydrated } = useCart();

  useEffect(() => {
    // Wait for the cart provider to hydrate from localStorage first; otherwise its hydration
    // effect would restore the old cart right after we clear it.
    if (!hydrated) return;
    clear();
    const key = `po_purchase_${purchase.transaction_id}`;
    let seen = false;
    try {
      seen = !!localStorage.getItem(key) || !!sessionStorage.getItem(key);
    } catch {}
    if (seen) return;
    try {
      localStorage.setItem(key, String(Date.now()));
    } catch {}
    try {
      sessionStorage.setItem(key, "1");
    } catch {}
    gaEvent("purchase", purchase);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [purchase.transaction_id, hydrated]);

  return null;
}
