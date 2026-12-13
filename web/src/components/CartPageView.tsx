"use client";

import Link from "next/link";
import Icon from "./Icon";
import Grid from "./Grid";
import { useCart } from "./CartProvider";
import { useStore } from "./StoreProvider";
import { useCheckout } from "@/lib/useCheckout";
import { CartLines, EmptyCart, PointPodAddOn, ShippingNote, SummaryBox, UndoBox } from "./CartView";

/** /cart - same cart state as the drawer (localStorage "mps_cart_v1"), laid out like the reference. */
export default function CartPageView() {
  const { items, saved, hydrated, removed } = useCart();
  const { products } = useStore();
  const { start, loading, error } = useCheckout();

  if (!hydrated) {
    return (
      <section id="cartPage" className="wrap page-wrap" aria-busy="true">
        <div className="crumb"><Link href="/">Home</Link><i><Icon name="down" size={15} /></i><span>Your cart</span></div>
        <div className="basket-title"><h1>Your cart</h1></div>
      </section>
    );
  }

  const inCart = new Set(items.map((i) => i.handle));
  const related = products
    .filter((p) => !inCart.has(p.handle))
    .sort((a, b) => Number(saved.includes(b.handle)) - Number(saved.includes(a.handle)))
    .slice(0, 4);
  const hole = products.find((p) => p.handle === "hole-saw-4-for-point-pod");

  return (
    <section id="cartPage" className="wrap page-wrap">
      <div className="crumb">
        <Link href="/">Home</Link>
        <i><Icon name="down" size={15} /></i>
        <Link href="/collections/all">Shop</Link>
        <i><Icon name="down" size={15} /></i>
        <span>Your cart</span>
      </div>
      {items.length ? (
        <>
          <div className="basket-title">
            <h1>Your cart</h1>
            <Link className="link" href="/collections/all">Continue shopping</Link>
          </div>
          <div className="basket-layout">
            <div>
              <ShippingNote />
              <UndoBox />
              <CartLines />
              <PointPodAddOn hole={hole} />
            </div>
            <aside>
              <SummaryBox mode="page" onCheckout={start} loading={loading} error={error} />
              <div className="cart-help">
                <Link href="/returns">30-day returns on eligible items</Link>
                <Link href="/contact">Need help with your order?</Link>
              </div>
            </aside>
          </div>
        </>
      ) : (
        <>
          {removed ? <UndoBox /> : null}
          <EmptyCart heading="h1" />
        </>
      )}
      {related.length > 0 && (
        <section className="cart-related">
          <h2>{saved.length ? "More to explore" : "You may also like"}</h2>
          <Grid products={related} list="Cart recommendations" />
        </section>
      )}
    </section>
  );
}
