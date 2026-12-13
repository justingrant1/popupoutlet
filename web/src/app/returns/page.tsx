import type { Metadata } from "next";
import Link from "next/link";
import PolicyLayout from "@/components/PolicyLayout";
import { pageMeta } from "@/lib/seo";

const DESC =
  "30-day returns on PopupOutlet products. How to start a return, refund timelines, and warranty coverage.";

export const metadata: Metadata = {
  title: "Returns & Refunds",
  description: DESC,
  ...pageMeta("/returns", "Returns & Refunds | PopupOutlet", DESC),
};

// Policy wording is unchanged from production; only the layout is new.
export default function ReturnsPage() {
  return (
    <PolicyLayout
      crumb="Returns & Refunds"
      h1="Returns & Refunds"
      lead={
        <>
          We want you to love your purchase. If you&apos;re not completely satisfied, you may return eligible items
          within <strong>30 days of delivery</strong> for a full refund of the item price.
        </>
      }
      sections={[
        {
          id: "conditions",
          title: "Return conditions",
          body: (
            <ul>
              <li>Items must be unused, uninstalled, and in their original packaging.</li>
              <li>Proof of purchase (order number) is required.</li>
              <li>Custom, made-to-order, or clearance items may not be eligible.</li>
            </ul>
          ),
        },
        {
          id: "start",
          title: "How to start a return",
          body: (
            <p>
              Email us at <Link href="/contact?topic=return">our contact page</Link> with your order number and the
              item(s) you&apos;d like to return. We&apos;ll send return instructions and, where applicable, a prepaid
              label.
              <br />
              <Link className="btn gold" href="/contact?topic=return">Request a return</Link>
            </p>
          ),
        },
        {
          id: "refunds",
          title: "Refunds",
          body: (
            <p>
              Once we receive and inspect your return, we&apos;ll process your refund to the original payment method
              within 5–10 business days. You&apos;ll get an email confirmation when the refund is issued.
            </p>
          ),
        },
        {
          id: "damaged",
          title: "Damaged or defective items",
          body: (
            <p>
              If your item arrives damaged or defective,{" "}
              <Link href="/contact?topic=damage">contact us within 30 days</Link> and we&apos;ll arrange a free
              replacement or full refund — no return shipping cost to you.
            </p>
          ),
        },
        {
          id: "warranty",
          title: "Warranty",
          body: (
            <p>
              Our outlets are covered by a manufacturer warranty against defects in materials and workmanship. Reach
              out and we&apos;ll help you with any{" "}
              <Link href="/contact?topic=warranty">warranty claim</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
