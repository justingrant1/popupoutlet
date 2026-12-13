import type { Metadata } from "next";
import Link from "next/link";
import PolicyLayout from "@/components/PolicyLayout";
import { ADDRESS_LINE, PHONE_DISPLAY, PHONE_TEL, SUPPORT_EMAIL, pageMeta } from "@/lib/seo";

const TITLE = "About PopupOutlet – Pop-Up Power Outlets for Kitchens & Workspaces";
const DESC =
  "PopupOutlet sells flush-mount pop-up power outlets with USB-C and wireless charging for kitchen islands, countertops and desks, with free US shipping and 30-day returns.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  ...pageMeta("/about", TITLE, DESC),
};

// Facts on this page come from the rest of the site (shipping, returns, trade, contact) and the
// catalog. Do not add history, team or certification claims here unless they are verified.
export default function AboutPage() {
  return (
    <PolicyLayout
      crumb="About"
      h1="About PopupOutlet"
      lead={
        <>
          PopupOutlet is a US online store for <strong>pop-up power outlets</strong>: outlets that sit flush with a
          countertop or desk and rise on a press or a touch when you need power, then disappear when you don&apos;t.
        </>
      }
      sections={[
        {
          id: "what-we-sell",
          title: "What we sell",
          body: (
            <>
              <p>
                We carry gas-strut and motorized pop-up outlets from Modern Power Solutions, spring-lift outlets from
                Hubbell, and the Point Pod Connect, plus installation accessories such as a 4 in hole saw and a GFCI
                adapter. Many models add USB-A, USB-C (up to 65W) and Qi wireless charging.
              </p>
              <p>
                Browse by lift type: <Link href="/collections/gas-strut">gas-strut</Link>,{" "}
                <Link href="/collections/motorized">motorized</Link>, <Link href="/collections/hubbell">Hubbell</Link>{" "}
                and <Link href="/collections/point-pod">Point Pod</Link>, or see{" "}
                <Link href="/collections/all">all products</Link>.
              </p>
            </>
          ),
        },
        {
          id: "choosing",
          title: "Choosing the right outlet",
          body: (
            <p>
              Not sure which model fits your counter, island or desk? Our{" "}
              <Link href="/buying-guide">pop-up outlet buying guide</Link> covers how each one opens, which devices it
              charges and what cutout size to plan for.
            </p>
          ),
        },
        {
          id: "orders",
          title: "Shipping, returns and warranty",
          body: (
            <p>
              Orders ship free within the United States. See our <Link href="/shipping">shipping policy</Link> for
              processing and delivery times, and our <Link href="/returns">returns and warranty policy</Link> for
              30-day returns and warranty coverage.
            </p>
          ),
        },
        {
          id: "trade",
          title: "Trade and bulk orders",
          body: (
            <p>
              Building a kitchen, outfitting an office or buying for a project? Ask for a quote on our{" "}
              <Link href="/trade">trade pricing page</Link>.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Contact us",
          body: (
            <p>
              PopupOutlet, {ADDRESS_LINE}. Call <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a> (Monday–Friday, 9 am–5
              pm ET) or email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. You can also use our{" "}
              <Link href="/contact">contact form</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
