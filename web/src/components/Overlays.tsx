"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Dialog from "./Dialog";
import Icon from "./Icon";
import { PriceLine } from "./ProductCard";
import SaveButton from "./SaveButton";
import { useStore } from "./StoreProvider";
import { useCart } from "./CartProvider";
import { searchProducts, type StoreProduct } from "@/lib/store-types";
import { gaEvent } from "@/lib/analytics";
import { useCheckout } from "@/lib/useCheckout";
import { CartLines, EmptyCart, PointPodAddOn, ShippingNote, SummaryBox, UndoBox } from "./CartView";

function Results({ list }: { list: StoreProduct[] }) {
  const { openQuick } = useStore();
  if (!list.length)
    return (
      <>
        <p>No matches. Try a model, finish or charging type.</p>
        <Link className="btn dark" href="/collections/all">Browse all products</Link>
      </>
    );
  return (
    <>
      {list.map((p) => (
        <button key={p.handle} type="button" onClick={() => openQuick(p.handle)}>
          <img alt="" src={p.img} width={54} height={60} loading="lazy" />
          <span>
            {p.name}
            <PriceLine p={p} />
          </span>
          <i><Icon name="plus" size={18} /></i>
        </button>
      ))}
    </>
  );
}

function SearchPanel() {
  const { products, query, setQuery } = useStore();
  const list = searchProducts(products, query);
  return (
    <>
      <input
        type="search"
        aria-label="Search products"
        placeholder="Try USB-C, V16 or white"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus
      />
      <div className="results" aria-live="polite">
        <Results list={list} />
      </div>
    </>
  );
}

function ComparePanel() {
  const { models, pair, setPair, byHandle, closePanel } = useStore();
  const cols = pair.map((h) => byHandle(h)!).filter(Boolean);
  const rows: [string, (p: StoreProduct) => string | undefined, string?][] = [
    ["Lift", (p) => p.lift],
    ["Charging", (p) => p.power],
    ["Amperage", (p) => p.amp, "15A"],
    ["Finishes", (p) => p.finish],
    ["Cutout", (p) => p.fit, "See model template"],
    ["Design", (p) => p.feature],
  ];
  return (
    <div className="comparison">
      {cols.map((p, i) => (
        <div key={i}>
          <select
            aria-label={`Model ${i + 1}`}
            value={p.handle}
            onChange={(e) => {
              const next: [string, string] = [pair[0], pair[1]];
              next[i] = e.target.value;
              setPair(next);
            }}
          >
            {models.map((q) => (
              <option key={q.handle} value={q.handle} disabled={q.handle === pair[1 - i]}>
                {q.model}
              </option>
            ))}
          </select>
          <img src={p.img} alt={p.name} width={200} height={142} />
          <div className="price" style={{ textAlign: "center" }}>
            <PriceLine p={p} />
          </div>
        </div>
      ))}
      {rows.map(([label, get, def]) => (
        <RowFragment key={label} label={label} values={cols.map((p) => get(p) || def || "")} />
      ))}
      {cols.map((p) => (
        <Link key={p.handle} className="btn dark" href={p.url} onClick={closePanel}>
          Shop {p.model}
        </Link>
      ))}
    </div>
  );
}

function RowFragment({ label, values }: { label: string; values: string[] }) {
  return (
    <>
      <div className="feature">{label}</div>
      {values.map((v, i) => (
        <div key={i}>{v}</div>
      ))}
    </>
  );
}

function QuickPanel() {
  const { quick, byHandle, source, back, openCompare, closePanel } = useStore();
  const p = quick ? byHandle(quick) : undefined;
  if (!p) return null;
  return (
    <>
      {source === "search" && (
        <button type="button" className="link back" onClick={back}>
          Back to search results
        </button>
      )}
      <div className="product">
        <div className="photo" style={{ ["--height" as string]: `${p.height}%` }}>
          <img alt={p.title} src={p.img} width={400} height={400} />
        </div>
        <div>
          <h3>{p.name}</h3>
          <PriceLine p={p} />
          <p className="intro">{p.feature}</p>
          {p.lift ? (
            <ul>
              <li>{p.lift} lift · {p.amp || "15A"}</li>
              {p.power && <li>{p.power}</li>}
              {p.finish && <li>{p.finish}</li>}
              {p.fit && <li>{p.fit} cutout</li>}
            </ul>
          ) : (
            <>
              <p className="more">{p.desc}</p>
              <br />
            </>
          )}
          <div className="choose">
            <Link href={p.url} className="btn gold" onClick={closePanel}>View product</Link>
            <SaveButton handle={p.handle} name={p.name} />
          </div>
          {p.lift && (
            <div className="more">
              <button type="button" className="link" onClick={() => openCompare(p.handle)}>
                Compare with another model
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function MenuPanel() {
  const { closePanel, openCompare } = useStore();
  const { saved } = useCart();
  return (
    <div className="side-links" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closePanel(); }}>
      <details open>
        <summary>Shop outlets</summary>
        <Link href="/collections/all?filter=Outlets">All outlets</Link>
        <Link href="/collections/gas-strut">Gas-strut lift</Link>
        <Link href="/collections/motorized">Motorized</Link>
        <Link href="/collections/all?filter=Spring">Spring lift</Link>
      </details>
      <details>
        <summary>Shop by brand</summary>
        <Link href="/collections/all?filter=PopupOutlet">PopupOutlet</Link>
        <Link href="/collections/hubbell">Hubbell</Link>
        <Link href="/collections/point-pod">Point Pod</Link>
      </details>
      <Link href="/collections/all">All products</Link>
      <Link href="/collections/accessories">Accessories</Link>
      <Link href="/collections/sale">Sale</Link>
      <button type="button" onClick={() => openCompare()}>Compare models</button>
      <Link href="/buying-guide">Buying guide</Link>
      <Link href="/trade">Trade pricing</Link>
      <details>
        <summary>Support</summary>
        <Link href="/contact">Contact us</Link>
        <Link href="/shipping">Shipping &amp; delivery</Link>
        <Link href="/returns">Returns &amp; refunds</Link>
        <Link href="/privacy">Privacy policy</Link>
      </details>
      <Link href="/saved"><Icon name="heart" size={19} /> Saved products{saved.length ? ` (${saved.length})` : ""}</Link>
      <Link href="/cart"><Icon name="bag" size={19} /> Your cart</Link>
    </div>
  );
}

function CartDrawer() {
  const { items, open, setOpen, count, removed, subtotal } = useCart();
  const { byHandle, products } = useStore();
  const { start, loading, error } = useCheckout();
  const pathname = usePathname();

  // Close the drawer when navigating to another page.
  useEffect(() => { setOpen(false); }, [pathname, setOpen]);

  // GA4 view_cart each time the drawer is opened with items in it.
  useEffect(() => {
    if (!open || !items.length) return;
    gaEvent("view_cart", {
      currency: "USD",
      value: Number(subtotal.toFixed(2)),
      items: items.map((i) => ({ item_id: i.sku, item_name: i.title, item_variant: i.variant || undefined, price: Number(i.price.toFixed(2)), quantity: i.qty })),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => setOpen(false);
  const hole = products.find((p) => p.handle === "hole-saw-4-for-point-pod");
  return (
    <Dialog open={open} onClose={close} title={"Your cart" + (count ? ` (${count})` : "")} className="bag">
      {items.length ? (
        <>
          <section className="cartLines">
            <ShippingNote />
            <UndoBox />
            <CartLines />
            <PointPodAddOn hole={hole} />
          </section>
          <SummaryBox mode="drawer" onClose={close} onCheckout={start} loading={loading} error={error} />
        </>
      ) : (
        <>
          {removed ? <UndoBox /> : null}
          <EmptyCart onClose={close} />
        </>
      )}
    </Dialog>
  );
}

/** All overlays (search, compare, quick view, mobile menu, cart drawer) mounted once in the layout. */
export default function Overlays() {
  const { panel, closePanel } = useStore();
  const pathname = usePathname();
  useEffect(() => { closePanel(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // The mobile menu only exists below 900px, like the reference.
    function onResize() {
      if (window.innerWidth > 900 && panel === "menu") closePanel();
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [panel, closePanel]);

  const titles = { search: "Search products", compare: "Compare models", menu: "Menu", quick: "Quick view" } as const;
  return (
    <>
      <Dialog
        open={panel !== null}
        onClose={closePanel}
        title={panel ? titles[panel] : ""}
        className={panel === "menu" ? "mobile-menu" : panel === "compare" || panel === "quick" ? "wide" : ""}
      >
        {panel === "search" && <SearchPanel />}
        {panel === "compare" && <ComparePanel />}
        {panel === "quick" && <QuickPanel />}
        {panel === "menu" && <MenuPanel />}
      </Dialog>
      <CartDrawer />
    </>
  );
}
