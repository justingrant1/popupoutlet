/**
 * Central SEO configuration.
 * Primary host is https://www.popupoutlet.com (the apex 308-redirects to it in production).
 * Set NEXT_PUBLIC_SITE_URL=https://www.popupoutlet.com in production. As a safety net, a stale
 * apex value (https://popupoutlet.com) is upgraded to www here so canonicals, sitemap, robots,
 * Open Graph, JSON-LD and the Merchant feed can never point at a host that redirects.
 */
export const PRIMARY_ORIGIN = "https://www.popupoutlet.com";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || PRIMARY_ORIGIN)
  .replace(/\/+$/, "")
  .replace(/^https?:\/\/popupoutlet\.com$/i, PRIMARY_ORIGIN);

/** Business/brand details used across SEO, structured data and the Merchant feed. */
export const BRAND_FALLBACK = "PopupOutlet";
export const SUPPORT_EMAIL = "support@popupoutlet.com";
export const PHONE_DISPLAY = "1 (800) 495-7375";
export const PHONE_TEL = "+18004957375";
export const ADDRESS = {
  street: "300 NE 59th Ter",
  city: "Miami",
  region: "FL",
  postalCode: "33137",
  country: "US",
};
export const ADDRESS_LINE = `${ADDRESS.street}, ${ADDRESS.city}, ${ADDRESS.region} ${ADDRESS.postalCode}`;

/** schema.org shipping/return markup — must mirror /shipping and /returns. */
export const SHIPPING_DETAILS_LD = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "USD" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 7, unitCode: "DAY" },
  },
};

export const RETURN_POLICY_LD = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "US",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 30,
  returnMethod: "https://schema.org/ReturnByMail",
  merchantReturnLink: SITE_URL + "/returns",
};


export const SITE_NAME = "PopupOutlet";

/** Other ways people write the brand; feeds WebSite `alternateName` (Google's site-name input). */
export const SITE_ALTERNATE_NAMES = ["Popup Outlet", "PopupOutlet.com"];

/**
 * Profiles you own on other sites (LinkedIn company page, YouTube, X, GitHub, ...), as full URLs.
 * Emitted as Organization `sameAs`. Leave empty until the profiles exist - never add placeholders.
 */
export const SOCIAL_PROFILES: string[] = [];

/** Square logo used in Organization markup: src/app/apple-icon.png (180x180), served at this path. */
export const LOGO_PATH = "/apple-icon.png";

/**
 * IndexNow key (8-128 chars: letters, digits, dashes). The same string must exist as
 * web/public/<key>.txt containing only the key. Not a secret - it is public by design.
 */
export const INDEXNOW_KEY = "484ccc81bb7fc328040bb5af7244061f";

export const SITE_DESCRIPTION =
  "Premium flush-mount pop-up power outlets with 65W USB-C fast charging, wireless Qi and ambient LED light for kitchens, islands, desks and workspaces. UL-approved with free US shipping.";

/** Absolute URL helper for canonicals, sitemaps and structured data. */
export function absUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return SITE_URL + "/" + path.replace(/^\/+/, "");
}

/**
 * Per-page canonical + Open Graph. Next.js replaces (not merges) `openGraph` between layout and
 * page, so every indexable page passes the complete set through here.
 */
export function pageMeta(path: string, title: string, description: string, image?: string) {
  const url = absUrl(path);
  return {
    alternates: { canonical: path },
    openGraph: {
      type: "website" as const,
      siteName: SITE_NAME,
      locale: "en_US",
      url,
      title,
      description,
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

/** Utility pages: never indexed, never in the sitemap, no canonical to the homepage. */
export const NOINDEX = {
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};
