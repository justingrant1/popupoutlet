import type { Metadata } from "next";
import Link from "next/link";
import CompareButton from "@/components/CompareButton";
import TradeBand from "@/components/TradeBand";
import Icon from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import { absUrl, pageMeta } from "@/lib/seo";
import { H } from "@/lib/merch";

const TITLE = "Pop-Up Outlet Buying Guide: Lift, Charging, Cutout Size & Finish";
const DESC =
  "How to choose a pop-up outlet: compare gas-strut, motorized and spring lifts, USB-C and wireless charging, countertop cutout sizes and finishes for kitchen islands and desks.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  ...pageMeta("/buying-guide", `${TITLE} | PopupOutlet`, DESC),
};

const p = (h: string) => `/products/${h}`;

// Cutout sizes come from each product's catalog listing (hole-size tags / key features).
const ROWS: { name: string; href: string; lift: string; charging: string; cutout: string; note: string }[] = [
  { name: "V16 with light", href: p(H.v16), lift: "Gas-strut", charging: "65W USB-C, USB-A, Qi wireless", cutout: "100 mm (4 in)", note: "Two 15A outlets, dimmable warm LED light" },
  { name: "V15 quad-sided", href: p(H.v15q), lift: "Gas-strut", charging: "USB-C, USB-A, Qi wireless", cutout: "80 mm (3.15 in)", note: "Four AC outlets, one per side" },
  { name: "V15 white", href: p(H.v15w), lift: "Gas-strut", charging: "USB-C, USB-A, Qi wireless", cutout: "80 mm (3.15 in)", note: "Four AC outlets, plain white lid" },
  { name: "V3C motorized", href: p(H.v3c), lift: "Motorized", charging: "15W USB-C, USB-A, Qi wireless", cutout: "3.75 in", note: "Spill-sealed lid, black, silver or white" },
  { name: "Point Pod Connect", href: p(H.pp), lift: "Motorized", charging: "15W or 65W USB-C, USB-A", cutout: "4 in (102 mm)", note: "Lid takes your own countertop material" },
  { name: "Hubbell Tri-Power", href: p(H.tri), lift: "Spring", charging: "USB-C, USB-A, Qi wireless", cutout: "4 in", note: "15A or 20A, seven finishes, spill-sealed" },
  { name: "Hubbell Dual-Sided", href: p(H.dual), lift: "Spring", charging: "AC outlets only", cutout: "3.5 in", note: "15A or 20A, surface or flush mount" },
];

export default function BuyingGuidePage() {
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
      { "@type": "ListItem", position: 2, name: "Buying guide", item: absUrl("/buying-guide") },
    ],
  };
  return (
    <>
      <JsonLd data={breadcrumbLd} />
      <div className="wrap page-wrap guide-page">
        <div className="crumb">
          <Link href="/">Home</Link>
          <i><Icon name="down" size={15} /></i>
          <span>Buying guide</span>
        </div>
        <section className="guide-intro">
          <div>
            <h1>Find your outlet</h1>
            <p className="lead">
              Start with how you’ll use it, then check the cutout and space below your countertop.
            </p>
            <CompareButton className="btn dark">Compare models</CompareButton>
          </div>
          <img
            src="/scenes/v15-office.webp"
            alt="V15 outlet on a walnut desk"
            width={1983}
            height={793}
            fetchPriority="high"
          />
        </section>

        <div className="guide-list">
          <section>
            <h2>How should it open?</h2>
            <p>
              <Link href="/collections/gas-strut">Gas-strut outlets</Link> rise with a press and push back down by
              hand. <Link href="/collections/motorized">Motorized models</Link> move in both directions at a touch. A
              spring lift, as on the <Link href="/collections/hubbell">Hubbell outlets</Link>, keeps the top low
              against your work surface.
            </p>
          </section>
          <section>
            <h2>What will you plug in?</h2>
            <p>
              The <Link href={p(H.v15q)}>V15</Link> offers four AC outlets for a shared desk. For a laptop that
              charges over USB-C, compare the <Link href={p(H.v16)}>V16</Link> with the 65W version of{" "}
              <Link href={`${p(H.pp)}?variant=PPCV815PDB`}>Point Pod Connect</Link>. For wireless phone charging, look
              for Qi in the product specifications.
            </p>
          </section>
          <section>
            <h2>What will fit?</h2>
            <p>
              The V15 uses an 80 mm cutout, the V16 uses 100 mm, and Point Pod Connect uses 4 inches. Check the
              mounting template and the space for the full unit below the counter, including drawer and rail
              clearance. Confirm the exact model and location with your installer before cutting. The{" "}
              <Link href={p(H.hole)}>102 mm hole saw</Link> is made for Point Pod installations.
            </p>
          </section>
          <section>
            <h2>Which finish?</h2>
            <p>
              Match your hardware with one of seven <Link href="/collections/hubbell">Hubbell</Link> finishes, or use a
              countertop insert with <Link href="/collections/point-pod">Point Pod</Link> for a lid that blends into
              the surface.
            </p>
          </section>
        </div>

        <section className="guide-table-wrap">
          <h2>Models at a glance</h2>
          <div className="table-scroll">
            <table className="guide-table">
              <thead>
                <tr>
                  <th scope="col">Model</th>
                  <th scope="col">Lift</th>
                  <th scope="col">Charging</th>
                  <th scope="col">Cutout</th>
                  <th scope="col">Good to know</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.href}>
                    <th scope="row"><Link href={r.href}>{r.name}</Link></th>
                    <td>{r.lift}</td>
                    <td>{r.charging}</td>
                    <td>{r.cutout}</td>
                    <td>{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <Link className="btn gold" href="/collections/all?filter=Outlets">Shop all outlets</Link>
      </div>
      <TradeBand />
    </>
  );
}
