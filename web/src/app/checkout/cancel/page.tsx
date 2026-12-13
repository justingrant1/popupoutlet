import type { Metadata } from "next";
import Link from "next/link";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Checkout canceled",
  ...NOINDEX,
};

export default function CancelPage() {
  return (
    <div className="wrap page-wrap">
      <div className="confirm">
        <h1>Checkout canceled</h1>
        <p>No worries — your cart has been saved. You can pick up right where you left off.</p>
        <Link className="btn gold" href="/cart">Return to cart</Link>
        <p style={{ marginTop: 0 }}>
          <Link className="link" href="/collections/all">Continue shopping</Link>
        </p>
      </div>
    </div>
  );
}
