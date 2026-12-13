"use client";

import { useCallback, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { gaEvent } from "@/lib/analytics";

/**
 * One call hands every selected SKU + quantity to the real checkout (/api/checkout, which
 * re-prices each SKU on the server and creates the Stripe Checkout session), then redirects.
 */
export function useCheckout() {
  const { items, subtotal } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const start = useCallback(async () => {
    if (!items.length || loading) return;
    setLoading(true);
    setError("");
    gaEvent("begin_checkout", {
      currency: "USD",
      value: Number(subtotal.toFixed(2)),
      items: items.map((i) => ({
        item_id: i.sku,
        item_name: i.title,
        item_variant: i.variant || undefined,
        price: Number(i.price.toFixed(2)),
        quantity: i.qty,
      })),
    });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ sku: i.sku, handle: i.handle, qty: i.qty })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error || "We couldn't start checkout. Please try again.");
    } catch {
      setError("Network problem while starting checkout. Please try again.");
    }
    setLoading(false);
  }, [items, subtotal, loading]);

  return { start, loading, error, clearError: () => setError("") };
}
