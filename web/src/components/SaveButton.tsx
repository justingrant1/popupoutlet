"use client";

import { useCart } from "./CartProvider";
import Icon from "./Icon";

export default function SaveButton({ handle, name, className = "icon save" }: { handle: string; name: string; className?: string }) {
  const { saved, toggleSaved } = useCart();
  const on = saved.includes(handle);
  return (
    <button
      type="button"
      className={className}
      aria-label={`Save ${name}`}
      aria-pressed={on}
      onClick={() => toggleSaved(handle)}
    >
      <Icon name="heart" size={20} />
    </button>
  );
}
