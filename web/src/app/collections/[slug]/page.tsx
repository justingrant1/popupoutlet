import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import CollectionBrowser from "@/components/CollectionBrowser";
import TradeBand from "@/components/TradeBand";
import JsonLd from "@/components/JsonLd";
import Icon from "@/components/Icon";
import { CATEGORIES, productsInCategory, imgPath } from "@/lib/catalog";
import { storeProducts } from "@/lib/store";
import { COLLECTION_ART } from "@/lib/merch";
import { absUrl, pageMeta } from "@/lib/seo";

export const revalidate = 600;

export function generateStaticParams() {
  return CATEGORIES.filter((c) => c.slug !== "all").map((c) => ({ slug: c.slug }));
}

function collectionDescription(label: string, count: number): string {
  return `Shop ${count} ${label.toLowerCase()} pop-up power outlets with USB-C fast charging, wireless Qi and flush-mount designs. UL-approved with free US shipping.`;
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const cat = CATEGORIES.find((c) => c.slug === params.slug);
  if (!cat) return { title: "Collection" };
  const count = productsInCategory(params.slug).length;
  const description = collectionDescription(cat.label, count);
  return {
    title: `${cat.label} Pop-Up Outlets`,
    description,
    ...pageMeta(`/collections/${cat.slug}`, `${cat.label} Pop-Up Outlets | PopupOutlet`, description),
  };
}

const EXPLORE: Record<string, string[]> = {
  all: ["gas-strut", "motorized", "hubbell"],
  "gas-strut": ["motorized", "hubbell", "point-pod"],
  motorized: ["gas-strut", "hubbell", "point-pod"],
  hubbell: ["gas-strut", "motorized", "point-pod"],
  "point-pod": ["gas-strut", "motorized", "hubbell"],
  accessories: ["gas-strut", "motorized", "hubbell"],
  sale: ["gas-strut", "motorized", "hubbell"],
};

export default function CollectionPage({ params }: { params: { slug: string } }) {
  const cat = CATEGORIES.find((c) => c.slug === params.slug);
  if (!cat) notFound();

  const inCat = new Set(productsInCategory(params.slug).map((p) => p.handle));
  const products = storeProducts().filter((p) => inCat.has(p.handle));
  const art = COLLECTION_ART[cat.slug];
  const intro = art?.intro || collectionDescription(cat.label, products.length);
  const saleArt = cat.slug === "sale" ? products[0] : undefined;
  const explore = (EXPLORE[cat.slug] || EXPLORE.all)
    .map((s) => CATEGORIES.find((c) => c.slug === s))
    .filter((c): c is NonNullable<typeof c> => !!c);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${cat.label} Pop-Up Outlets`,
    description: collectionDescription(cat.label, products.length),
    url: absUrl(`/collections/${cat.slug}`),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: productsInCategory(params.slug).slice(0, 30).map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absUrl(`/products/${p.handle}`),
        name: p.title,
        image: absUrl(encodeURI(imgPath(p.variants[0]?.primary_image || ""))),
      })),
    },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
      { "@type": "ListItem", position: 2, name: cat.label, item: absUrl(`/collections/${cat.slug}`) },
    ],
  };

  return (
    <div id="collection">
      <JsonLd data={[collectionLd, breadcrumbLd]} />
      <div className="collection-top">
        <div className="wrap">
          <div className="collection-title">
            <div className="crumb">
              <Link href="/">Home</Link>
              <i><Icon name="down" size={15} /></i>
              <span>{cat.label}</span>
            </div>
            <h1>{cat.label}</h1>
            <p>{intro}</p>
          </div>
        </div>
        <div className="collection-art">
          {art?.scene ? (
            <img src={`/scenes/${art.scene}.webp`} alt="" className={art.scene} width={1983} height={793} fetchPriority="high" />
          ) : saleArt ? (
            <img src={saleArt.img} alt={saleArt.title} className="sale-photo" width={560} height={560} />
          ) : null}
        </div>
      </div>

      <section className="wrap listing" aria-label="Products">
        {products.length === 0 ? (
          <p className="muted">No products in this collection yet.</p>
        ) : (
          <CollectionBrowser products={products} list={`${cat.label} Pop-Up Outlets`} />
        )}
      </section>

      <div className="wrap collection-nav">
        <h2>Explore more</h2>
        <div className="other-collections">
          {explore.map((c) => {
            const a = COLLECTION_ART[c.slug];
            return (
              <Link key={c.slug} href={`/collections/${c.slug}`}>
                {a?.scene && <img loading="lazy" src={`/scenes/${a.scene}.webp`} className={a.scene} alt="" width={1983} height={793} />}
                <strong>{c.label}</strong>
              </Link>
            );
          })}
        </div>
      </div>
      <TradeBand />
    </div>
  );
}
