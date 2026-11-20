"use client";

import { useCallback, useSyncExternalStore } from "react";

export function useMediaQuery(query: string, serverFallback = false): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined") return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onStoreChange);
      return () => mql.removeEventListener("change", onStoreChange);
    },
    [query]
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === "undefined") return serverFallback;
    return window.matchMedia(query).matches;
  }, [query, serverFallback]);

  return useSyncExternalStore(subscribe, getSnapshot, () => serverFallback);
}

export type ViewportTier = "mobile" | "tablet" | "desktop";

export function useViewportTier(): ViewportTier {
  const isTabletUp = useMediaQuery("(min-width: 768px)", false);
  const isDesktopUp = useMediaQuery("(min-width: 1024px)", false);

  if (isDesktopUp) return "desktop";
  if (isTabletUp) return "tablet";
  return "mobile";
}
