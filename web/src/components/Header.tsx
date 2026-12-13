"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { useCart } from "./CartProvider";
import { useStore } from "./StoreProvider";
import { HANDLES_FOR_MENU } from "@/lib/menu";

/** Header with server-rendered mega menus (every link is a real <a>), matching the approved reference. */
export default function Header() {
  const { count, saved, setOpen: openBag, hydrated } = useCart();
  const { openSearch, openCompare, openMenu } = useStore();
  const [drop, setDrop] = useState<"shop" | "support" | null>(null);
  const wrap = useRef<HTMLElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!wrap.current?.contains(e.target as Node)) setDrop(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDrop(null);
    }
    function onFocus(e: FocusEvent) {
      if (!(e.target as HTMLElement).closest?.(".navgroup")) setDrop(null);
    }
    function onResize() {
      if (window.innerWidth <= 900) setDrop(null);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const toggle = (k: "shop" | "support") => setDrop((d) => (d === k ? null : k));
  const close = () => setDrop(null);
  const m = HANDLES_FOR_MENU;
  const bagLabel = count ? `Shopping cart, ${count} item${count === 1 ? "" : "s"}` : "Shopping cart";

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <div className="strip">
        <Link href="/shipping"><Icon name="truck" wrap />Free shipping on all U.S. orders</Link>
      </div>
      <header ref={wrap}>
        <div className="wrap row">
          <button className="icon mobile" aria-label="Open menu" onClick={openMenu} type="button">
            <Icon name="menu" wrap />
          </button>
          <Link className="brand" href="/">
            <img src="/mark.svg" width={37} height={37} alt="" />
            Popup<span>Outlet</span>
          </Link>
          <nav aria-label="Main">
            <div className="navgroup">
              <button type="button" aria-expanded={drop === "shop"} aria-controls="shop" onClick={() => toggle("shop")}>
                Shop Outlets <Icon name="down" wrap />
              </button>
              <div className="mega" id="shop" hidden={drop !== "shop"}>
                <div className="wrap menu-body">
                  <div>
                    <h3>Shop by lift</h3>
                    <Link href="/collections/gas-strut" onClick={close}>Gas-strut lift</Link>
                    <Link href="/collections/motorized" onClick={close}>Motorized</Link>
                    <Link href="/collections/all?filter=Spring" onClick={close}>Spring lift</Link>
                    <Link className="under" href="/collections/all?filter=Outlets" onClick={close}>All outlets</Link>
                  </div>
                  <div>
                    <h3>Shop by brand</h3>
                    <Link href="/collections/all?filter=PopupOutlet" onClick={close}>PopupOutlet</Link>
                    <Link href="/collections/hubbell" onClick={close}>Hubbell</Link>
                    <Link href="/collections/point-pod" onClick={close}>Point Pod</Link>
                  </div>
                  <div>
                    <h3>Explore</h3>
                    <Link href="/collections/all" onClick={close}>All products</Link>
                    <Link href="/buying-guide" onClick={close}>Buying guide</Link>
                    <Link href="/collections/accessories" onClick={close}>Accessories</Link>
                    <Link href="/collections/sale" className="sale" onClick={close}>Sale</Link>
                  </div>
                  <Link className="menu-shot" href={m.featured.url} onClick={close}>
                    <img src="/scenes/v16-kitchen.webp" alt="" loading="lazy" width={600} height={240} />
                    <span>{m.featured.name}</span>
                  </Link>
                </div>
              </div>
            </div>
            <Link href="/collections/accessories">Accessories</Link>
            <button type="button" onClick={() => openCompare()}>Compare Models</button>
            <Link href="/trade">Trade</Link>
            <div className="navgroup">
              <button type="button" aria-expanded={drop === "support"} aria-controls="support" onClick={() => toggle("support")}>
                Support <Icon name="down" wrap />
              </button>
              <div className="mega" id="support" hidden={drop !== "support"}>
                <div className="wrap menu-body">
                  <div>
                    <h3>Customer care</h3>
                    <Link href="/shipping" onClick={close}>Shipping &amp; delivery</Link>
                    <Link href="/returns" onClick={close}>Returns &amp; refunds</Link>
                    <Link href="/contact" onClick={close}>Contact us</Link>
                  </div>
                  <div>
                    <h3>Choosing an outlet</h3>
                    <Link href="/buying-guide" onClick={close}>Buying guide</Link>
                    <button type="button" onClick={() => { close(); openCompare(); }}>Compare models</button>
                    <Link href="/trade" onClick={close}>Trade pricing</Link>
                  </div>
                  <div>
                    <h3>Get in touch</h3>
                    <a href={`tel:${m.phoneTel}`}>{m.phone}</a>
                    <a href={`mailto:${m.email}`}>{m.email}</a>
                    <small>Mon–Fri, 9 am–5 pm ET</small>
                  </div>
                  <Link className="menu-shot" href="/buying-guide" onClick={close}>
                    <img src="/scenes/v15-office.webp" alt="" loading="lazy" width={600} height={240} />
                    <span>Find your outlet</span>
                  </Link>
                </div>
              </div>
            </div>
          </nav>
          <div className="tools">
            <button className="icon" aria-label="Search products" onClick={openSearch} type="button">
              <Icon name="search" wrap />
            </button>
            <Link className="icon" aria-label="Saved products" href="/saved">
              <Icon name="heart" wrap />
              {hydrated && saved.length > 0 && <span id="savedCount">{saved.length}</span>}
            </Link>
            <button className="icon" aria-label={bagLabel} onClick={() => openBag(true)} type="button">
              <Icon name="bag" wrap />
              {hydrated && count > 0 && <span id="bagCount">{count}</span>}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
