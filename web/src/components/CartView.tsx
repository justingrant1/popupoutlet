"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "./Icon";
import { useCart, type CartItem } from "./CartProvider";
import { useStore } from "./StoreProvider";
import { displayLabel, money, type StoreProduct, type StoreVariant } from "@/lib/store-types";

export type CartMode = "drawer" | "page";

function lineLink(p: StoreProduct | undefined, i: CartItem) {
  if (!p) return `/products/${i.handle}`;
  return p.variants.length > 1 ? `${p.url}?variant=${encodeURIComponent(i.sku)}` : p.url;
}

export function Stepper({
  qty,
  onChange,
  label = "Quantity",
}: {
  qty: number;
  onChange: (n: number) => void;
  label?: string;
}) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => onChange(qty - 1)}>
        <Icon name="minus" size={17} />
      </button>
      <output>{qty}</output>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(qty + 1)}>
        <Icon name="plus" size={17} />
      </button>
    </div>
  );
}

function EditForm({ item, p, done }: { item: CartItem; p: StoreProduct; done: () => void }) {
  const { replace } = useCart();
  const current = p.variants.find((v) => v.sku === item.sku);
  const [sel, setSel] = useState<Record<string, string>>(
    Object.fromEntries((current?.opts || []).map((o) => [o.name, o.value]))
  );
  const names = Array.from(new Set(p.variants.flatMap((v) => v.opts.map((o) => o.name))));
  const groups = names
    .map((n) => ({
      n,
      values: Array.from(new Set(p.variants.flatMap((v) => v.opts.filter((o) => o.name === n).map((o) => o.value)))),
    }))
    .filter((g) => g.values.length > 1);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next = p.variants.find((v) => v.opts.every((o) => sel[o.name] === undefined || sel[o.name] === o.value));
    if (next && next.sku !== item.sku) {
      replace(item.key, {
        handle: p.handle,
        sku: next.sku,
        title: p.title,
        variant: next.label,
        price: next.price,
        image: next.thumb,
      });
    }
    done();
  }

  return (
    <form data-editing={item.sku} onSubmit={submit}>
      {groups.map((g) => (
        <label key={g.n}>
          {g.n}
          <select value={sel[g.n]} onChange={(e) => setSel({ ...sel, [g.n]: e.target.value })}>
            {g.values.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      ))}
      <div>
        <button type="submit" className="btn dark">Update item</button>
        <button type="button" className="link" onClick={done}>Cancel</button>
      </div>
    </form>
  );
}

export function CartLines() {
  const { items, setQty, remove } = useCart();
  const { byHandle } = useStore();
  const [editing, setEditing] = useState("");
  return (
    <>
      {items.map((i) => {
        const p = byHandle(i.handle);
        const v: StoreVariant | undefined = p?.variants.find((x) => x.sku === i.sku);
        const url = lineLink(p, i);
        const label = displayLabel(i.variant) || i.sku;
        return (
          <article className="cartLine" key={i.key}>
            <Link href={url}>
              <img className="studio" src={v?.thumb || i.image} alt={p?.title || i.title} width={92} height={108} loading="lazy" />
            </Link>
            <div>
              <div className="lineHead">
                <Link href={url}>{p?.name || i.title}</Link>
                <strong>{money(i.price * i.qty)}</strong>
              </div>
              <p>
                {label}
                {p && p.variants.length > 1 && editing !== i.key && (
                  <button type="button" className="editLink" onClick={() => setEditing(i.key)}>Edit</button>
                )}
              </p>
              {editing === i.key && p ? (
                <EditForm item={i} p={p} done={() => setEditing("")} />
              ) : (
                <div className="editRow">
                  <Stepper qty={i.qty} onChange={(n) => setQty(i.key, n)} />
                  <button type="button" onClick={() => remove(i.key)}>Remove</button>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </>
  );
}

export function UndoBox() {
  const { removed, undo } = useCart();
  if (!removed) return null;
  return (
    <div className="undo-msg" role="status">
      Item removed <button type="button" className="link" onClick={undo}>Undo</button>
    </div>
  );
}

export function ShippingNote() {
  return (
    <Link className="ship-note" href="/shipping">
      <Icon name="truck" size={20} /> Free standard shipping on all U.S. orders
    </Link>
  );
}

export function PointPodAddOn({ hole }: { hole?: StoreProduct }) {
  const { items, add } = useCart();
  if (!hole) return null;
  const hasPod = items.some((i) => i.handle.startsWith("point-pod-connect"));
  const hasSaw = items.some((i) => i.handle === hole.handle);
  if (!hasPod || hasSaw) return null;
  const v = hole.variants[0];
  return (
    <div className="addon">
      <h3>Made for Point Pod</h3>
      <div>
        <img src={hole.img} alt="" width={58} height={64} loading="lazy" />
        <Link href={hole.url}>
          {hole.name}
          <span>{money(v.price)}</span>
        </Link>
        <button
          type="button"
          className="link"
          onClick={() =>
            add({ handle: hole.handle, sku: v.sku, title: hole.title, variant: v.label, price: v.price, image: v.thumb }, 1)
          }
        >
          Add
        </button>
      </div>
    </div>
  );
}

export function SummaryBox({
  mode,
  onClose,
  onCheckout,
  loading,
  error,
}: {
  mode: CartMode;
  onClose?: () => void;
  onCheckout: () => void;
  loading: boolean;
  error: string;
}) {
  const { items, subtotal } = useCart();
  const { byHandle } = useStore();
  const units = items.reduce((n, i) => n + i.qty, 0);
  const savings = items.reduce((n, i) => {
    const v = byHandle(i.handle)?.variants.find((x) => x.sku === i.sku);
    return v?.was ? n + (v.was - v.price) * i.qty : n;
  }, 0);
  const drawer = mode === "drawer";
  return (
    <div className="summary-box">
      {!drawer && <h2>Order summary</h2>}
      <div className="lineHead">
        <span>Subtotal ({units} item{units === 1 ? "" : "s"})</span>
        <span>{money(subtotal)}</span>
      </div>
      {savings > 0.004 && (
        <div className="lineHead savedMoney">
          <span>Savings included</span>
          <span>{money(savings)}</span>
        </div>
      )}
      <div className="lineHead">
        <span>U.S. shipping</span>
        <span>Free</span>
      </div>
      <div className="lineHead sumtotal">
        <strong>Estimated total</strong>
        <strong>{money(subtotal)}</strong>
      </div>
      <p>Final total is confirmed at checkout, where you can also enter a discount code.</p>
      {error && <div className="cart-error" role="alert">{error}</div>}
      <button type="button" className="btn gold" onClick={onCheckout} disabled={loading || !items.length}>
        {loading ? "Redirecting…" : "Checkout"}
      </button>
      {drawer ? (
        <>
          <Link className="link" href="/cart" onClick={onClose}>View cart</Link>
          <button type="button" className="link" onClick={onClose}>Continue shopping</button>
        </>
      ) : (
        <Link className="link" href="/trade?cart=1">Request a trade quote</Link>
      )}
    </div>
  );
}

export function EmptyCart({ heading = "h2", onClose }: { heading?: "h1" | "h2"; onClose?: () => void }) {
  const { saved } = useCart();
  const Tag = heading;
  return (
    <div className="nothing">
      <Icon name="bag" size={48} />
      <Tag>Your cart is empty</Tag>
      <p>Explore outlets for your kitchen island, countertop or desk.</p>
      <Link className="btn gold" href="/collections/all?filter=Outlets" onClick={onClose}>Shop all outlets</Link>
      {saved.length > 0 && (
        <Link className="link" href="/saved" onClick={onClose}>See saved products</Link>
      )}
    </div>
  );
}
