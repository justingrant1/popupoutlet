import { allProducts, CATEGORIES } from "./catalog";
import { absUrl } from "./seo";

/**
 * Sitemap data: one sitemap per template (pages, collections, products) plus an index.
 *
 * lastmod policy: Google only uses <lastmod> if it is consistently and verifiably accurate, so
 * these dates are EDITED BY HAND when a page's content meaningfully changes. They are never
 * `new Date()` and never touched by a deploy. A URL with no date here is emitted without <lastmod>.
 * <priority> and <changefreq> are intentionally not emitted (Google ignores them).
 */
export type SitemapEntry = { loc: string; lastmod?: string };

/** Date the storefront redesign (copy, layout, structured data) went live. */
const REDESIGN = "2026-12-12";
/** Date the product catalog data (src/data/catalog.json) last changed. */
const CATALOG_UPDATED = "2026-12-12";
/** Date the About page was added. */
const ABOUT_ADDED = "2026-12-13";

/** Per-path content dates for static pages. Bump a date only when that page's content changes. */
const PAGE_UPDATED: Record<string, string> = {
  "/": REDESIGN,
  "/about": ABOUT_ADDED,
  "/buying-guide": REDESIGN,
  "/trade": REDESIGN,
  "/shipping": REDESIGN,
  "/returns": REDESIGN,
  "/privacy": REDESIGN,
  "/contact": REDESIGN,
};

/** Optional per-product / per-collection overrides, keyed by URL path. Falls back to CATALOG_UPDATED. */
const CATALOG_OVERRIDES: Record<string, string> = {};

function entry(path: string, lastmod?: string): SitemapEntry {
  return lastmod ? { loc: absUrl(path), lastmod } : { loc: absUrl(path) };
}

export function pageEntries(): SitemapEntry[] {
  return Object.keys(PAGE_UPDATED).map((p) => entry(p, PAGE_UPDATED[p]));
}

export function collectionEntries(): SitemapEntry[] {
  // "all" is an indexable, self-canonical page, so it belongs here with the rest.
  return CATEGORIES.map((c) => {
    const path = `/collections/${c.slug}`;
    return entry(path, CATALOG_OVERRIDES[path] ?? CATALOG_UPDATED);
  });
}

export function productEntries(): SitemapEntry[] {
  return allProducts().map((p) => {
    const path = `/products/${p.handle}`;
    return entry(path, CATALOG_OVERRIDES[path] ?? CATALOG_UPDATED);
  });
}

/** Child sitemaps, in the order they are listed in the index. */
export const CHILD_SITEMAPS = [
  { path: "/sitemap-pages.xml", entries: pageEntries },
  { path: "/sitemap-collections.xml", entries: collectionEntries },
  { path: "/sitemap-products.xml", entries: productEntries },
] as const;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function urlsetXml(entries: SitemapEntry[]): string {
  const rows = entries
    .map((e) => `  <url>\n    <loc>${esc(e.loc)}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ""}\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
}

/** Newest lastmod among a child's entries; omitted when none of them carries a date. */
function newest(entries: SitemapEntry[]): string | undefined {
  const dates = entries.map((e) => e.lastmod).filter((d): d is string => !!d).sort();
  return dates[dates.length - 1];
}

export function sitemapIndexXml(): string {
  const rows = CHILD_SITEMAPS.map((c) => {
    const last = newest(c.entries());
    return `  <sitemap>\n    <loc>${esc(absUrl(c.path))}</loc>${last ? `\n    <lastmod>${last}</lastmod>` : ""}\n  </sitemap>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</sitemapindex>\n`;
}

/** Every URL across every child sitemap (used by the IndexNow script). */
export function allSitemapUrls(): string[] {
  return CHILD_SITEMAPS.flatMap((c) => c.entries().map((e) => e.loc));
}

export const XML_HEADERS = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, max-age=0, s-maxage=3600",
};
