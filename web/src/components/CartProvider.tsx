"use client";

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from "react";
import { gaEvent } from "@/lib/analytics";

export type CartItem = {
  key: string; // handle::sku
  handle: string;
  sku: string;
  title: string;
  variant: string; // e.g. color
  price: number;
  image: string;
  qty: number;
};

type Removed = { item: CartItem; index: number } | null;

type CartState = {
  items: CartItem[];
  open: boolean;
  count: number;
  subtotal: number;
  /** Last removed line, available for "Undo" until something else changes. */
  removed: Removed;
  /** Saved product handles ("popup-saved" localStorage key, same as the approved reference). */
  saved: string[];
  hydrated: boolean;
  add: (item: Omit<CartItem, "key" | "qty">, qty?: number) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  /** Swap a line for another variant of the same product, merging quantities if it already exists. */
  replace: (key: string, next: Omit<CartItem, "key" | "qty">) => void;
  undo: () => void;
  clear: () => void;
  setOpen: (o: boolean) => void;
  toggleSaved: (handle: string) => void;
};

const CartCtx = createContext<CartState | null>(null);
const STORAGE_KEY = "mps_cart_v1";
const SAVED_KEY = "popup-saved";

function gaLine(i: CartItem | Omit<CartItem, "key" | "qty">, qty: number) {
  return {
    item_id: i.sku,
    item_name: i.title,
    item_variant: i.variant || undefined,
    price: Number(i.price.toFixed(2)),
    quantity: qty,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [removed, setRemoved] = useState<Removed>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const itemsRef = useRef<CartItem[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed.filter((i) => i && i.sku && i.qty > 0));
      }
    } catch {}
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSaved(parsed.filter((x) => typeof x === "string"));
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch {}
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
      } catch {}
    }
  }, [saved, hydrated]);

  // Keep several tabs in sync, like the reference does.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setItems(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === SAVED_KEY && e.newValue) {
        try {
          setSaved(JSON.parse(e.newValue));
        } catch {}
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((item: Omit<CartItem, "key" | "qty">, qty = 1) => {
    const key = `${item.handle}::${item.sku}`;
    setRemoved(null);
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, 20) } : i));
      }
      return [...prev, { ...item, key, qty: Math.min(qty, 20) }];
    });
    gaEvent("add_to_cart", {
      currency: "USD",
      value: Number((item.price * qty).toFixed(2)),
      items: [gaLine(item, qty)],
    });
    setOpen(true);
  }, []);

  const remove = useCallback((key: string) => {
    const index = itemsRef.current.findIndex((i) => i.key === key);
    const item = itemsRef.current[index];
    if (!item) return;
    setRemoved({ item, index });
    setItems((prev) => prev.filter((i) => i.key !== key));
    gaEvent("remove_from_cart", {
      currency: "USD",
      value: Number((item.price * item.qty).toFixed(2)),
      items: [gaLine(item, item.qty)],
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    if (qty <= 0) {
      remove(key);
      return;
    }
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 20) } : i)));
  }, [remove]);

  const replace = useCallback((key: string, next: Omit<CartItem, "key" | "qty">) => {
    setRemoved(null);
    setItems((prev) => {
      const from = prev.find((i) => i.key === key);
      if (!from) return prev;
      const nextKey = `${next.handle}::${next.sku}`;
      if (nextKey === key) return prev;
      const without = prev.filter((i) => i.key !== key);
      const dup = without.find((i) => i.key === nextKey);
      if (dup) return without.map((i) => (i.key === nextKey ? { ...i, qty: Math.min(i.qty + from.qty, 20) } : i));
      const at = prev.findIndex((i) => i.key === key);
      const copy = [...prev];
      copy[at] = { ...next, key: nextKey, qty: from.qty };
      return copy;
    });
  }, []);

  const undo = useCallback(() => {
    const r = removed;
    if (!r) return;
    setRemoved(null);
    setItems((prev) => {
      if (prev.some((i) => i.key === r.item.key)) {
        return prev.map((i) => (i.key === r.item.key ? { ...i, qty: Math.min(i.qty + r.item.qty, 20) } : i));
      }
      const copy = [...prev];
      copy.splice(Math.min(r.index, copy.length), 0, r.item);
      return copy;
    });
  }, [removed]);

  const clear = useCallback(() => {
    setRemoved(null);
    setItems([]);
  }, []);

  const toggleSaved = useCallback((handle: string) => {
    setSaved((prev) => (prev.includes(handle) ? prev.filter((h) => h !== handle) : [...prev, handle]));
  }, []);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);

  const value = useMemo<CartState>(
    () => ({
      items, open, count, subtotal, removed, saved, hydrated,
      add, remove, setQty, replace, undo, clear, setOpen, toggleSaved,
    }),
    [items, open, count, subtotal, removed, saved, hydrated, add, remove, setQty, replace, undo, clear, toggleSaved]
  );

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
