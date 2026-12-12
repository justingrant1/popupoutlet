import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Public (anon) client — safe for read queries with RLS.
export function supabasePublic() {
  return createClient(url, anon, { auth: { persistSession: false } });
}

// Admin client — server-only. Never import into client components.
export function supabaseAdmin() {
  if (!service) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createClient(url, service, { auth: { persistSession: false } });
}

export type Review = {
  id?: string;
  product_handle: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  status?: "pending" | "published";
  created_at?: string;
};

export type RatingSummary = { rating: number; count: number };

/** Revalidation tag shared by every cached review read (see /api/reviews). */
export const REVIEWS_TAG = "reviews";

/**
 * Anon client whose fetches go through the Next.js data cache (10 min, tag "reviews"),
 * so product/collection pages don't hit Supabase on every request.
 */
function supabaseReviewsReader() {
  const cachedFetch = (input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, {
      ...init,
      next: { revalidate: 600, tags: [REVIEWS_TAG] },
    } as RequestInit);
  return createClient(url, anon, {
    auth: { persistSession: false },
    global: { fetch: cachedFetch as typeof fetch },
  });
}

/** Columns the anon role may read (the private `email` column is deliberately excluded). */
const PUBLIC_REVIEW_COLUMNS =
  "id,product_handle,author,rating,title,body,verified,created_at,status";

/**
 * Average rating + count per product, from PUBLISHED reviews only.
 * Products without reviews are absent from the map. Never throws.
 */
export async function ratingSummaries(): Promise<Record<string, RatingSummary>> {
  try {
    const sb = supabaseReviewsReader();
    const sums: Record<string, { total: number; count: number }> = {};
    const PAGE = 1000; // Supabase default max rows per request
    for (let page = 0; page < 20; page++) {
      const { data, error } = await sb
        .from("reviews")
        .select("product_handle,rating")
        .eq("status", "published")
        .order("created_at", { ascending: true })
        .range(page * PAGE, page * PAGE + PAGE - 1);
      if (error || !data) break;
      for (const r of data as { product_handle: string; rating: number }[]) {
        const s = (sums[r.product_handle] ||= { total: 0, count: 0 });
        s.total += r.rating;
        s.count += 1;
      }
      if (data.length < PAGE) break;
    }
    const out: Record<string, RatingSummary> = {};
    for (const [handle, s] of Object.entries(sums)) {
      if (s.count > 0) out[handle] = { rating: Math.round((s.total / s.count) * 10) / 10, count: s.count };
    }
    return out;
  } catch {
    return {};
  }
}

/** Published reviews for one product, newest first. Never throws. */
export async function publishedReviews(handle: string): Promise<Review[]> {
  try {
    const sb = supabaseReviewsReader();
    const { data, error } = await sb
      .from("reviews")
      .select(PUBLIC_REVIEW_COLUMNS)
      .eq("product_handle", handle)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return [];
    return (data as Review[]) || [];
  } catch {
    return [];
  }
}

