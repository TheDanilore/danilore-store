"use client";

import { lazy, Suspense } from "react";
import { useCart } from "@/context/cart-context";

const CartDrawer = lazy(() =>
  import("@/components/CartDrawer").then((mod) => ({
    default: mod.CartDrawer,
  }))
);

/**
 * Defers CartDrawer bundle download until the user opens the bag,
 * while keeping AnimatePresence exit animations intact after first mount.
 */
export function LazyCartDrawer() {
  const { hasOpenedDrawer, isDrawerOpen } = useCart();

  if (!hasOpenedDrawer && !isDrawerOpen) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <CartDrawer />
    </Suspense>
  );
}
