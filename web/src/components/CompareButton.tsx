"use client";

import type { ReactNode } from "react";
import { useStore } from "./StoreProvider";

/** A button that opens the compare dialog (optionally preselecting a model). */
export default function CompareButton({
  children,
  handle,
  className,
}: {
  children: ReactNode;
  handle?: string;
  className?: string;
}) {
  const { openCompare } = useStore();
  return (
    <button type="button" className={className} onClick={() => openCompare(handle)}>
      {children}
    </button>
  );
}
