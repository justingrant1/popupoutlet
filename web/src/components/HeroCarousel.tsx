"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Icon from "./Icon";
import { useStore } from "./StoreProvider";
import type { HeroSlide } from "@/lib/merch";

/**
 * Homepage hero, identical in look and behaviour to the approved reference (three scenes, dots,
 * swipe, "Shop the …" tag). The headline is the page's single <h1> (as in the reference); the
 * server-rendered HTML always contains slide 0's headline, so crawlers see exactly one stable H1.
 */
export default function HeroCarousel({ slides, urls }: { slides: HeroSlide[]; urls: Record<string, string> }) {
  const [page, setPage] = useState(0);
  const { openCompare } = useStore();
  const start = useRef<{ x: number; y: number } | null>(null);
  const n = slides.length;
  const go = (i: number) => setPage((i + n) % n);
  const s = slides[page];

  return (
    <section
      aria-label="Featured outlets"
      aria-roledescription="carousel"
      className={"hero" + (s.light ? " light" : "")}
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const t = e.changedTouches[0];
        const b = start.current;
        start.current = null;
        if (!b) return;
        const dx = t.clientX - b.x;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(t.clientY - b.y) * 1.5) go(page + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="scenes">
        {slides.map((x, i) => (
          <img
            key={x.scene}
            src={`/scenes/${x.scene}.webp`}
            width={1983}
            height={793}
            alt={x.alt}
            className={i === page ? "show" : undefined}
            aria-hidden={i !== page}
            fetchPriority={i === 0 ? "high" : "low"}
            loading={i === 0 ? "eager" : "lazy"}
            decoding={i === 0 ? "sync" : "async"}
          />
        ))}
      </div>
      <div className="wrap stage">
        <div className="copy">
          <div aria-live="polite" aria-atomic="true">
            <h1>
              {s.headline[0]}{" "}
              <br />
              {s.headline[1]}
            </h1>
            <p>{s.text}</p>
          </div>
          <div className="actions">
            <Link className="btn gold" href="/collections/all?filter=Outlets">Shop all outlets</Link>
            <button type="button" className="btn ghost" onClick={() => openCompare()}>
              <Icon name="compare" wrap />
              Compare models
            </button>
          </div>
        </div>
        <div className="pages" aria-label="Choose featured product">
          {slides.map((x, i) => (
            <button
              key={x.handle}
              type="button"
              aria-label={`Show ${x.label.replace("Shop the ", "")}`}
              aria-pressed={i === page}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <Link id="tag" href={urls[s.handle]}>
          <Icon name="plus" wrap />
          <span>{s.label}</span>
        </Link>
      </div>
    </section>
  );
}
