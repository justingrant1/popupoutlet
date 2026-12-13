"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { StoreProduct } from "@/lib/store-types";

type Panel = "search" | "compare" | "menu" | "quick" | null;

type StoreState = {
  products: StoreProduct[];
  /** Outlets only, in the compare picker order. */
  models: StoreProduct[];
  byHandle: (h: string) => StoreProduct | undefined;
  panel: Panel;
  query: string;
  setQuery: (q: string) => void;
  pair: [string, string];
  setPair: (p: [string, string]) => void;
  quick: string | null;
  /** Where the quick view was opened from, for its "Back to …" link. */
  source: "search" | "" ;
  openSearch: () => void;
  openCompare: (handle?: string) => void;
  openMenu: () => void;
  openQuick: (handle: string) => void;
  back: () => void;
  closePanel: () => void;
};

const Ctx = createContext<StoreState | null>(null);

export function StoreProvider({
  products,
  modelHandles,
  children,
}: {
  products: StoreProduct[];
  modelHandles: string[];
  children: ReactNode;
}) {
  const [panel, setPanel] = useState<Panel>(null);
  const [query, setQuery] = useState("");
  const [quick, setQuick] = useState<string | null>(null);
  const [source, setSource] = useState<"search" | "">("");
  const [pair, setPair] = useState<[string, string]>([modelHandles[0], modelHandles[1]]);

  const byHandle = useCallback((h: string) => products.find((p) => p.handle === h), [products]);
  const models = useMemo(
    () => modelHandles.map((h) => products.find((p) => p.handle === h)).filter((p): p is StoreProduct => !!p),
    [products, modelHandles]
  );

  const value = useMemo<StoreState>(
    () => ({
      products,
      models,
      byHandle,
      panel,
      query,
      setQuery,
      pair,
      setPair,
      quick,
      source,
      openSearch: () => {
        setQuery("");
        setSource("search");
        setPanel("search");
      },
      openCompare: (handle?: string) => {
        if (handle) setPair([handle, handle === modelHandles[0] ? modelHandles[1] : modelHandles[0]]);
        setSource("");
        setPanel("compare");
      },
      openMenu: () => setPanel("menu"),
      openQuick: (handle: string) => {
        setPanel((cur) => {
          setSource(cur === "search" ? "search" : "");
          return "quick";
        });
        setQuick(handle);
      },
      back: () => setPanel(source === "search" ? "search" : null),
      closePanel: () => setPanel(null),
    }),
    [products, models, byHandle, panel, query, pair, quick, source, modelHandles]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used within StoreProvider");
  return v;
}
