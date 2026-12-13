import type { Metadata } from "next";
import Link from "next/link";
import Grid from "@/components/Grid";
import HeroCarousel from "@/components/HeroCarousel";
import CompareButton from "@/components/CompareButton";
import TradeBand from "@/components/TradeBand";
import JsonLd from "@/components/JsonLd";
import { allProducts, imgPath } from "@/lib/catalog";
import { storeProducts, featuredProducts } from "@/lib/store";
import { HERO_SLIDES } from "@/lib/merch";
import { absUrl, pageMeta, SITE_DESCRIPTION } from "@/lib/seo";

const TITLE = "PopupOutlet — Premium Pop-Up Power Outlets & USB-C Charging";

export const metadata: Metadata = {
  // Title and description are the original production values (see url-map.csv); only the layout
  // markup changed. The page-level helper sets the one canonical + og:url for this URL.
  title: { absolute: TITLE },
  description: SITE_DESCRIPTION,
  ...pageMeta("/", TITLE, SITE_DESCRIPTION),
};

export default function HomePage() {
  const all = storeProducts();
  const featured = featuredProducts();
  const urls = Object.fromEntries(all.map((p) => [p.handle, p.url]));

  // ItemList structured data (unchanged from production): every catalog product, canonical URLs.
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Pop-Up Power Outlets",
    itemListElement: allProducts().slice(0, 30).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absUrl(`/products/${p.handle}`),
      name: p.title,
      image: absUrl(encodeURI(imgPath(p.variants[0]?.primary_image || ""))),
    })),
  };

  return (
    <>
      <JsonLd data={itemListLd} />
      <HeroCarousel slides={HERO_SLIDES} urls={urls} />

      <section id="catalog" className="wrap">
        <div className="sectionhead">
          <h2 id="shelf">Featured outlets</h2>
          <Link className="link" href="/collections/all">View all products</Link>
        </div>
        <Grid products={featured} list="Featured outlets" eagerCount={4} />
      </section>


      <section id="guide" className="wrap">
        <div className="guide-img">
          <img src="/scenes/v15-office.webp" alt="V15 outlet raised above a wood desktop" loading="lazy" width={1983} height={793} />
        </div>
        <div className="guide-copy">
          <h2>
            Which outlet fits <br />
            your space?
          </h2>
          <details open>
            <summary>Choose how it opens</summary>
            <p>
              Press the lid and a gas strut gently raises the outlet. A motorized model moves up and down at a touch.
              Hubbell’s spring lift, as on the{" "}
              <Link href="/products/hubbell-tri-power-countertop-pop-up-receptacle">Tri-Power</Link> and{" "}
              <Link href="/products/hubbell-dual-sided-pop-up-electrical-outlet">Dual-Sided</Link>, keeps the outlet low
              above the counter.
            </p>
          </details>
          <details>
            <summary>Match your devices</summary>
            <p>
              For a laptop, compare the V16 and the 65W <Link href="/products/point-pod-connect-kitchen-pop-up-outlet?variant=PPCV815PDB">Point Pod</Link>. For a phone, look for a Qi charging pad. The V15
              gives you four AC outlets for a shared workspace. Installing near a sink? A{" "}
              <Link href="/products/gfci-adapter">GFCI adapter</Link> adds ground-fault protection.
            </p>
          </details>
          <details>
            <summary>Check the fit</summary>
            <p>
              The V15 uses an 80 mm cutout and the V16 uses 100 mm. Check the exact model’s mounting template and the
              space below your counter before ordering. Point Pod installs use a{" "}
              <Link href="/products/hole-saw-4-for-point-pod">4 in hole saw</Link>.
            </p>
          </details>
          <CompareButton className="btn dark">Compare models</CompareButton>
        </div>
      </section>

      <TradeBand />
    </>
  );
}
