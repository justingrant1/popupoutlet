import Link from "next/link";
import { ADDRESS, PHONE_DISPLAY, PHONE_TEL, SUPPORT_EMAIL } from "@/lib/seo";
import CompareButton from "./CompareButton";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <Link className="brand" href="/">
              <img src="/mark.svg" alt="" width={36} height={36} />
              Popup<span>Outlet</span>
            </Link>
            <p>
              {ADDRESS.street}
              <br />
              {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}
            </p>
          </div>
          <div>
            <h3>Shop</h3>
            <Link href="/collections/all">All products</Link>
            <Link href="/collections/all?filter=Outlets">All outlets</Link>
            <Link href="/collections/accessories">Accessories</Link>
            <Link href="/collections/sale">Sale</Link>
            <CompareButton>Compare models</CompareButton>
            <Link href="/cart">Your cart</Link>
          </div>
          <div>
            <h3>Support</h3>
            <Link href="/buying-guide">Buying guide</Link>
            <Link href="/about">About us</Link>
            <Link href="/shipping">Shipping</Link>
            <Link href="/returns">Returns &amp; refunds</Link>
            <Link href="/contact">Contact us</Link>
            <Link href="/trade">Trade pricing</Link>
          </div>
          <div>
            <h3>Get in touch</h3>
            <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            <p>Mon–Fri, 9 am–5 pm ET</p>
          </div>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} PopupOutlet</span>
          <Link href="/privacy">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
