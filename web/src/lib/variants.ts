/**
 * Pure variant helpers (no catalog.json import) so client components such as ProductView
 * can use them without bundling the whole catalog.
 */
import type { RawProduct, Variant } from "./catalog";

/**
 * Brand shown to shoppers and sent to Google. Our own products use "PopupOutlet"; Hubbell and
 * Point Pod keep their manufacturer names. A few products carry a SKU in the vendor field
 * (e.g. the GFCI adapter's vendor is "GFCI01") — those fall back to PopupOutlet.
 */
export function brandOf(p: RawProduct): string {
  const vendor = (p.vendor || "").trim();
  const looksLikeSku =
    !vendor || p.variants.some((v) => v.sku.toLowerCase() === vendor.toLowerCase());
  return looksLikeSku ? "PopupOutlet" : vendor;
}

export type VariantOption = { name: string; value: string };

/**
 * Normalised option list for a variant, in the product's option order.
 * Handles both catalog shapes:
 *   - flat fields:  { color: "Black", power: "65W" }                    (V16, V15, V3C, Point Pod)
 *   - Shopify-style: { title: "20 Amps / White / Surface Mount" }       (Hubbell)
 * Single-variant products ("Default Title") return [].
 */
export function variantOptionList(p: RawProduct, v: Variant): VariantOption[] {
  const defs = p.options.filter((o) => o.name.toLowerCase() !== "title");
  if (!defs.length) return [];

  const flat: Record<string, string | undefined> = { color: v.color, power: v.power };
  const parts =
    v.title && v.title !== "Default Title" ? v.title.split(" / ").map((s) => s.trim()) : [];

  const out: VariantOption[] = [];
  defs.forEach((o, i) => {
    let value = flat[o.name.toLowerCase()];
    if (!value && parts.length === defs.length) value = parts[i];
    if (value) out.push({ name: o.name, value });
  });
  return out;
}

/** "20 Amps / White / Surface Mount" — "" for single-variant products. */
export function variantLabel(p: RawProduct, v: Variant): string {
  return variantOptionList(p, v)
    .map((o) => o.value)
    .join(" / ");
}

export function variantColor(p: RawProduct, v: Variant): string {
  return variantOptionList(p, v).find((o) => /colou?r/i.test(o.name))?.value || "";
}

/** Real compare-at (original) price for this variant, or null when it is not discounted. */
export function variantCompareAt(v: Variant): number | null {
  const was = parseFloat(v.compare_at_price || "");
  const price = parseFloat(v.price);
  if (!isFinite(was) || !isFinite(price) || was <= price) return null;
  return was;
}

/** Site-relative URL of a variant. Single-variant products keep the plain product URL. */
export function variantPath(p: RawProduct, v: Variant): string {
  const base = `/products/${p.handle}`;
  return p.variants.length > 1 ? `${base}?variant=${encodeURIComponent(v.sku)}` : base;
}

export function variantIndexBySku(p: RawProduct, sku?: string | null): number {
  if (!sku) return 0;
  const i = p.variants.findIndex((v) => v.sku.toLowerCase() === sku.toLowerCase());
  return i >= 0 ? i : 0;
}

/**
 * The variant to show after the shopper changes ONE option: keeps as many of the other current
 * selections as possible, falling back to the closest existing combination.
 */
export function pickVariantIndex(
  p: RawProduct,
  current: Variant,
  optionName: string,
  optionValue: string
): number {
  const want = new Map(variantOptionList(p, current).map((o) => [o.name, o.value]));
  want.set(optionName, optionValue);

  let best = -1;
  let bestScore = -1;
  p.variants.forEach((v, i) => {
    const opts = variantOptionList(p, v);
    if (!opts.some((o) => o.name === optionName && o.value === optionValue)) return;
    const score = opts.filter((o) => want.get(o.name) === o.value).length;
    if (score > bestScore) {
      best = i;
      bestScore = score;
    }
  });
  return best;
}
