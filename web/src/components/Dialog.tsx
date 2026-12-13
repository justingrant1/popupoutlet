"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import Icon from "./Icon";

/**
 * Native <dialog> wrapper matching the reference's modal markup
 * (.modal > .bar + .mcontent). Focus trapping, Esc and the backdrop come from the platform.
 */
export default function Dialog({
  open,
  onClose,
  title,
  className = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.scrollTop = 0;
    }
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={id}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="modal">
        <div className="bar">
          <h2 id={id}>{title}</h2>
          <button className="icon" aria-label="Close" onClick={onClose} type="button">
            <Icon name="x" wrap />
          </button>
        </div>
        <div className="mcontent">{open ? children : null}</div>
      </div>
    </dialog>
  );
}
