"use client";

import { useEffect, type RefObject } from "react";

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])";

/** Keeps the keyboard inside an open menu or dialog, and returns to where it was afterwards. */
export function useModalFocus(ref: RefObject<HTMLElement | null>, open: boolean) {
  useEffect(() => {
    const box = ref.current;
    if (!open || !box) return;

    const before = document.activeElement as HTMLElement | null;
    box.focus({ preventScroll: true });

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      const items = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.tabIndex >= 0 && el.getClientRects().length > 0 // skips hidden ones
      );
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      const inside = box.contains(current);

      if (e.shiftKey && (current === first || current === box || !inside)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && (current === last || !inside)) {
        e.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("keydown", handleTab);
      before?.focus({ preventScroll: true });
    };
  }, [ref, open]);
}
