/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "smetwfuynkrmdlphqxkm.supabase.co" },
    ],
  },
  // Keep every non-production deployment (Vercel previews, staging) private to search engines.
  // Production (VERCEL_ENV=production) and local builds are unaffected. No redirects are defined.
  async headers() {
    const nonProd = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
    return nonProd
      ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] }]
      : [];
  },
};

export default nextConfig;
