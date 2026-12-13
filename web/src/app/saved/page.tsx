import type { Metadata } from "next";
import SavedView from "@/components/SavedView";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Saved products", ...NOINDEX };

export default function SavedPage() {
  return <SavedView />;
}
