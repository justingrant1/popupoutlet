"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { money, type StoreProduct } from "@/lib/store-types";
import { gaEvent, gaItem } from "@/lib/analytics";
import { useStore } from "./StoreProvider";
import SaveButton from "./SaveButton";
import Icon from "./Icon";

export function PriceLine({ p }: { p: StoreProduct }) {
  return (
    <span className="price">
      {p.from && (
        <>
          <small>From</small>{" "}
        </>
      )}
      {money(p.price)}
      {p.old ? (
        <>
          {" "}
          <del>{money(p.old)}</del>
        </>
      ) : null}
    </span>
  );
}

export default function ProductCard({
  p,
  list,
  index,
  eager,
}: {
  p: StoreProduct;
  list?: string;
  index?: number;
  eager?: boolean;
}) {
  const { openQuick } = useStore();
  return (
    <article className="card">
      <Link
        href={p.url}
        onClick={() =>
          gaEvent("select_item", {
            item_list_name: list,
            items: [gaItem(p, null, { item_list_name: list, index })],
          })
        }
      >
        <div className="photo" style={{ "--height": `${p.height}%` } as CSSProperties}>
          <img
            src={p.img}
            alt={p.title}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            width={560}
            height={560}
          />
        </div>
        {p.badge ? <span className={"badge" + (p.old ? " offer" : "")}>{p.badge}</span> : null}
        <h3>{p.name}</h3>
        <p>{p.desc}</p>
        <PriceLine p={p} />
      </Link>
      <div className="controls">
        <SaveButton handle={p.handle} name={p.name} />
        <button
          type="button"
          className="quick icon"
          aria-label={`Quick view ${p.name}`}
          onClick={() => openQuick(p.handle)}
        >
          <Icon name="plus" size={19} />
        </button>
      </div>
    </article>
  );
}
