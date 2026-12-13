import type { Metadata } from "next";
import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import Icon from "@/components/Icon";
import { ADDRESS, PHONE_DISPLAY, PHONE_TEL, SUPPORT_EMAIL, pageMeta } from "@/lib/seo";

const TITLE = "Trade & Bulk Pricing for Pop-Up Outlets";
const DESC =
  "Request trade or bulk pricing on PopupOutlet pop-up outlets for builders, designers, electricians and large projects. Send your model, finish and quantity for a quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  ...pageMeta("/trade", `${TITLE} | PopupOutlet`, DESC),
};

export default function TradePage() {
  return (
    <div className="wrap page-wrap">
      <div className="crumb">
        <Link href="/">Home</Link>
        <i><Icon name="down" size={15} /></i>
        <span>Trade pricing</span>
      </div>
      <div className="reach">
        <div>
          <h1>Trade pricing</h1>
          <p className="lead">
            Tell us about your project for a quote on multiple outlets or a wholesale order. Include the models,
            finishes and quantities you need, and we’ll reply by email.
          </p>
          <img
            className="trade-photo"
            src="/scenes/point-pod.webp"
            alt="Point Pod in a stone countertop"
            width={1983}
            height={793}
            loading="lazy"
          />
          <div className="reach-list">
            <div>
              <i><Icon name="email" /></i>
              <div><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></div>
            </div>
            <div>
              <i><Icon name="phone" /></i>
              <div>
                <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
                <p>
                  Monday–Friday, 9 am–5 pm ET
                  <br />
                  Excluding U.S. holidays
                </p>
              </div>
            </div>
            <div>
              <i><Icon name="pin" /></i>
              <div>
                PopupOutlet
                <p>
                  {ADDRESS.street}
                  <br />
                  {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}, United States
                </p>
              </div>
            </div>
          </div>
        </div>
        <EnquiryForm kind="trade" />
      </div>
    </div>
  );
}
