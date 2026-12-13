"use client";

import { useEffect, useMemo, useState } from "react";
import Dialog from "./Dialog";
import Icon from "./Icon";
import ProductCard from "./ProductCard";
import ListTracker from "./ListTracker";
import { matchingFacets, relevantFacets, type StoreProduct } from "@/lib/store-types";

type Sort = "featured" | "asc" | "desc" | "name";

/**
 * Filters, sort and applied chips, ported 1:1 from the approved reference (pages.js).
 * Server HTML contains the full, unfiltered product list (crawlable); the URL's ?filter= / ?sort=
 * are applied after hydration. Filter URLs are never canonical - every collection keeps one clean
 * canonical - so filters cannot create duplicate indexable pages.
 */
export default function CollectionBrowser({ products, list }: { products: StoreProduct[]; list: string }) {
  const relevant = useMemo(() => relevantFacets(products), [products]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [draft, setDraft] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<Sort>("featured");
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // Read ?filter= / ?sort= once after mount.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const valid = relevant.flatMap(([, keys]) => keys);
    const want = new Set(params.getAll("filter").filter((k) => valid.includes(k)));
    if (matchingFacets(products, relevant, want).length) setSelected(want);
    const s = params.get("sort");
    if (s === "asc" || s === "desc" || s === "name") setSort(s);
    setReady(true);
  }, [products, relevant]);

  // Mirror state in the URL (other params such as utm_* are preserved).
  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("filter");
    selected.forEach((k) => url.searchParams.append("filter", k));
    if (sort === "featured") url.searchParams.delete("sort");
    else url.searchParams.set("sort", sort);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, [selected, sort, ready]);

  const shown = useMemo(() => {
    const out = matchingFacets(products, relevant, selected).slice();
    if (sort === "asc") out.sort((a, b) => a.price - b.price);
    if (sort === "desc") out.sort((a, b) => b.price - a.price);
    if (sort === "name") out.sort((a, b) => a.name.localeCompare(b.name));
    return out;
  }, [products, relevant, selected, sort]);

  const draftCount = matchingFacets(products, relevant, draft).length;
  const openFilters = () => {
    setDraft(new Set(selected));
    setOpen(true);
  };
  const toggleDraft = (k: string) =>
    setDraft((d) => {
      const n = new Set(d);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  return (
    <>
      <ListTracker name={list} products={shown} />
      <div className="toolrow">
        {relevant.length > 0 && (
          <button type="button" className="filter-btn" onClick={openFilters}>
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M2 7h4m4 0h12M2 17h12m4 0h4" />
              <circle cx="8" cy="7" r="2.4" />
              <circle cx="16" cy="17" r="2.4" />
            </svg>
            <span>Filters</span>
          </button>
        )}
        <span className="tally" aria-live="polite">
          {shown.length} product{shown.length === 1 ? "" : "s"}
        </span>
        {products.length > 1 && (
          <label className="sort">
            Sort by
            <select aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="featured">Featured</option>
              <option value="asc">Price, low to high</option>
              <option value="desc">Price, high to low</option>
              <option value="name">Name, A–Z</option>
            </select>
          </label>
        )}
      </div>
      <div className="applied">
        {Array.from(selected, (k) => (
          <button
            type="button"
            key={k}
            onClick={() =>
              setSelected((s) => {
                const n = new Set(s);
                n.delete(k);
                return n;
              })
            }
          >
            {k} <Icon name="x" size={14} />
          </button>
        ))}
      </div>
      <div className="grid" id="results">
        {shown.map((p, i) => (
          <ProductCard key={p.handle} p={p} list={list} index={i + 1} eager={i < 4} />
        ))}
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} title="Filter products" className="filtersheet">
        <form
          id="facets"
          onSubmit={(e) => {
            e.preventDefault();
            setSelected(new Set(draft));
            setOpen(false);
          }}
        >
          {relevant.map(([name, labels]) => (
            <fieldset key={name}>
              <legend>{name}</legend>
              {labels.map((k) => (
                <label key={k}>
                  <input type="checkbox" name="facet" value={k} checked={draft.has(k)} onChange={() => toggleDraft(k)} />
                  {k}
                </label>
              ))}
            </fieldset>
          ))}
          <div className="filter-actions">
            <button type="button" className="link" onClick={() => setDraft(new Set())}>Clear all</button>
            <button className="btn gold" type="submit" disabled={!draftCount}>
              {draftCount ? `Show ${draftCount} product${draftCount === 1 ? "" : "s"}` : "No matches"}
            </button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
