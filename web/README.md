# PopupOutlet — Store (Next.js + Supabase + Stripe)

A production-style storefront for the PopupOutlet product catalog.
Includes product pages with variant image
swapping, spec tables, "frequently bought together" bundles, a persistent cart,
Supabase-backed reviews, and full Stripe Checkout.

## Stack
- **Next.js 14** (App Router, TypeScript, SSG for catalog pages)
- **Supabase** (Postgres) for `reviews`, `orders`, `order_items`
- **Stripe Checkout** (test mode) with re-priced-on-server line items + webhook

## Project layout
```
web/
  src/data/catalog.json     # real products (handles, variants, images, SEO, features)
  src/data/specs.json       # per-product spec sheet (amperage, USB-C, hole size…)
  src/lib/catalog.ts        # catalog access + categorisation + server price lookup
  src/lib/supabase.ts       # public (anon) + admin (service role) clients
  src/lib/stripe.ts         # stripe client
  src/components/*           # Header, Footer, Cart, ProductCard, ProductView, Reviews
  src/app/*                  # home, collections/[slug], products/[handle], checkout, api
  supabase/schema.sql        # tables + RLS
  src/lib/variants.ts        # variant option/label/price helpers (shared by feed + product page)
  src/app/api/reviews/       # customer review submissions (moderated / verified-buyer)
public/images/*             # downloaded product media
```

## 1. Install
```bash
cd web
npm install
```

## 2. Environment
Edit `web/.env.local` (already scaffolded):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_SITE_URL` (http://localhost:3000 for local)

> 💳 **Test vs. live Stripe keys:** `sk_test_…` / `pk_test_…` keys run Stripe in test mode —
> Apple Pay shows "(won't be charged)" and **no real money moves**. For production (Vercel)
> use `sk_live_…`, `pk_live_…` and the signing secret from a **live-mode** webhook endpoint
> (`https://www.popupoutlet.com/api/webhook`, event `checkout.session.completed`). Keep test
> keys only in your local `.env.local`. `NEXT_PUBLIC_*` variables must be saved as **Config**
> (not Secret) in Vercel, and you must redeploy after changing env vars.
> In production the webhook rejects requests when `STRIPE_WEBHOOK_SECRET` is missing.

> ⚠️ **Security:** the keys currently in `.env.local` were shared in chat and should be
> considered compromised. Rotate them (Supabase → Project Settings → API → *Reset*, and
> Stripe → Developers → API keys → *Roll*) before using anything beyond local testing.
> `.env.local` is already in `.gitignore`.

## 3. Database
In the Supabase dashboard → **SQL Editor**, paste and run `web/supabase/schema.sql`.
This creates `reviews`, `orders`, `order_items` with row-level security (reviews are
publicly readable; orders are service-role only).

## 4. Reviews (real customers only)
There is no seeded/fake review data: star ratings appear **only** from real reviews.
Customers submit them with the "Write a review" form on each product page (`POST /api/reviews`):

- **Verified buyer** — the email matches a *paid* order containing that product → saved as
  `verified = true`, `status = 'published'` and shown immediately.
- **Everyone else** — saved as `status = 'pending'`. Approve it in Supabase → Table Editor →
  `reviews` → set `status` to `published` (shows within ~10 min, or instantly for verified ones).
- One review per email per product; the email is private and never exposed publicly.

If your `reviews` table already existed, re-run `web/supabase/schema.sql` — it upgrades the table
in place (existing rows become `pending` until you publish them). If you ever loaded AI-generated
reviews, delete them with the commented SQL at the bottom of that file.

## 5. Run
```bash
npm run dev      # http://localhost:3000
```

## 6. Test Stripe Checkout locally
In a second terminal:
```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhook
```
Copy the `whsec_…` it prints into `STRIPE_WEBHOOK_SECRET`, restart `npm run dev`,
add items to the cart, click **Checkout**, and pay with test card `4242 4242 4242 4242`
(any future expiry / any CVC). The order flips from `pending` → `paid` in Supabase via
the webhook.

## How pricing stays safe
The client cart only sends `{ sku, handle, qty }`. `/api/checkout` re-looks up every
price from `catalog.json` server-side (`priceLookup`) so a tampered client can never
change the amount charged.

## Deploy (Vercel)
1. Push the `web/` folder to a Git repo and import into Vercel.
2. Add all env vars from `.env.local` (with **rotated** keys) in Vercel → Settings → Environment Variables.
3. Set `NEXT_PUBLIC_SITE_URL` to the production domain.
4. In Stripe → Webhooks, add an endpoint `https://<domain>/api/webhook` for
   `checkout.session.completed`, and set its signing secret as `STRIPE_WEBHOOK_SECRET`.
```

## SEO plumbing

**Sitemaps** - `/sitemap.xml` is a sitemap *index*; one child sitemap per template:
`/sitemap-pages.xml`, `/sitemap-collections.xml`, `/sitemap-products.xml`. All are built from
`src/lib/sitemaps.ts`. Submit each child in Search Console so *Indexing > Pages* can be filtered per
template. `<lastmod>` values are hand-edited constants in `sitemaps.ts` - bump one only when that
page's content really changes (never `new Date()`). `priority`/`changefreq` are not emitted.
Adding a page: add its path to `PAGE_UPDATED` (static pages) - products and collections are automatic.

**IndexNow** - key lives in `src/lib/seo.ts` (`INDEXNOW_KEY`) and as `public/<key>.txt`. After a
production deploy run, from `web/`:
```bash
npm run indexnow                               # every sitemap URL
npm run indexnow -- /products/gfci-adapter     # only specific paths
npm run indexnow -- --dry-run                  # preview
```
It reaches Bing, Yandex, Seznam, Naver, Yep etc. - **not Google** (use Search Console for that).

**Structured data** - `layout.tsx` emits Organization + WebSite (name + alternateName). Add real
profile URLs (LinkedIn, YouTube, X, GitHub...) to `SOCIAL_PROFILES` in `src/lib/seo.ts` once they
exist and they appear as `sameAs` automatically.

**Icons / share image** - static files in `src/app/`: `icon.svg`, `icon.png` (192px), `apple-icon.png`
(180px, also the Organization logo) and `opengraph-image.png` (default 1200x630 link preview). Next.js
wires them into `<head>` automatically. Regenerate the PNGs on Windows with
`powershell -File web/scripts/make-brand-images.ps1`.

**Analytics** - GA4 plus `@vercel/analytics` (cookieless). Enable the latter once in Vercel >
Analytics. Smoke test a build with `python seo/check.py http://localhost:3000`.

## Get products on Google Shopping (free listings)

The app auto-generates a Google Merchant product feed from `catalog.json` at:

```
https://www.popupoutlet.com/feed.xml
```

It emits **one entry per variant** (color / power / mount type), grouped with `item_group_id`.
Each entry links to its own variant page (`/products/<handle>?variant=<SKU>`), so the price,
color and stock status Google crawls match the feed exactly. Fields: unique `title`,
`description`, `link`, `image_link` (+ additional), `price` / `sale_price`, `availability`
(`backorder` + `availability_date` for made-to-order variants), `brand`, `mpn` (= SKU),
`condition`, `google_product_category` (1869 outlets, 6806 hole saw), `color`, and free-US
`shipping`.

- **Sale prices are only sent when the catalog has a real `compare_at_price`** (currently just
  `V15PW-US`). Never calculate a "was" price — Google treats fake discounts as misrepresentation.
- **Identifiers:** PopupOutlet-brand products send `identifier_exists=false`. Hubbell and
  Point Pod are real manufacturers with barcodes, so they send brand + MPN; to remove the
  "missing GTIN" warning, add a `"gtin": "<UPC/EAN>"` to each of their variants in
  `src/data/catalog.json` and it will be emitted as `g:gtin` automatically.

### One-time setup (done outside the code)
1. **Domain:** point `www.popupoutlet.com` (primary; the apex redirects to it) at Vercel (Settings → Domains) and set
   `NEXT_PUBLIC_SITE_URL=https://www.popupoutlet.com` so all feed URLs are absolute.
2. **Google Search Console:** add + verify the domain (also speeds up SEO indexing).
3. **Google Merchant Center:** create an account, then verify/claim the same domain.
4. **Add the feed:** Merchant Center → *Products → Feeds → Add* → *Scheduled fetch*,
   URL = `https://www.popupoutlet.com/feed.xml`, fetch daily.
5. **Account-level policies:** set **Shipping** (free US shipping) and **Return policy**
   (30-day) to match the `/shipping` and `/returns` pages. Merchant Center requires
   visible Shipping, Returns, Contact and Privacy pages — these live at `/shipping`,
   `/returns`, `/contact`, `/privacy` and are linked in the footer.
6. **Submit & wait:** item review takes a few hours to ~3 days. Once approved, products
   appear in the free Google Shopping tab. (Shopping *ads* are optional and require a
   linked Google Ads campaign.)

> Merchant Center business info must match the site: **PopupOutlet, 300 NE 59th Ter, Miami, FL
> 33137, 1 (800) 495-7375, support@popupoutlet.com** (see `src/lib/seo.ts`).
>
> Also make sure production uses **live** Stripe keys and `SUPABASE_SERVICE_ROLE_KEY` is set in
> Vercel (reviews and order verification need it), then redeploy.
>
> Missing GTINs: Hubbell/Point Pod items may show a non-blocking "limited performance without
> GTIN" notice until you add their barcodes (see above); items still list.


