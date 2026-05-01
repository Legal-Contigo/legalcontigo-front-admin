"use client";

import { useCallback } from "react";

/**
 * Returns a click handler that smoothly scrolls to the element
 * matching the given hash (e.g. "#formulario").
 *
 * This works around the Next.js App Router issue where clicking
 * a hash link a second time does nothing because the URL already
 * contains that hash fragment.
 */
export function useScrollTo() {
  return useCallback((e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    const id = hash.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      // Update URL without triggering navigation
      window.history.pushState(null, "", hash);
    }
  }, []);
}
