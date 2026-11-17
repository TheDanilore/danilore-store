"use client";

import { useEffect, useState } from "react";

export interface PointerCapabilities {
  /** True only when primary input supports hover and fine pointer (mouse/trackpad). */
  canHoverFine: boolean;
  /** True when user or OS prefers reduced motion. */
  prefersReducedMotion: boolean;
}

export function usePointerCapabilities(): PointerCapabilities {
  const [caps, setCaps] = useState<PointerCapabilities>({
    canHoverFine: false,
    prefersReducedMotion: false,
  });

  useEffect(() => {
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setCaps({
        canHoverFine: hoverQuery.matches,
        prefersReducedMotion: motionQuery.matches,
      });
    };

    sync();
    hoverQuery.addEventListener("change", sync);
    motionQuery.addEventListener("change", sync);
    return () => {
      hoverQuery.removeEventListener("change", sync);
      motionQuery.removeEventListener("change", sync);
    };
  }, []);

  return caps;
}
