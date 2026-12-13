import type { ReactElement } from "react";

/** Icon paths copied verbatim from the approved reference (store.js / detail.js). */
const PATHS: Record<string, string> = {
  email: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  phone: '<path d="M5 3h3l2 5-2 2a14 14 0 0 0 6 6l2-2 5 2v3q0 3-4 2A19 19 0 0 1 3 7Q2 3 5 3Z"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  bag: '<path d="M4.5 7.5h15l1 13a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1zM8 9V6a4 4 0 0 1 8 0v3"/>',
  truck: '<path d="M3 17H2V5h13v12H8m7-9h4l3 5v4h-1m-6 0h2m-2-4h7"/><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="19" cy="17.5" r="2.5"/>',
  search: '<circle cx="10.7" cy="10.7" r="7.6"/><path d="m16.4 16.4 5 5"/>',
  heart: '<path d="M12 21 3.9 13C-2 6.7 6-1 12 5.9 18-1 26 6.7 20.1 13Z"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  compare: '<rect x="3" y="5" width="7" height="15" rx="1.5"/><rect x="14" y="5" width="7" height="15" rx="1.5"/>',
  x: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M2 6h20M2 12h20M2 18h20"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5M7.5 10.5h6m-3-3v6"/>',
  minus: '<path d="M5 12h14"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  returns: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/><path d="M12 7v5l3 2"/>',
  bolt: '<path d="M13.5 2 4 14h7l-.5 8L20 10h-7z"/>',
  qi: '<circle cx="12" cy="12" r="2"/><path d="M8 7.5a6 6 0 0 0 0 9m8 0a6 6 0 0 0 0-9M5.4 4.4a10 10 0 0 0 0 15.2m13.2 0a10 10 0 0 0 0-15.2"/>',
  usb: '<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M8 12h8"/>',
  bulb: '<path d="M9 17c0-4-3.5-4.3-3.5-8.5a6.5 6.5 0 0 1 13 0C18.5 12.7 15 13 15 17h-6Zm0 2.5h6M11 22h2"/>',
  socket: '<circle cx="12" cy="12" r="9.5"/><path d="M9 8v4m6-4v4m-4 5v-1a1 1 0 1 1 2 0v1"/>',
  lift: '<path d="M2 19h20M6 15V8h12v7M9 5l3-3 3 3M12 2v9"/>',
  ruler: '<path d="m2 15 13-13 7 7L9 22zm4-4 3 3m0-6 2 2m1-5 3 3"/>',
  circle: '<ellipse cx="12" cy="12" rx="10" ry="5"/><path d="M2 12v3c0 6 20 6 20 0v-3"/>',
  layers: '<path d="M2 8 12 3l10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
};

const DEFAULT_SIZE: Record<string, number> = { truck: 18, down: 15, plus: 17, compare: 19, heart: 23, search: 24 };

export type IconName = keyof typeof PATHS;

export default function Icon({ name, size, wrap }: { name: IconName; size?: number; wrap?: boolean }): ReactElement {
  const s = size ?? DEFAULT_SIZE[name] ?? 22;
  const svg = (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={s}
      height={s}
      dangerouslySetInnerHTML={{ __html: PATHS[name] }}
    />
  );
  // The reference wraps static-markup icons in <i> (its CSS targets e.g. #tag i, .strip i, nav i).
  return wrap ? <i>{svg}</i> : svg;
}
