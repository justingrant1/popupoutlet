/**
 * Central SEO configuration.
 * Set NEXT_PUBLIC_SITE_URL in production (e.g. https://popupoutlet.com).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://popupoutlet.com"
).replace(/\/+$/, "");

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

export const SITE_DESCRIPTION =
  "Premium flush-mount pop-up power outlets with 65W USB-C fast charging, wireless Qi and ambient LED light for kitchens, islands, desks and workspaces. UL-approved with free US shipping.";

/** Absolute URL helper for canonicals, sitemaps and structured data. */
export function absUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return SITE_URL + "/" + path.replace(/^\/+/, "");
}
