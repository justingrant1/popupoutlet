"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Consent-mode support. Only rendered when NEXT_PUBLIC_CONSENT_REQUIRED=true (layout.tsx), in
 * which case GA4 starts with analytics_storage "denied" and this banner records the choice in
 * localStorage ("po_consent") and updates Google consent mode. The default (unset) behaviour is
 * unchanged from production: GA4 loads normally and no banner is shown.
 */
export default function ConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem("po_consent")) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  function choose(value: "granted" | "denied") {
    try {
      localStorage.setItem("po_consent", value);
    } catch {}
    const w = window as unknown as { gtag?: (...a: unknown[]) => void };
    w.gtag?.("consent", "update", { analytics_storage: value });
    setShow(false);
  }

  if (!show) return null;
  return (
    <div className="consent" role="dialog" aria-label="Cookie preferences">
      <p>
        We use analytics cookies to understand how the store is used. Cart and saved products stay on your device
        either way. See our <Link href="/privacy">privacy policy</Link>.
      </p>
      <div className="acts">
        <button type="button" className="btn ghost-dark btn-ghost-dark" onClick={() => choose("denied")}>Decline</button>
        <button type="button" className="btn dark" onClick={() => choose("granted")}>Accept</button>
      </div>
    </div>
  );
}
