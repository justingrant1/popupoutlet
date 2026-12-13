import { sitemapIndexXml, XML_HEADERS } from "@/lib/sitemaps";

/** Sitemap index listing one child sitemap per template. robots.txt points here. */
export const dynamic = "force-static";

export function GET() {
  return new Response(sitemapIndexXml(), { headers: XML_HEADERS });
}
