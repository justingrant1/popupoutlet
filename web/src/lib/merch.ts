/**
 * Presentation data for the approved storefront design (names, one-line descriptions, benefit
 * icons, spec labels, "you may also like" lists). Pure data - safe to import from client code.
 *
 * Every factual statement here was cross-checked against src/data/catalog.json (key_features,
 * tags, options), src/data/specs.json and the production product photos. Prices, stock and
 * variants always come from the catalog - never from this file. SEO titles / descriptions / H1s
 * are NOT defined here.
 */

export type BenefitIcon =
  | "bolt" | "qi" | "bulb" | "lift" | "socket" | "usb" | "circle" | "layers";

export type Merch = {
  handle: string;
  /** Short card / search / compare / quick-view name from the approved design. */
  name: string;
  model: string;
  desc: string;
  feature: string;
  lift?: "Gas-strut" | "Motorized" | "Spring";
  power?: string;
  finish?: string;
  fit?: string;
  amp?: string;
  /** % height of the cutout inside the card photo (design token). */
  height: number;
  summary: string;
  ac?: string;
  usb?: string;
  design?: string;
  more: string[];
  /** Label for the hero "tag" button when featured on the home page. */
  shopLabel?: string;
};

export const H = {
  v16: "v16-pop-up-outlet-with-light-65w-usb-c",
  v15q: "v15-quad-sided-pop-up-outlet-with-usb-and-qi",
  v15w: "v15-white-pop-up-outlet",
  v3c: "v3c-motorized-pop-up-outlet-with-usb",
  pp: "point-pod-connect-kitchen-pop-up-outlet",
  tri: "hubbell-tri-power-countertop-pop-up-receptacle",
  dual: "hubbell-dual-sided-pop-up-electrical-outlet",
  hole: "hole-saw-4-for-point-pod",
  gfci: "gfci-adapter",
} as const;

/** Order used by the compare dialog's model pickers (matches the reference). */
export const MODEL_ORDER: string[] = [H.v16, H.v15q, H.v15w, H.v3c, H.pp, H.tri, H.dual, H.hole, H.gfci];
/** Order used by every product grid (matches the reference). */
export const DISPLAY_ORDER: string[] = [H.v16, H.v15q, H.v3c, H.v15w, H.pp, H.tri, H.dual, H.hole, H.gfci];
export const FEATURED: string[] = [H.v16, H.v15q, H.v3c, H.v15w];

const ALL_FINISHES = "White, nickel, aluminum, chrome, black, brass, bronze";

export const MERCH: Record<string, Merch> = {
  [H.v16]: {
    handle: H.v16,
    name: "V16 Lighted Pop-Up Outlet",
    model: "V16",
    desc: "65W USB-C · Qi charging · LED light",
    feature: "Two AC outlets and a dimmable warm light",
    lift: "Gas-strut",
    power: "65W USB-C, USB-A and Qi wireless",
    finish: "Black, silver",
    fit: "100 mm",
    height: 69,
    summary:
      "Press once for two outlets, 65W USB-C and a dimmable light. When the V16 is closed, the lid doubles as a wireless charger.",
    ac: "Two 15A AC outlets",
    usb: "65W USB-C and USB-A",
    design: "Dimmable warm LED",
    more: [H.v15q, H.v3c, H.pp, H.v15w],
    shopLabel: "Shop the V16",
  },
  [H.v15q]: {
    handle: H.v15q,
    name: "V15 Quad-Sided Outlet",
    model: "V15 Quad",
    desc: "Four outlets · USB-C · Qi charging",
    feature: "Four AC outlets, one on each side",
    lift: "Gas-strut",
    power: "USB-C, USB-A and Qi wireless",
    finish: "Black, white",
    fit: "80 mm",
    height: 54,
    summary:
      "Power a shared desk from all four sides. Press the top to bring the outlets up, or leave it closed and use the wireless charging pad.",
    ac: "Four 110V AC outlets",
    usb: "USB-C and USB-A",
    more: [H.v16, H.v15w, H.v3c, H.tri],
    shopLabel: "Shop the V15",
  },
  [H.v15w]: {
    handle: H.v15w,
    name: "V15 Gas-Strut Outlet",
    model: "V15 White",
    desc: "Four outlets · USB-C · Qi charging",
    feature: "Four AC outlets and a plain white lid",
    lift: "Gas-strut",
    power: "USB-C, USB-A and Qi wireless",
    finish: "White",
    fit: "80 mm",
    height: 49,
    summary:
      "A plain white lid sits flush with your surface. One press reveals four outlets and four USB ports for a shared workspace.",
    ac: "Four 110V AC outlets",
    usb: "Two USB-C and two USB-A",
    more: [H.v15q, H.v16, H.v3c, H.tri],
  },
  [H.v3c]: {
    handle: H.v3c,
    name: "V3C Motorized Outlet",
    model: "V3C",
    desc: "One-touch lift · USB-C · Qi charging",
    feature: "Two AC outlets and a spill-sealed lid",
    lift: "Motorized",
    power: "15W USB-C, USB-A and Qi wireless",
    finish: "Black, silver, white",
    height: 65,
    summary:
      "Tap the lid to raise or lower two outlets and a pair of USB ports. A wireless charging pad sits on top of the spill-sealed lid.",
    ac: "Two 15A AC outlets",
    usb: "15W USB-C and 15W USB-A",
    design: "Spill-sealed lid",
    more: [H.v16, H.pp, H.v15q, H.tri],
  },
  [H.pp]: {
    handle: H.pp,
    name: "Point Pod Connect",
    model: "Point Pod",
    desc: "Custom countertop insert · USB-C",
    feature: "Two AC outlets with a top made to match your counter",
    lift: "Motorized",
    power: "15W or 65W USB-C and USB-A",
    finish: "Black, silver",
    fit: "4 in",
    height: 66,
    summary:
      "Use a piece of your countertop as the lid. Press to reveal two outlets and USB charging, then lower it back into the surface.",
    ac: "Two US AC outlets",
    usb: "USB-C and USB-A",
    design: "Custom countertop insert",
    more: [H.hole, H.v16, H.v3c, H.tri],
  },
  [H.tri]: {
    handle: H.tri,
    name: "Hubbell Tri-Power",
    model: "Tri-Power",
    desc: "15A or 20A · USB-C · Qi charging",
    feature: "Spill-sealed lid and seven finishes",
    lift: "Spring",
    power: "USB-C, USB-A and Qi wireless",
    finish: ALL_FINISHES,
    amp: "15A or 20A",
    height: 43,
    // The reference said the USB ports are "on the reverse"; the production photos show them on
    // the side of the body, so the wording here follows the photos.
    summary:
      "A spring-loaded outlet with USB ports on the side and wireless charging on the lid. Choose a finish to match your kitchen hardware.",
    ac: "AC receptacle",
    usb: "USB-C and USB-A",
    design: "Spill-sealed lid",
    more: [H.dual, H.v16, H.v15q, H.pp],
    shopLabel: "Shop Tri-Power",
  },
  [H.dual]: {
    handle: H.dual,
    name: "Hubbell Dual-Sided",
    model: "Dual-Sided",
    desc: "15A or 20A · Surface or flush mount",
    feature: "Dual-sided access with a surface or flush mount",
    lift: "Spring",
    power: "AC outlets only",
    finish: ALL_FINISHES,
    amp: "15A or 20A",
    height: 43,
    summary:
      "Plug in from either side of a kitchen island or shared desk. The spring-loaded top retracts when you’re done.",
    ac: "Dual-sided AC receptacle",
    usb: "None",
    design: "Spill-sealed lid",
    more: [H.tri, H.v16, H.v3c, H.pp],
  },
  [H.hole]: {
    handle: H.hole,
    name: "Point Pod 4″ Hole Saw",
    model: "Hole Saw",
    desc: "102 mm · Diamond-coated teeth",
    feature: "Made for Point Pod installations in stone, quartz and granite.",
    height: 56,
    summary: "A 4-inch diamond-coated hole saw sized for Point Pod installations in quartz, granite and stone.",
    more: [H.pp, H.gfci],
  },
  [H.gfci]: {
    handle: H.gfci,
    name: "GFCI Adapter",
    model: "GFCI",
    desc: "15A · Automatic reset",
    feature: "Indoor plug-in adapter with a manual reset button.",
    height: 61,
    summary:
      "A plug-in 15A GFCI adapter with automatic reset when power returns and a manual reset button. Designed for indoor use.",
    more: [H.v16, H.v15q, H.v3c, H.pp],
  },
};

export type Benefit = [BenefitIcon, string, string];

/** Benefit tiles under the buy box. `ctx` carries the selected variant's option values. */
export function benefitsFor(handle: string, ctx: { amp?: string; power?: string; mount?: string }): Benefit[] {
  const usb: Benefit = ["usb", "USB-C", "Device charging"];
  const qi: Benefit = ["qi", "Qi wireless", "Charge on top"];
  const gas: Benefit = ["lift", "Gas-strut lift", "Press to open"];
  const amp = ctx.amp || "15A";
  switch (handle) {
    case H.v16:
      return [["bolt", "65W USB-C", "Laptop charging"], qi, ["bulb", "Dimmable LED", "Warm ambient light"], gas];
    case H.v15q:
      return [["socket", "Four outlets", "One on each side"], usb, qi, gas];
    case H.v15w:
      return [["socket", "Four outlets", "One on each side"], ["usb", "Four USB ports", "USB-C and USB-A"], qi, gas];
    case H.v3c:
      return [["socket", "Two outlets", "15A power"], ["bolt", "15W USB-C", "Fast charging"], qi, ["lift", "Motorized", "One-touch lift"]];
    case H.pp:
      return [
        ["socket", "Two outlets", "15A power"],
        ["usb", (ctx.power || "15W") + " USB-C", "Plus USB-A"],
        ["circle", "Custom lid", "Match your counter"],
        ["lift", "Motorized", "Press to activate"],
      ];
    case H.tri:
      return [["socket", amp + " power", "AC receptacle"], usb, qi, ["lift", "Spring lift", "Low profile"]];
    case H.dual:
      return [
        ["socket", "Dual-sided", "Two-way access"],
        ["bolt", amp + " power", "AC receptacle"],
        ["layers", ctx.mount || "Surface Mount", "Mounting style"],
        ["lift", "Spring lift", "Low profile"],
      ];
    default:
      return [];
  }
}

/** Collection hero art + intro copy from the approved design. Headings come from the catalog / SEO map. */
export const COLLECTION_ART: Record<string, { scene?: string; intro: string }> = {
  all: { scene: "v16-kitchen", intro: "Explore countertop outlets, charging options and installation accessories." },
  "gas-strut": {
    scene: "v15-office",
    intro: "A press on the lid brings power to the surface. Push it back down for a clear countertop.",
  },
  motorized: {
    scene: "point-pod",
    intro: "One touch raises or lowers your outlet. Choose a wireless charging lid or a custom stone insert.",
  },
  hubbell: {
    scene: "hubbell-kitchen",
    intro: "Choose dual-sided power or a mix of AC, USB and wireless charging in seven finishes.",
  },
  "point-pod": {
    scene: "point-pod",
    intro: "Match the lid to your countertop with Point Pod Connect and its dedicated hole saw.",
  },
  accessories: {
    scene: "point-pod",
    intro: "Find tools and adapters for your countertop project. Check the model details for compatibility.",
  },
  sale: { intro: "Save on select pop-up outlets for your countertop or desk." },
};

export type HeroSlide = {
  handle: string;
  scene: string;
  alt: string;
  headline: [string, string];
  text: string;
  label: string;
  light?: boolean;
};

/**
 * HOMEPAGE H1 DECISION (pending owner approval).
 *  - "original"  (default): slide 1 headline = the production H1 from url-map.csv,
 *                "Power that rises to the occasion." - preserves the SEO baseline.
 *  - "reference": slide 1 headline = the approved design's "Power, hidden in plain sight."
 * Both render with the identical hero styling. Switch with NEXT_PUBLIC_HOME_H1=reference.
 * The metadata title and description are the original ones in both modes.
 */
export const HOME_H1_MODE: "original" | "reference" =
  process.env.NEXT_PUBLIC_HOME_H1 === "reference" ? "reference" : "original";

const FIRST_HEADLINE: [string, string] =
  HOME_H1_MODE === "reference"
    ? ["Power, hidden", "in plain sight."]
    : ["Power that rises", "to the occasion."];

export const HERO_SLIDES: HeroSlide[] = [
  {
    handle: H.v16,
    scene: "v16-kitchen",
    alt: "Black V16 with warm LED lighting on a marble kitchen island",
    headline: FIRST_HEADLINE,
    text: "Pop-up outlets and fast USB-C charging that disappear into your countertop.",
    label: "Shop the V16",
  },
  {
    handle: H.v15q,
    scene: "v15-office",
    alt: "Black V15 pop-up outlet on a walnut desk",
    headline: ["One desk.", "Four outlets."],
    text: "Plug in from any side and charge your phone wirelessly on top of the V15.",
    label: "Shop the V15",
  },
  {
    handle: H.tri,
    scene: "hubbell-kitchen",
    alt: "Hubbell Tri-Power in white on a quartz countertop",
    headline: ["Low profile.", "More room."],
    text: "Hubbell Tri-Power brings USB-C and Qi charging to your counter in seven finishes.",
    label: "Shop Tri-Power",
    light: true,
  },
];

