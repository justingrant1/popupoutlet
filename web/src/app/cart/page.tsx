import type { Metadata } from "next";
import CartPageView from "@/components/CartPageView";
import { NOINDEX } from "@/lib/seo";

// Utility page: noindex, not in the sitemap, and no canonical (so it never inherits the homepage's).
export const metadata: Metadata = { title: "Your cart", ...NOINDEX };

export default function CartPage() {
  return <CartPageView />;
}
