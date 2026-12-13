import {
  allProducts,
  categoryOf,
  imgPath,
  CATEGORIES,
  type RawProduct,
  type Variant,
} from "@/lib/catalog";
import { brandOf, variantColor, variantCompareAt, variantLabel, variantPath } from "@/lib/variants";
import { SITE_URL } from "@/lib/seo";

/**
 * Google Merchant Center product feed (RSS 2.0).
 * Submit this URL in Merchant Center → Products → Add products → Scheduled fetch:
 *   https://www.popupoutlet.com/feed.xml
 *
 * One <item> per variant, grouped by item_group_id. Every item links to its own variant URL
 * (/products/<handle>?variant=<SKU>) so the landing page shows the exact price, color and stock
 * status submitted here (Google disapproves price/availability mismatches).
 */

export const dynamic = "force-static";
export const revalidate = 86400; // refresh daily

/** Google product taxonomy IDs (taxonomy-with-ids.en-US.txt). */
const CAT_POWER_OUTLETS = "1869"; // Hardware > Power & Electrical Supplies > Power Outlets & Sockets
const CAT_HOLE_SAWS = "6806"; // Hardware > Tool Accessories > Drill & Screwdriver Accessories > Hole Saws

/** Real manufacturers with their own barcodes: send brand + MPN, never identifier_exists=false. */
const BRANDS_WITH_BARCODES = new Set(["hubbell", "point pod"]);

/** Estimated lead time (days) for made-to-order variants, sent as availability_date. */
const BACKORDER_LEAD_DAYS = 14;

function esc(s: string): string {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'");
}

function stripHtml(html: string): string {
  return decodeEntities((html || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

/** Strip characters XML 1.0 forbids so one bad character can't invalidate the whole feed. */
function xmlSafe(s: string): string {
  // eslint-disable-next-line no-control-regex
  return s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "");
}

function abs(rel: string): string {
  if (/^https?:\/\//i.test(rel)) return rel;
  return SITE_URL + encodeURI(imgPath(rel));
}

function googleCategory(p: RawProduct): string {
  return /hole saw/i.test(p.title) ? CAT_HOLE_SAWS : CAT_POWER_OUTLETS;
}

/** Human-readable breadcrumb, e.g. "Pop-Up Outlets > Gas-Strut Lift". */
function productType(p: RawProduct): string {
  const labels = categoryOf(p)
    .map((slug) => CATEGORIES.find((c) => c.slug === slug)?.label)
    .filter((l): l is string => !!l);
  const root = /hole saw|adapter/i.test(p.title) ? "Accessories" : "Pop-Up Outlets";
  return [root, ...labels.filter((l) => l !== root)].join(" > ");
}

function itemXml(p: RawProduct, v: Variant, availabilityDate: string): string {
  const link = SITE_URL + variantPath(p, v);
  const currency = p.currency || "USD";
  const price = parseFloat(v.price) || p.price_min;
  const was = variantCompareAt(v); // real compare-at price only (null when not discounted)
  const label = variantLabel(p, v);
  const brand = brandOf(p);

  const images = (v.images?.length ? v.images : [v.primary_image]).filter(Boolean);
  const mainImage = abs(images[0] || v.primary_image);
  const extraImages = images.slice(1, 11).map(abs);

  const desc = stripHtml(p.description_html).slice(0, 4900) || p.seo?.meta_description || p.title;

  const parts: string[] = [
    `<item>`,
    `<g:id>${esc(v.sku)}</g:id>`,
    `<g:item_group_id>${esc(p.handle)}</g:item_group_id>`,
    `<title>${esc(label ? `${p.title} - ${label}` : p.title)}</title>`,
    `<description>${esc(desc)}</description>`,
    `<link>${esc(link)}</link>`,
    `<g:image_link>${esc(mainImage)}</g:image_link>`,
    ...extraImages.map((im) => `<g:additional_image_link>${esc(im)}</g:additional_image_link>`),
    `<g:availability>${v.available ? "in_stock" : "backorder"}</g:availability>`,
  ];
  if (!v.available) parts.push(`<g:availability_date>${availabilityDate}</g:availability_date>`);

  parts.push(`<g:condition>new</g:condition>`);

  if (was) {
    parts.push(
      `<g:price>${was.toFixed(2)} ${currency}</g:price>`,
      `<g:sale_price>${price.toFixed(2)} ${currency}</g:sale_price>`
    );
  } else {
    parts.push(`<g:price>${price.toFixed(2)} ${currency}</g:price>`);
  }

  parts.push(`<g:brand>${esc(brand)}</g:brand>`, `<g:mpn>${esc(v.sku)}</g:mpn>`);

  // Identifiers: a real GTIN when we have one; manufacturer brands rely on brand + MPN;
  // our own-brand goods have no GTIN, so say so (prevents "missing GTIN" disapprovals).
  if (v.gtin) {
    parts.push(`<g:gtin>${esc(v.gtin)}</g:gtin>`);
  } else if (!BRANDS_WITH_BARCODES.has(brand.toLowerCase())) {
    parts.push(`<g:identifier_exists>false</g:identifier_exists>`);
  }

  parts.push(
    `<g:google_product_category>${googleCategory(p)}</g:google_product_category>`,
    `<g:product_type>${esc(productType(p))}</g:product_type>`
  );

  const color = variantColor(p, v);
  if (color) parts.push(`<g:color>${esc(color)}</g:color>`);

  // Free US shipping — mirrors /shipping (1–2 business days handling, 3–7 transit).
  parts.push(
    `<g:shipping>` +
      `<g:country>US</g:country>` +
      `<g:service>Standard</g:service>` +
      `<g:price>0.00 ${currency}</g:price>` +
      `<g:min_handling_time>1</g:min_handling_time>` +
      `<g:max_handling_time>2</g:max_handling_time>` +
      `<g:min_transit_time>3</g:min_transit_time>` +
      `<g:max_transit_time>7</g:max_transit_time>` +
      `</g:shipping>`
  );

  parts.push(`</item>`);
  return parts.join("");
}

export function GET() {
  const products = allProducts();

  const availabilityDate =
    new Date(Date.now() + BACKORDER_LEAD_DAYS * 86400000).toISOString().slice(0, 10) +
    "T00:00:00+0000";

  const items = products
    .flatMap((p) => p.variants.map((v) => itemXml(p, v, availabilityDate)))
    .join("\n");

  const xml = xmlSafe(
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n` +
      `<channel>\n` +
      `<title>PopupOutlet</title>\n` +
      `<link>${SITE_URL}</link>\n` +
      `<description>Premium flush-mount pop-up power outlets with USB-C, wireless charging and LED light.</description>\n` +
      items +
      `\n</channel>\n</rss>\n`
  );

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
