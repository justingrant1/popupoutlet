import { pageEntries, urlsetXml, XML_HEADERS } from "@/lib/sitemaps";

export const dynamic = "force-static";

export function GET() {
  return new Response(urlsetXml(pageEntries()), { headers: XML_HEADERS });
}
