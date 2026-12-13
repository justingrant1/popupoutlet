"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import ProductGallery, { type Photo } from "./ProductGallery";
import SaveButton from "./SaveButton";
import { Stepper } from "./CartView";
import { useCart } from "./CartProvider";
import { useStore } from "./StoreProvider";
import { FINISH_STYLE } from "@/lib/finishes";
import { benefitsFor } from "@/lib/merch";
import { gaEvent } from "@/lib/analytics";
import { displayLabel, money, pickVariant, withVariantParam, type StoreProduct } from "@/lib/store-types";
import type { Spec } from "@/lib/catalog";

export type PdpBundle = { handle: string; title: string; price: number; image: string; sku: string; variant: string } | null;

type Props = {
  product: StoreProduct;
  /** Server-rendered variant to open on (from ?variant=SKU). */
  initialSku: string;
  /** Per-SKU photo sets (production photos mapped onto the approved gallery). */
  gallery: Record<string, Photo[]>;
  spec?: Spec;
  keyFeatures: string[];
  rating?: { rating: number; count: number };
  summary: string;
  maker: string;
  descriptionHtml: string;
  bundle: PdpBundle;
  mount?: boolean;
};

/** Option labels as in the approved design (the catalog calls the finish option "Color"). */
function legendFor(name: string, handle: string): string {
  if (/colou?r/i.test(name)) return "Finish";
  if (/^power$/i.test(name)) return handle.startsWith("point-pod") ? "USB-C power" : "Amperage";
  if (/mount/i.test(name)) return "Mounting";
  return name;
}

function yn(v?: boolean) {
  return v ? "Yes" : "No";
}

export default function ProductView({
  product: p,
  initialSku,
  gallery,
  spec,
  keyFeatures,
  rating,
  summary,
  maker,
  descriptionHtml,
  bundle,
}: Props) {
  const { add } = useCart();
  const { openCompare } = useStore();
  const [sku, setSku] = useState(initialSku);
  const [qty, setQty] = useState(1);
  const [addBundle, setAddBundle] = useState(false);
  const [drawing, setDrawing] = useState(0);
  const [dock, setDock] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const confRef = useRef<HTMLDivElement>(null);

  const v = p.variants.find((x) => x.sku === sku) || p.variants[0];
  const photos = gallery[v.sku] || [];
  const opt = (re: RegExp) => v.opts.find((o) => re.test(o.name))?.value;
  const finish = opt(/colou?r/i);
  const power = opt(/^power$/i);
  const amp = power && /amp/i.test(power) ? power.replace(/\s*amps?/i, "A") : undefined;
  const watts = power && /\dW/i.test(power) ? power : undefined;
  const mountOpt = opt(/mount/i);

  // GA4 view_item once per product view / variant change.
  useEffect(() => {
    gaEvent("view_item", {
      currency: "USD",
      value: Number(v.price.toFixed(2)),
      items: [
        {
          item_id: v.sku,
          item_name: p.title,
          item_brand: p.brand,
          item_category: p.lift ? "Pop-Up Outlet" : "Accessory",
          item_variant: v.label || undefined,
          price: Number(v.price.toFixed(2)),
        },
      ],
    });
  }, [v.sku]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sticky mobile dock appears once the buy row scrolls out of view.
  useEffect(() => {
    const el = buyRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setDock(entries[0].boundingClientRect.bottom <= 75),
      { rootMargin: "-75px 0px 0px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const groups = useMemo(() => {
    const names = Array.from(new Set(p.variants.flatMap((x) => x.opts.map((o) => o.name))));
    return names
      .map((n) => ({
        n,
        values: Array.from(new Set(p.variants.flatMap((x) => x.opts.filter((o) => o.name === n).map((o) => o.value)))),
      }))
      .filter((g) => g.values.length > 1);
  }, [p]);

  function choose(name: string, value: string) {
    const next = pickVariant(p, v, name, value);
    if (!next || next.sku === v.sku) return;
    setSku(next.sku);
    // Keep utm_* / gclid etc. - only ?variant= changes (single-variant products keep the plain URL).
    window.history.replaceState(null, "", withVariantParam(p.variants.length > 1 ? next.sku : null));
  }

  function addToCart() {
    if (!v) return;
    add({ handle: p.handle, sku: v.sku, title: p.title, variant: v.label, price: v.price, image: v.thumb }, qty);
    if (addBundle && bundle) {
      add({
        handle: bundle.handle,
        sku: bundle.sku,
        title: bundle.title,
        variant: bundle.variant,
        price: bundle.price,
        image: bundle.image,
      });
    }
  }

  const benefits = benefitsFor(p.handle, { amp: amp || p.amp?.split(" ")[0], power: watts, mount: mountOpt });
  const hasDiagram = photos.some((x) => x.kind === "diagram");
  const was = v.was;
  const pct = was ? Math.round((1 - v.price / was) * 100) : 0;
  const sampleNote =
    p.handle.startsWith("hubbell-tri-power") && amp === "20A" && ["Aluminum", "Nickel", "Brass", "Bronze", "Black"].includes(finish || "")
      ? "Finish shown on the 15A version. Your selection is 20A."
      : undefined;

  const specRows = useMemo(() => {
    const rows: [string, string][] = [];
    if (p.handle.startsWith("hole-saw")) {
      // Verified against the product's key features (102mm, 93mm inner, 5/8-11, diamond-coated).
      rows.push(["Diameter", "4 in (102 mm)"], ["Inner diameter", "93 mm"], ["Thread", "5/8-11"],
        ["Cutting edge", "Diamond-coated"], ["Compatibility", "Point Pod"]);
    } else if (p.handle === "gfci-adapter") {
      rows.push(["Capacity", "15A"], ["Reset", "Automatic and manual"], ["Use", "Indoors"], ["Type", "Plug-in GFCI adapter"]);
    } else {
      // Same rows and labels as the approved design, values from verified catalog data.
      if (finish) rows.push(["Finish", finish]);
      if (p.lift) rows.push(["Lift mechanism", p.lift]);
      if (p.ac) rows.push(["AC power", p.ac]);
      const ampVal = amp || (spec?.amperage ? `${spec.amperage}A` : "");
      if (ampVal) rows.push(["Amperage", ampVal]);
      if (p.usb) rows.push(["USB ports", watts && p.usb.includes("USB-C") ? p.usb.replace(/^\d+W /, `${watts} `) : p.usb]);
      if (spec) rows.push(["Qi charging", yn(spec.wireless_charging)]);
      const cutout = p.fit || (spec?.hole_size_mm ? `${spec.hole_size_mm} mm` : "");
      if (cutout) rows.push(["Cutout size", cutout]);
      if (mountOpt) rows.push(["Mounting", mountOpt]);
      if (p.design) rows.push(["Design", p.design]);
      // Production-only verified specs the reference table omits (kept so no spec content is lost).
      if (spec?.light && !p.design?.includes("LED")) rows.push(["Integrated light", "Yes"]);
      if (spec?.spill_sealed && !p.design?.includes("Spill")) rows.push(["Spill-sealed", "Yes"]);
      if (spec?.hdmi) rows.push(["HDMI", "Yes"]);
      if (spec?.rj45) rows.push(["Ethernet (RJ45)", "Yes"]);
    }
    rows.push(["Model number", v.sku]);
    return rows;
  }, [p, spec, finish, amp, watts, mountOpt, v.sku]);

  return (
    <div className="wrap pd-wrap" id="pdp">
      <div className="crumb">
        <Link href="/">Home</Link>
        <Icon name="next" size={13} />
        <Link href={p.lift ? "/collections/all?filter=Outlets" : "/collections/accessories"}>
          {p.lift ? "All outlets" : "Accessories"}
        </Link>
        <Icon name="next" size={13} />
        <span>{p.name}</span>
      </div>

      <section className="detail">
        <div id="photos" aria-label="Product gallery">
          <ProductGallery
            photos={photos}
            alt={`${p.title}${finish ? " " + finish : ""}`}
            badge={p.badge}
            offer={!!p.old}
            note={sampleNote}
            openDrawingSignal={drawing}
          />
        </div>

        <div className="purchase">
          <div className="maker">{maker}</div>
          <div className="name-row">
            <h1>{p.title}</h1>
            <SaveButton handle={p.handle} name={p.name} className="icon save" />
          </div>
          <div id="pricing" aria-live="polite">
            <strong>{money(v.price)}</strong>
            {was ? <del>{money(was)}</del> : null}
            {pct > 0 && <span className="stock" style={{ color: "#a13d24" }}>Save {pct}%</span>}
            <span className={"stock" + (v.available ? "" : " out")}>
              {v.available ? "In stock" : "Made to order"}
            </span>
          </div>
          {rating && rating.count > 0 && (
            <a href="#reviews" className="summary" style={{ display: "block", marginBottom: 6 }}>
              <span className="stars">{"★".repeat(Math.round(rating.rating))}{"☆".repeat(5 - Math.round(rating.rating))}</span>{" "}
              {rating.rating.toFixed(1)} · {rating.count} review{rating.count === 1 ? "" : "s"}
            </a>
          )}
          <p className="summary">{summary}</p>

          <div id="configuration" ref={confRef}>
            {groups.map((g) => {
              const swatch = /colou?r/i.test(g.n);
              const cur = v.opts.find((o) => o.name === g.n)?.value;
              return (
                <fieldset className="choice" key={g.n}>
                  <legend>
                    {legendFor(g.n, p.handle)} {swatch ? <span>{cur}</span> : null}
                  </legend>
                  <div className={swatch ? "swatches" : "option-row"}>
                    {g.values.map((val) => (
                      <button
                        key={val}
                        type="button"
                        aria-pressed={val === cur}
                        aria-label={val}
                        title={val}
                        onClick={() => choose(g.n, val)}
                      >
                        {swatch ? <span style={{ background: FINISH_STYLE[val] || "#ccc" }} /> : val}
                      </button>
                    ))}
                  </div>
                </fieldset>
              );
            })}
          </div>

          <div id="buy" ref={buyRef}>
            <Stepper qty={qty} onChange={(n) => setQty(Math.max(1, Math.min(20, n)))} />
            <button type="button" className="btn gold add" onClick={addToCart}>
              <Icon name="bag" size={20} /> Add to cart <span className="total">{money(v.price * qty)}</span>
            </button>
          </div>

          {!v.available && (
            <div className="notice">
              This variant is made to order. Order now and we&apos;ll ship it as soon as it&apos;s ready (see our{" "}
              <Link href="/shipping">shipping policy</Link>).
            </div>
          )}

          {bundle && (
            <div className="bundle">
              <h3>Frequently bought together</h3>
              <label>
                <input type="checkbox" checked={addBundle} onChange={(e) => setAddBundle(e.target.checked)} />
                <img src={bundle.image} alt={bundle.title} width={58} height={64} loading="lazy" />
                <span className="grow">
                  Add {bundle.title}
                  {bundle.variant ? ` (${bundle.variant})` : ""}
                  <span>{money(bundle.price)} · bundle total {money(addBundle ? v.price * qty + bundle.price : v.price * qty)}</span>
                </span>
              </label>
            </div>
          )}

          <div className="promises">
            <div>
              <Icon name="truck" size={21} />
              <div>
                <strong>Free U.S. shipping</strong>
                <span>Ships in 1–2 business days</span>
              </div>
            </div>
            <div>
              <Icon name="returns" size={21} />
              <div>
                <strong>30-day returns</strong>
                <span>On eligible items</span>
              </div>
            </div>
          </div>
          <div className="model-info">
            <span>SKU <b>{v.sku}</b></span>
            <span id="drawing">
              {hasDiagram && (
                <button type="button" className="link" onClick={() => setDrawing((n) => n + 1)}>
                  <Icon name="ruler" size={18} /> View dimensions
                </button>
              )}
            </span>
          </div>
        </div>
      </section>

      {benefits.length > 0 && (
        <section id="benefits" aria-label="Key features">
          {benefits.map(([icon, title, sub]) => (
            <div key={title + sub}>
              <Icon name={icon} size={32} />
              <div>
                <strong>{title}</strong>
                <span>{sub}</span>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="info-section">
        <div>
          <h2>Specifications</h2>
          <dl id="specs">
            {specRows.map(([k, val]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="know">
          <h2>Before you order</h2>
          <details open>
            <summary>{p.lift ? "Will it fit my countertop?" : "What is it designed for?"}</summary>
            <p>
              {p.lift
                ? (p.fit ? `This model uses a ${p.fit} cutout. ` : "") +
                  "Check the mounting template for your exact model and measure the space below the surface, including any drawers or cabinet rails."
                : p.handle.startsWith("hole-saw")
                ? "This hole saw is sized for the Point Pod Connect. Its 93 mm inner diameter leaves a round piece of countertop material for the lid."
                : "This is a plug-in indoor adapter with a 15A rating. Check the rating and connection on the outlet you plan to use."}
            </p>
          </details>
          <details>
            <summary>Shipping &amp; delivery</summary>
            <p>
              Standard shipping is free to all 50 states. Allow 1–2 business days for processing and typically 3–7
              business days for delivery after that.
            </p>
            <Link href="/shipping">Shipping policy</Link>
          </details>
          <details>
            <summary>Returns &amp; refunds</summary>
            <p>
              Eligible products can be returned within 30 days of delivery. Keep them unused, uninstalled and in their
              original packaging with proof of purchase. Custom, made-to-order and clearance items may be excluded.
            </p>
            <Link href="/returns">Return policy</Link>
          </details>
          <p className="help">
            Still deciding?{" "}
            <Link className="link" href={`/contact?model=${encodeURIComponent(v.sku)}`}>Ask about this model</Link>
            {p.lift ? (
              <>
                {" · "}
                <button type="button" className="link" onClick={() => openCompare(p.handle)}>Compare models</button>
              </>
            ) : null}
          </p>
        </div>
      </section>

      {/* Existing production content, preserved: the full product description and key features. */}
      {(keyFeatures.length > 0 || descriptionHtml) && (
        <section className="about" aria-label="Product details">
          {descriptionHtml && <div className="desc" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />}
          {keyFeatures.length > 0 && !/Key Features/i.test(descriptionHtml) && (
            <ul className="keylist">
              {keyFeatures.slice(0, 8).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Sticky mobile dock (hidden on desktop by CSS) */}
      <aside id="dock" hidden={!dock}>
        <button
          type="button"
          data-configure
          onClick={() => confRef.current?.scrollIntoView({ block: "center" })}
        >
          <b>{p.model} · {money(qty * v.price)}</b>
          <small>{displayLabel(v.label) || v.sku}</small>
        </button>
        <button type="button" className="btn gold" onClick={addToCart}>Add to cart</button>
      </aside>
    </div>
  );
}
