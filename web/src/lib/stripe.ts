import Stripe from "stripe";

const key = process.env.STRIPE_SECRET_KEY;

export const stripe = key
  ? new Stripe(key, { apiVersion: "2024-06-20" })
  : (null as unknown as Stripe);

// Test-mode keys (sk_test_...) never charge real cards. Warn loudly if one is
// being used on a production deployment so this can't go unnoticed again.
if (key?.startsWith("sk_test_") && process.env.VERCEL_ENV === "production") {
  console.warn(
    "[stripe] WARNING: STRIPE_SECRET_KEY is a TEST key in production. " +
      "Customers will NOT be charged. Use an sk_live_ key."
  );
}

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}
