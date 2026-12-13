import type { Metadata } from "next";
import Link from "next/link";
import { NOINDEX } from "@/lib/seo";

// Next.js also emits `noindex` for 404 responses; declaring it here keeps it the only robots tag
// instead of sitting next to the layout's `index, follow`.
export const metadata: Metadata = {
  title: "Page not found",
  ...NOINDEX,
};

export default function NotFound() {
  return (
    <div className="wrap page-wrap">
      <h1>Page not found</h1>
      <p className="lead">
        That page doesn&apos;t exist or has moved. Try <Link href="/collections/all">all products</Link>, the{" "}
        <Link href="/buying-guide">buying guide</Link> or <Link href="/contact">contact us</Link>.
      </p>
    </div>
  );
}
