"use client";

import { formatPEN } from "@/lib/format";

interface PriceTagProps {
  priceCents: number;
  compareAtCents?: number | null;
  size?: "sm" | "md" | "lg";
  tone?: "light" | "dark";
  align?: "left" | "right";
  showDiscountBadge?: boolean;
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
  showDiscountBadge = true,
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

  const stackDiscountCompact = hasDiscount && size === "sm" && align === "right";

  return (
    <div
      className={
        stackDiscountCompact
          ? "flex flex-col items-end gap-0.5 text-right tabular-nums"
          : `flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums ${
              align === "right" ? "justify-end text-right" : ""
            }`
      }
    >
      <span className={`whitespace-nowrap ${primaryClass} ${inkPrimary}`}>
        {formatPEN(priceCents)}
      </span>
      {hasDiscount ? (
        <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
          <span className={`text-xs line-through ${inkMuted}`}>
            {formatPEN(compareAtCents!)}
          </span>
          {showDiscountBadge ? (
            <span
              aria-label={`${discountPct}% de descuento`}
              className={`rounded-md px-1.5 py-0.5 text-xs font-semibold tracking-wide ${
                tone === "dark"
                  ? "bg-[var(--text-accent-on-dark)] text-[var(--surface-obsidian)]"
                  : "bg-[var(--badge-discount-bg)] text-[var(--badge-discount-text)]"
              }`}
            >
              −{discountPct}%
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}
