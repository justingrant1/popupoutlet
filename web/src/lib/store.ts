/**
 * Server-side builder for the storefront's product view-model.
 * Everything that matters commercially (prices, compare-at, stock, SKUs, variant options, handles,
 * titles, brand) is read from the existing catalog helpers - merch.ts only supplies presentation
 * copy. Never import this file from a client component (it pulls in catalog.json).
 */
import { allProducts, specFor, imgPath, type RawProduct } from "./catalog";
import { brandOf, variantCompareAt, variantLabel, variantOptionList } from "./variants";
import { MERCH, DISPLAY_ORDER, MODEL_ORDER, FEATURED } from "./merch";
import { FINISH_ORDER, type StoreProduct, type StoreVariant, type Lift } from "./store-types";
import galleryJson from "@/data/gallery.json";

type Gallery = {
  cards: Record<string, string>;
  variants: Record<string, { kind: string; view: string; src: string; thumb: string; orig?: string }[]>;
};
const GALLERY = galleryJson as unknown as Gallery;

export function galleryFor(sku: string) {
  return GALLERY.variants[sku] || [];
}

const LIFT: Record<string, Lift> = { "gas-strut": "Gas-strut", motorised: "Motorized", "manual/spring": "Spring" };

function optValue(p: RawProduct, sku: string, re: RegExp): string | undefined {
  const v = p.variants.find((x) => x.sku === sku);
  if (!v) return undefined;
  return variantOptionList(p, v).find((o) => re.test(o.name))?.value;
}

function featuresOf(p: RawProduct): string[] {
  const s = specFor(p);
  const out: string[] = [];
  if (s?.usb_c) out.push("USB-C");
  const tags = p.tags.map((t) => t.toLowerCase());
  if (tags.some((t) => t.includes("65w"))) out.push("65W charging");
  if (s?.wireless_charging) out.push("Wireless charging");
  if (s?.light) out.push("LED light");
  if (p.key_features.some((f) => /four\s+(110v\s+)?(us\s+)?(ac\s+)?outlets|4x\s*110v/i.test(f))) out.push("Four AC outlets");
  return out;
}

function toStoreProduct(p: RawProduct): StoreProduct | null {
  const m = MERCH[p.handle];
  if (!m) return null;
  const spec = specFor(p);
  const variants: StoreVariant[] = p.variants.map((v) => {
    const price = parseFloat(v.price) || p.price_min;
    const first = GALLERY.variants[v.sku]?.find((g) => g.kind !== "scene") || GALLERY.variants[v.sku]?.[0];
    return {
      sku: v.sku,
      price,
      was: variantCompareAt(v),
      available: !!v.available,
      label: variantLabel(p, v),
      opts: variantOptionList(p, v).map((o) => ({ name: o.name, value: o.value })),
      thumb: first?.thumb || imgPath(v.primary_image),
    };
  });
  const prices = variants.map((v) => v.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const cheapest = variants.find((v) => v.price === low)!;
  const finishes = FINISH_ORDER.filter((f) =>
    variants.some((v) => v.opts.some((o) => /colou?r/i.test(o.name) && o.value === f))
  );
  return {
    handle: p.handle,
    url: `/products/${p.handle}`,
    title: p.title,
    brand: brandOf(p),
    name: m.name,
    model: m.model,
    desc: m.desc,
    feature: m.feature,
    lift: m.lift ?? (spec?.lift_type && LIFT[spec.lift_type] ? LIFT[spec.lift_type] : undefined),
    power: m.power,
    finish: m.finish,
    fit: m.fit,
    amp: m.amp,
    ac: m.ac,
    usb: m.usb,
    design: m.design,
    height: m.height,
    badge: cheapest.was ? `Save ${Math.round((1 - cheapest.price / cheapest.was) * 100)}%` : m.handle === DISPLAY_ORDER[0] ? "Best seller" : undefined,
    price: low,
    from: high > low,
    old: cheapest.was ?? undefined,
    img: GALLERY.cards[p.handle] || imgPath(p.variants[0]?.primary_image || ""),
    features: featuresOf(p),
    finishes,
    sort: DISPLAY_ORDER.indexOf(p.handle),
    variants,
    quick: [],
  };
}

let cache: StoreProduct[] | null = null;

/** All storefront products in the approved display order. */
export function storeProducts(): StoreProduct[] {
  if (cache) return cache;
  const list = allProducts()
    .map(toStoreProduct)
    .filter((x): x is StoreProduct => !!x)
    .sort((a, b) => a.sort - b.sort);
  cache = list;
  return list;
}

export function storeProduct(handle: string): StoreProduct | undefined {
  return storeProducts().find((p) => p.handle === handle);
}

/** Products for the compare dialog's pickers (outlets only, reference order). */
export function compareModels(): StoreProduct[] {
  const all = storeProducts();
  return MODEL_ORDER.map((h) => all.find((p) => p.handle === h)).filter((p): p is StoreProduct => !!p && !!p.lift);
}

export function featuredProducts(): StoreProduct[] {
  const all = storeProducts();
  return FEATURED.map((h) => all.find((p) => p.handle === h)).filter((p): p is StoreProduct => !!p);
}

export function moreLike(handle: string): StoreProduct[] {
  const all = storeProducts();
  return (MERCH[handle]?.more || []).map((h) => all.find((p) => p.handle === h)).filter((p): p is StoreProduct => !!p);
}

/** Group membership for the collection pages: real catalog categories, nothing invented. */
export { optValue };
