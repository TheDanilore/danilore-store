"use client";

import { formatPEN } from "@/lib/format";

interface PriceTagProps {
  priceCents: number;
  compareAtCents?: number | null;
  size?: "sm" | "md" | "lg";
  tone?: "light" | "dark";
  align?: "left" | "right";
}

/**
 * Tabular price display with automatic percentage savings badge for CRO clarity.
 */
export function PriceTag({
  priceCents,
  compareAtCents,
  size = "md",
  tone = "light",
  align = "left",
}: PriceTagProps) {
  const hasDiscount = Boolean(compareAtCents && compareAtCents > priceCents);
  const discountPct = hasDiscount
    ? Math.round(((compareAtCents! - priceCents) / compareAtCents!) * 100)
    : 0;

  const primaryClass =
    size === "lg"
      ? "font-display text-3xl font-bold"
      : size === "sm"
        ? "text-sm font-semibold"
        : "text-base font-semibold";

  const inkPrimary =
    tone === "dark" ? "text-[var(--text-on-dark)]" : "text-[var(--text-primary)]";
  const inkMuted =
    tone === "dark"
      ? "text-[var(--text-muted-on-dark)]"
      : "text-[var(--text-secondary)]";

  return (
    <div
      className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums ${
        align === "right" ? "justify-end text-right" : ""
      }`}
    >
      <span className={`${primaryClass} ${inkPrimary}`}>
        {formatPEN(priceCents)}
      </span>
      {hasDiscount ? (
        <>
          <span className={`text-xs line-through ${inkMuted}`}>
            {formatPEN(compareAtCents!)}
          </span>
          <span
            aria-label={`${discountPct}% de descuento`}
            className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tracking-wide ${
              tone === "dark"
                ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                : "bg-[var(--badge-discount-bg)] text-[var(--badge-discount-text)]"
            }`}
          >
            −{discountPct}%
          </span>
        </>
      ) : null}
    </div>
  );
}
