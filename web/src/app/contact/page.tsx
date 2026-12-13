import type { Metadata } from "next";
import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import Icon from "@/components/Icon";
import { ADDRESS, PHONE_DISPLAY, PHONE_TEL, SUPPORT_EMAIL, pageMeta } from "@/lib/seo";

const DESC =
  "Get in touch with the PopupOutlet team for order help, product questions, returns, and wholesale enquiries.";

export const metadata: Metadata = {
  title: "Contact Us",
  description: DESC,
  ...pageMeta("/contact", "Contact Us | PopupOutlet", DESC),
};

export default function ContactPage() {
  return (
    <div className="wrap page-wrap">
      <div className="crumb">
        <Link href="/">Home</Link>
        <i><Icon name="down" size={15} /></i>
        <span>Contact Us</span>
      </div>
      <div className="reach">
        <div>
          <h1>Contact Us</h1>
          <p className="lead">
            We&apos;re here to help with orders, product questions, and returns. The fastest way to reach us is by
            email at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We typically reply within 1 business day.
          </p>
          <div className="reach-list">
            <div>
              <i><Icon name="email" /></i>
              <div>
                <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
              </div>
            </div>
            <div>
              <i><Icon name="phone" /></i>
              <div>
                <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
                <p>
                  Customer support hours: Monday–Friday, 9:00 AM – 5:00 PM ET
                  <br />
                  (excluding US holidays)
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
                  {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}
                  <br />
                  United States
                </p>
              </div>
            </div>
          </div>
          <p className="lead" style={{ marginTop: 0 }}>
            <strong>Order &amp; shipping questions:</strong> include your order number so we can help faster. See our{" "}
            <Link href="/shipping">Shipping Policy</Link> and <Link href="/returns">Returns &amp; Refunds</Link> for
            quick answers.
          </p>
          <p className="lead">
            <strong>Wholesale &amp; trade:</strong> interested in bulk or trade pricing for your business or project?{" "}
            <Link className="link" href="/trade">Ask about trade pricing</Link> and we&apos;ll get back to you with a
            quote.
          </p>
        </div>
        <EnquiryForm kind="contact" />
      </div>
    </div>
  );
}
