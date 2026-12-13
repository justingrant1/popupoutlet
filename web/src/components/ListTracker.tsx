"use client";

import { useEffect, useRef } from "react";
import { gaEvent, gaItem } from "@/lib/analytics";
import type { StoreProduct } from "@/lib/store-types";

/** Fires GA4 view_item_list once per distinct list contents (renders nothing). */
export default function ListTracker({ name, products }: { name: string; products: StoreProduct[] }) {
  const last = useRef("");
  const sig = products.map((p) => p.handle).join("|");
  useEffect(() => {
    if (!products.length || last.current === sig) return;
    last.current = sig;
    gaEvent("view_item_list", {
      item_list_name: name,
      items: products.map((p, i) => gaItem(p, null, { item_list_name: name, index: i + 1 })),
    });
  }, [name, products, sig]);
  return null;
}
