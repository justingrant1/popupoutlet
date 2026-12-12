import Link from "next/link";
import { RawProduct, money, imgPath, isOnSale, compareAtPrice, saleDiscountPct } from "@/lib/catalog";
import { variantColor } from "@/lib/variants";
import type { RatingSummary } from "@/lib/supabase";

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return <span className="stars">{"★".repeat(full)}{"☆".repeat(5 - full)}</span>;
}

/** `r` is the real rating from published reviews; omitted/undefined → no stars are shown. */
export default function ProductCard({ p, r }: { p: RawProduct; r?: RatingSummary }) {
  const sale = isOnSale(p);
  const was = compareAtPrice(p);
  const pct = saleDiscountPct(p);
  const swatches = Array.from(
    new Set(p.variants.map((v) => variantColor(p, v)).filter(Boolean))
  );

  return (
    <Link href={`/products/${p.handle}`} className="card">
      <div className="thumb">
        {sale && pct > 0 && <span className="tag-sale">−{pct}%</span>}
        <img src={imgPath(p.variants[0]?.primary_image || "")} alt={p.title} loading="lazy" />
      </div>
      <div className="body">
        <div className="type">{p.product_type}</div>
        <div className="name">{p.title}</div>
        {r && r.count > 0 && (
          <div className="rating">
            <Stars rating={r.rating} /> {r.rating.toFixed(1)} ({r.count})
          </div>
        )}
        {swatches.length > 1 && (
          <div className="swatches">
            {swatches.map((c) => (
              <span
                key={c}
                className="swatch"
                title={c}
                style={{ background: colorHex(c) }}
              />
            ))}
          </div>
        )}
        <div className="price">
          {money(p.price_min)}
          {was && <span className="was">{money(was)}</span>}
        </div>
      </div>
    </Link>
  );
}

function colorHex(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("black")) return "#1a1a1a";
  if (n.includes("silver")) return "#c8ccd1";
  if (n.includes("white")) return "#f4f4f4";
  if (n.includes("gold") || n.includes("brass")) return "#c9a227";
  if (n.includes("bronze")) return "#8c6a3f";
  if (n.includes("nickel") || n.includes("chrome") || n.includes("alumin")) return "#b8bcc2";
  if (n.includes("grey") || n.includes("gray")) return "#8a8f98";
  return "#999";
}
