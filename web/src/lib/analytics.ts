import type { StoreProduct, StoreVariant } from "./store-types";

/**
 * GA4 ecommerce helpers (property is configured in layout.tsx and left unchanged).
 * Events are queued on window.dataLayer if gtag has not loaded yet, so nothing is lost.
 * The `purchase` event is NOT sent from here for normal flows — it is only emitted by
 * <PurchaseTracker/> after the server has confirmed payment with Stripe.
 */
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type GaItem = {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  item_variant?: string;
  item_list_name?: string;
  index?: number;
  price: number;
  quantity?: number;
};

export function gaEvent(name: string, params: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      // Same stub Google's snippet defines: gtag.js only replays `arguments` objects.
      window.gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        (window.dataLayer as unknown[]).push(arguments);
      };
    }
    window.gtag("event", name, params);
  } catch {
    /* analytics must never break the storefront */
  }
}

export function gaItem(
  p: StoreProduct,
  v?: StoreVariant | null,
  extra: Partial<GaItem> = {}
): GaItem {
  return {
    item_id: v?.sku || p.handle,
    item_name: p.title,
    item_brand: p.brand,
    item_category: p.lift ? "Pop-Up Outlet" : "Accessory",
    item_variant: v?.label || undefined,
    price: Number((v?.price ?? p.price).toFixed(2)),
    ...extra,
  };
}

export function gaValue(items: GaItem[]): number {
  return Number(items.reduce((n, i) => n + i.price * (i.quantity || 1), 0).toFixed(2));
}
