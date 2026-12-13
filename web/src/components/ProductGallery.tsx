"use client";

import { useEffect, useRef, useState } from "react";
import Dialog from "./Dialog";
import Icon from "./Icon";

export type Photo = { kind: string; view: string; src: string; thumb: string };

/**
 * Product gallery + zoom dialog, ported from the approved reference (detail.js):
 * large photo with magnifier, thumbnails, arrow keys, swipe, 2.3x zoom-on-click.
 * Photos come from the existing production image set for the selected variant.
 */
export default function ProductGallery({
  photos,
  alt,
  badge,
  offer,
  note,
  openDrawingSignal,
}: {
  photos: Photo[];
  alt: string;
  badge?: string;
  offer?: boolean;
  note?: string;
  openDrawingSignal?: number;
}) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [closer, setCloser] = useState(false);
  const [origin, setOrigin] = useState("center");
  const finger = useRef<{ x: number; y: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const size = photos.length;

  // A different variant brings a different photo set: start from the first picture again.
  const sig = photos.map((p) => p.src).join("|");
  useEffect(() => {
    setIndex(0);
  }, [sig]);

  // "View dimensions" link in the buy box.
  useEffect(() => {
    if (!openDrawingSignal) return;
    const at = photos.findIndex((p) => p.kind === "diagram");
    if (at !== -1) {
      setIndex(at);
      setZoom(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openDrawingSignal]);

  const go = (i: number) => {
    setIndex((i + size) % size);
    setCloser(false);
  };

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const inGallery = root.current?.contains(document.activeElement);
      if (!zoom && !inGallery) return;
      e.preventDefault();
      setIndex((i) => (i + (e.key === "ArrowLeft" ? -1 : 1) + size) % size);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [zoom, size]);

  const cur = photos[Math.min(index, size - 1)];
  if (!cur) return null;
  const cls = cur.kind === "scene" ? "scene" : cur.kind === "diagram" ? "diagram" : "studio";
  const label = (p: Photo) => `${alt} - ${p.view}`;

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      finger.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const b = finger.current;
      finger.current = null;
      if (!b) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - b.x;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - b.y) * 1.6) go(index + (dx < 0 ? 1 : -1));
    },
  };

  const img = (extra?: object) => (
    <img
      className={cls}
      src={cur.src}
      alt={label(cur)}
      width={1000}
      height={1000}
      fetchPriority={index === 0 ? "high" : undefined}
      {...extra}
    />
  );

  return (
    <div ref={root}>
      <div className="mainpic">
        <button type="button" className="large-pic" aria-label="Zoom product photo" onClick={() => setZoom(true)} {...swipe}>
          {img()}
          <span className="magnifier"><Icon name="zoom" size={21} /></span>
        </button>
        {badge ? <span className={"badge" + (offer ? " offer" : "")}>{badge}</span> : null}
      </div>
      {size > 1 && (
        <div className="thumbs" aria-label="Product photos">
          {photos.map((p, i) => (
            <button key={p.src} type="button" aria-pressed={i === index} aria-label={p.view} onClick={() => go(i)}>
              <img
                className={p.kind === "scene" ? "scene" : "studio"}
                src={p.thumb}
                alt=""
                width={140}
                height={140}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
      {note ? <p className="sample">{note}</p> : null}

      <Dialog open={zoom} onClose={() => { setZoom(false); setCloser(false); }} title={alt} className="wide zoom">
        <button
          type="button"
          className={"enlarged" + (closer ? " closer" : "")}
          aria-label="Toggle magnification"
          style={{ ["--origin" as string]: origin }}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setOrigin(e.detail ? `${((e.clientX - r.x) / r.width) * 100}% ${((e.clientY - r.y) / r.height) * 100}%` : "center");
            setCloser((c) => !c);
          }}
          {...swipe}
        >
          {img({ fetchPriority: undefined })}
        </button>
        <div className="zoom-tools">
          {size > 1 && (
            <button type="button" className="icon" aria-label="Previous photo" onClick={() => go(index - 1)}>
              <Icon name="prev" size={18} />
            </button>
          )}
          <span className="zoom-count">{index + 1} / {size}</span>
          {size > 1 && (
            <button type="button" className="icon" aria-label="Next photo" onClick={() => go(index + 1)}>
              <Icon name="next" size={18} />
            </button>
          )}
        </div>
      </Dialog>
    </div>
  );
}
