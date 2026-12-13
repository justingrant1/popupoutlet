"use client";

import ProductCard from "./ProductCard";
import ListTracker from "./ListTracker";
import type { StoreProduct } from "@/lib/store-types";

/** Product grid + GA4 view_item_list. `eagerCount` cards load eagerly (above the fold). */
export default function Grid({
  products,
  list,
  eagerCount = 0,
  id,
}: {
  products: StoreProduct[];
  list: string;
  eagerCount?: number;
  id?: string;
}) {
  return (
    <>
      <ListTracker name={list} products={products} />
      <div className="grid" id={id}>
        {products.map((p, i) => (
          <ProductCard key={p.handle} p={p} list={list} index={i + 1} eager={i < eagerCount} />
        ))}
      </div>
    </>
  );
}
