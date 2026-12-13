import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Only API routes are blocked. /checkout/*, /cart and /saved stay crawlable on purpose so
        // search engines can read their `noindex` directive (a disallowed URL can still be indexed
        // from external links, and the noindex would never be seen).
        disallow: ["/api/"],
      },
    ],
    sitemap: absUrl("/sitemap.xml"),
    host: absUrl("/"),
  };
}
