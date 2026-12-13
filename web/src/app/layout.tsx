import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import "./ref.css";
import "./extras.css";

import { CartProvider } from "@/components/CartProvider";
import { StoreProvider } from "@/components/StoreProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Overlays from "@/components/Overlays";
import ConsentBanner from "@/components/ConsentBanner";
import JsonLd from "@/components/JsonLd";
import { storeProducts } from "@/lib/store";
import { MODEL_ORDER } from "@/lib/merch";
import {
  SITE_URL,
  SITE_NAME,
  SITE_ALTERNATE_NAMES,
  SITE_DESCRIPTION,
  SOCIAL_PROFILES,
  LOGO_PATH,
  SUPPORT_EMAIL,
  PHONE_TEL,
  ADDRESS,
  absUrl,
} from "@/lib/seo";

// DM Sans (SIL OFL, see ./fonts/OFL.txt) self-hosted: no third-party font request, swap + preload.
const dmSans = localFont({
  src: "./fonts/dmsans.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-dm",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PopupOutlet — Premium Pop-Up Power Outlets & USB-C Charging",
    template: "%s | PopupOutlet",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "pop-up outlet",
    "pop up power outlet",
    "kitchen island outlet",
    "USB-C pop up outlet",
    "flush mount outlet",
    "wireless charging outlet",
    "countertop power outlet",
    "recessed power outlet",
  ],
  // NOTE: no site-wide canonical / og:url here. Every indexable page declares its own, so utility
  // pages (cart, saved, checkout) can never inherit the homepage canonical.
  // Google Search Console / Merchant Center site verification (renders <meta name="google-site-verification">)
  verification: { google: "9yZ7PTp85HEIJ3MkT02l12JZJNVbR2kwgan8ir1sVqs" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "PopupOutlet — Premium Pop-Up Power Outlets & USB-C Charging",
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "PopupOutlet — Premium Pop-Up Power Outlets",
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

const ORG_ID = `${SITE_URL}/#organization`;

const orgLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: absUrl(LOGO_PATH),
    width: 180,
    height: 180,
  },
  description: SITE_DESCRIPTION,
  email: SUPPORT_EMAIL,
  telephone: PHONE_TEL,
  address: {
    "@type": "PostalAddress",
    streetAddress: ADDRESS.street,
    addressLocality: ADDRESS.city,
    addressRegion: ADDRESS.region,
    postalCode: ADDRESS.postalCode,
    addressCountry: ADDRESS.country,
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: PHONE_TEL,
      email: SUPPORT_EMAIL,
      areaServed: "US",
      availableLanguage: "English",
    },
  ],
  // Only emitted once real profiles exist (see SOCIAL_PROFILES in lib/seo.ts).
  ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
};

// Google's site-name input: name + alternateName on the homepage. (The old SearchAction sitelinks
// search box is no longer shown by Google, so it is not emitted.)
const siteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: SITE_URL,
  publisher: { "@id": ORG_ID },
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-FFG2NDSVDF";
// When true, analytics storage defaults to "denied" until the visitor accepts (see ConsentBanner).
const CONSENT_REQUIRED = process.env.NEXT_PUBLIC_CONSENT_REQUIRED === "true";

const CONSENT_DEFAULT = `
  var __c = null; try { __c = localStorage.getItem('po_consent'); } catch (e) {}
  gtag('consent', 'default', {
    analytics_storage: __c === 'granted' ? 'granted' : 'denied',
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    wait_for_update: 500
  });`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const products = storeProducts();
  const modelHandles = MODEL_ORDER.filter((h) => products.some((p) => p.handle === h && p.lift));
  return (
    <html lang="en" className={dmSans.variable}>
      <body id="top">
        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = window.gtag || gtag;
                ${CONSENT_REQUIRED ? CONSENT_DEFAULT : ""}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        ) : null}
        <JsonLd data={[orgLd, siteLd]} />

        <CartProvider>
          <StoreProvider products={products} modelHandles={modelHandles}>
            <Header />
            <main id="main">{children}</main>
            <Footer />
            <Overlays />
            {CONSENT_REQUIRED ? <ConsentBanner /> : null}
          </StoreProvider>
        </CartProvider>
        {/* First-party, cookieless page-view analytics (enable under Vercel > Analytics). */}
        <Analytics />
      </body>
    </html>
  );
}
