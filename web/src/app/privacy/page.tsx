import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { ADDRESS_LINE, PHONE_DISPLAY, SUPPORT_EMAIL, pageMeta } from "@/lib/seo";

const DESC = "How PopupOutlet collects, uses, and protects your personal information when you shop with us.";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: DESC,
  ...pageMeta("/privacy", "Privacy Policy | PopupOutlet", DESC),
};

// Production wording preserved. Additions (clearly marked) only describe features this redesign adds:
// saved products / cart in browser storage, analytics events, and contact/trade form submissions.
export default function PrivacyPage() {
  return (
    <PolicyLayout
      crumb="Privacy Policy"
      h1="Privacy Policy"
      lead={
        <>
          This Privacy Policy explains how PopupOutlet (&quot;we&quot;, &quot;us&quot;) collects, uses, and safeguards
          your information when you visit our website and make a purchase.
        </>
      }
      sections={[
        {
          id: "collect",
          title: "Information we collect",
          body: (
            <ul>
              <li>
                <strong>Order information:</strong> name, shipping/billing address, email, and phone number needed to
                fulfill your order.
              </li>
              <li>
                <strong>Payment information:</strong> processed securely by our payment provider (Stripe). We do not
                store your full card details.
              </li>
              <li>
                <strong>Usage data:</strong> anonymous analytics such as pages visited, products viewed, cart and
                checkout steps, and device type to improve the site.
              </li>
              <li>
                <strong>Messages you send us:</strong> if you use our contact or trade-pricing forms we store the name,
                email address and message you provide so we can reply.
              </li>
            </ul>
          ),
        },
        {
          id: "use",
          title: "How we use your information",
          body: (
            <p>
              We use your information to process and ship orders, provide customer support, send order updates, and
              improve our products and website. We do not sell your personal information.
            </p>
          ),
        },
        {
          id: "cookies",
          title: "Cookies",
          body: (
            <p>
              We use cookies to keep your cart working, remember preferences, and understand site usage. Your cart and
              saved products are stored in your browser on this device. You can disable cookies in your browser,
              though some features may not work.
            </p>
          ),
        },
        {
          id: "third",
          title: "Third-party services",
          body: (
            <p>
              We share only the data necessary with trusted providers such as our payment processor (Stripe), email
              delivery, analytics and shipping carriers. These providers are bound by their own privacy policies.
            </p>
          ),
        },
        {
          id: "rights",
          title: "Your rights",
          body: (
            <p>
              You may request access to, correction of, or deletion of your personal data at any time by contacting us.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Contact",
          body: (
            <p>
              Questions about this policy? Email us at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>, call{" "}
              {PHONE_DISPLAY}, or write to PopupOutlet, {ADDRESS_LINE}.
            </p>
          ),
        },
        {
          id: "reviews",
          title: "Customer reviews",
          body: (
            <p>
              If you submit a product review we store your name, review text and email address. Your email is used only
              to confirm that you are a verified buyer and to prevent duplicate reviews; it is never published. Your
              name and review are displayed on the product page.
            </p>
          ),
        },
      ]}
    />
  );
}
