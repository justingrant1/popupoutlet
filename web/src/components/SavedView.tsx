"use client";

import Link from "next/link";
import Icon from "./Icon";
import Grid from "./Grid";
import { useCart } from "./CartProvider";
import { useStore } from "./StoreProvider";

/** /saved - products saved with the heart (localStorage "popup-saved", by handle). */
export default function SavedView() {
  const { saved, hydrated } = useCart();
  const { products } = useStore();
  const list = saved.map((h) => products.find((p) => p.handle === h)).filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <section className="wrap page-wrap" id="savedPage">
      <div className="crumb">
        <Link href="/">Home</Link>
        <i><Icon name="down" size={15} /></i>
        <span>Saved products</span>
      </div>
      <h1>Saved products</h1>
      <div id="savedGrid">
        {!hydrated ? null : list.length ? (
          <Grid products={list} list="Saved products" />
        ) : (
          <div className="nothing">
            <Icon name="heart" size={42} />
            <h2>No saved products yet</h2>
            <p>Use the heart on a product to save it on this device.</p>
            <Link href="/collections/all" className="btn gold">Explore products</Link>
          </div>
        )}
      </div>
    </section>
  );
}
