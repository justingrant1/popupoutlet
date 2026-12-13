import type { Metadata } from "next";
import Link from "next/link";
import PolicyLayout from "@/components/PolicyLayout";
import { pageMeta } from "@/lib/seo";

const DESC =
  "Free US shipping on all PopupOutlet orders. Processing times, delivery estimates, and tracking details.";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: DESC,
  ...pageMeta("/shipping", "Shipping Policy | PopupOutlet", DESC),
};

// Policy wording is unchanged from production (same facts, same numbers); only the layout is new.
export default function ShippingPage() {
  return (
    <PolicyLayout
      crumb="Shipping Policy"
      h1="Shipping Policy"
      lead={
        <>
          We offer <strong>free standard shipping on all orders within the United States</strong>. Orders are processed
          within 1–2 business days. Standard delivery typically arrives within 3–7 business days after processing,
          depending on your location.
        </>
      }
      sections={[
        {
          id: "processing",
          title: "Order processing",
          body: (
            <p>
              Orders placed before 1:00 PM ET on a business day are usually processed the same day. Orders placed on
              weekends or holidays are processed the next business day. You&apos;ll receive a confirmation email as soon
              as your order ships.
            </p>
          ),
        },
        {
          id: "tracking",
          title: "Tracking",
          body: (
            <p>
              A tracking number is emailed to you when your order leaves our warehouse. If you haven&apos;t received
              tracking within 3 business days, please{" "}
              <Link href="/contact?topic=shipping">contact us</Link>.
            </p>
          ),
        },
        {
          id: "destinations",
          title: "Shipping destinations",
          body: (
            <p>
              We currently ship to all 50 US states. For questions about international shipping, please reach out and
              we&apos;ll do our best to help.
            </p>
          ),
        },
        {
          id: "lost",
          title: "Lost or delayed packages",
          body: (
            <p>
              If your package is delayed, lost, or arrives damaged, contact us at{" "}
              <Link href="/contact?topic=shipping">our contact page</Link> and we&apos;ll make it right. See our{" "}
              <Link href="/returns">returns and refund policy</Link> for damaged items.
            </p>
          ),
        },
      ]}
    />
  );
}
