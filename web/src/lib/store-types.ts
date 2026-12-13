/**
 * Client-safe storefront types and pure helpers.
 * IMPORTANT: never import catalog.json from here — this file is bundled into client components.
 */

export type StoreOption = { name: string; value: string };

export type StoreVariant = {
  sku: string;
  price: number;
  /** Real compare-at price, or null. */
  was: number | null;
  /** false = made to order (still purchasable). */
  available: boolean;
  /** "Black / 15W" style label ("" for single-variant products). */
  label: string;
  opts: StoreOption[];
  /** Small display cutout of this variant's first studio photo. */
  thumb: string;
};

export type Lift = "Gas-strut" | "Motorized" | "Spring";

export type StoreProduct = {
  handle: string;
  url: string;
  /** SEO product title (catalog title without model-code prefix). */
  title: string;
  brand: string;
  /** Short display name used on cards, search, compare and quick view. */
  name: string;
  model: string;
  desc: string;
  feature: string;
  lift?: Lift;
  power?: string;
  finish?: string;
  fit?: string;
  amp?: string;
  /** Spec-table copy from the approved design, each line checked against catalog key features. */
  ac?: string;
  usb?: string;
  design?: string;
  height: number;
  badge?: string;
  /** Lowest price across variants. */
  price: number;
  from: boolean;
  old?: number;
  img: string;
  features: string[];
  finishes: string[];
  sort: number;
  variants: StoreVariant[];
  quick: [string, string][];
};

export function money(n: number): string {
  return "$" + n.toFixed(2);
}

export const FINISH_ORDER = ["Black", "Silver", "White", "Nickel", "Aluminum", "Chrome", "Brass", "Bronze"];

export type FacetMap = Record<string, Record<string, (p: StoreProduct) => boolean>>;

export const FACETS: FacetMap = {
  "Product type": {
    Outlets: (p) => !!p.lift,
    Accessories: (p) => !p.lift,
  },
  "Lift type": {
    "Gas-strut": (p) => p.lift === "Gas-strut",
    Motorized: (p) => p.lift === "Motorized",
    Spring: (p) => p.lift === "Spring",
  },
  Brand: {
    PopupOutlet: (p) => p.brand === "PopupOutlet" && !!p.lift,
    Hubbell: (p) => p.brand === "Hubbell",
    "Point Pod": (p) => p.brand === "Point Pod",
  },
  Features: {
    "USB-C": (p) => p.features.includes("USB-C"),
    "65W charging": (p) => p.features.includes("65W charging"),
    "Wireless charging": (p) => p.features.includes("Wireless charging"),
    "LED light": (p) => p.features.includes("LED light"),
    "Four AC outlets": (p) => p.features.includes("Four AC outlets"),
  },
  Finish: Object.fromEntries(FINISH_ORDER.map((f) => [f, (p: StoreProduct) => p.finishes.includes(f)])),
  Price: {
    "Under $150": (p) => p.price < 150,
    "$150 to $299": (p) => p.price >= 150 && p.price < 300,
    "$300 and up": (p) => p.price >= 300,
  },
};

/** Facet groups/labels that actually discriminate between the products of this list. */
export function relevantFacets(list: StoreProduct[]): [string, string[]][] {
  return Object.entries(FACETS)
    .map(([name, checks]) => [
      name,
      Object.keys(checks).filter((label) => list.some(checks[label]) && !list.every(checks[label])),
    ] as [string, string[]])
    .filter(([, labels]) => labels.length);
}

export function matchingFacets(
  list: StoreProduct[],
  relevant: [string, string[]][],
  selected: Set<string>
): StoreProduct[] {
  return list.filter((p) =>
    relevant.every(([name, labels]) => {
      const active = labels.filter((k) => selected.has(k));
      return !active.length || active.some((k) => FACETS[name][k](p));
    })
  );
}

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "");

/** Same matching rule as the approved reference search. */
export function searchProducts(list: StoreProduct[], term: string): StoreProduct[] {
  const tokens = term.toLowerCase().trim().split(/\s+/).map(norm).filter(Boolean);
  return list.filter((p) => {
    const hay = norm(
      [
        p.name,
        p.title,
        p.variants.map((v) => v.sku + " " + v.label).join(" "),
        p.desc,
        p.feature,
        p.lift,
        p.power,
        p.finish,
        p.fit,
        p.amp,
        p.lift ? "pop up outlet countertop" : "accessories",
        p.old ? "sale" : "",
      ].join(" ")
    );
    return tokens.every((t) => hay.includes(t));
  });
}

/**
 * The variant to show after the shopper changes ONE option: keeps as many of the other current
 * selections as possible, falling back to the closest existing combination (same rule as the
 * production helper `pickVariantIndex` in variants.ts, expressed on the client-safe view-model).
 */
export function pickVariant(p: StoreProduct, current: StoreVariant, name: string, value: string): StoreVariant | undefined {
  const want = new Map(current.opts.map((o) => [o.name, o.value]));
  want.set(name, value);
  let best: StoreVariant | undefined;
  let bestScore = -1;
  for (const v of p.variants) {
    if (!v.opts.some((o) => o.name === name && o.value === value)) continue;
    const score = v.opts.filter((o) => want.get(o.name) === o.value).length;
    if (score > bestScore) {
      best = v;
      bestScore = score;
    }
  }
  return best;
}

/** "Black / 15W" -> "Black · 15W" for display. */
export function displayLabel(label: string): string {
  return label.replace(/\s\/\s/g, " · ");
}

/** Preserves every other query parameter (utm_*, gclid …) while setting ?variant=. */
export function withVariantParam(sku: string | null): string {
  const u = new URL(window.location.href);
  if (sku) u.searchParams.set("variant", sku);
  else u.searchParams.delete("variant");
  return u.pathname + (u.search || "") + u.hash;
}
