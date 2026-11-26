"use client";

import { ShoppingBag } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { formatPEN } from "@/lib/format";

/**
 * Fixed mobile thumb-zone bar providing one-tap bag access and live Shalom shipping status.
 * Automatically hidden on desktop (md+), when the cart drawer is open, or on /producto/[slug]
 * (which already renders its own contextual sticky purchase bar).
 */
export function StickyOrderBar() {
  const pathname = usePathname();
  const { totalCount, productsTotalCents, shipping, openDrawer, isDrawerOpen } =
    useCart();

  if (totalCount === 0 || isDrawerOpen || pathname.startsWith("/producto/")) {
    return null;
  }

  return (
    <aside
      aria-label="Resumen rápido de tu bolsa"
      data-surface="obsidian"
      className="safe-bottom-pad fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian)] px-4 pt-2.5 text-[var(--text-on-dark)] shadow-[var(--shadow-sticky-bar)] md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold tabular-nums">
            {totalCount} {totalCount === 1 ? "producto" : "productos"} ·{" "}
            {formatPEN(productsTotalCents)}
          </p>
          <p className="truncate text-xs text-[var(--text-secondary-on-dark)] tabular-nums">
            {shipping.fitsInXXS
              ? "Califica para envío Shalom S/ 8.00"
              : shipping.shippingCents !== null
                ? `Envío Shalom ${shipping.tierLabel}: ${formatPEN(shipping.shippingCents)}`
                : "Envío por cotizar en WhatsApp"}
          </p>
        </div>

        <button
          type="button"
          onClick={openDrawer}
          className="inline-flex min-h-12 min-w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 text-xs font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)]"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Ver bolsa</span>
        </button>
      </div>
    </aside>
  );
}
