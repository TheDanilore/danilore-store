"use client";

import { formatVariantDisplayLabel } from "@/lib/format";
import type { ProductVariantRow } from "@/types/database";

interface VariantSelectorProps {
  variants: ProductVariantRow[];
  selectedVariant: ProductVariantRow | null;
  onSelect: (variant: ProductVariantRow) => void;
  tone?: "light" | "dark";
  singleRow?: boolean;
  maxVisible?: number;
  onOverflowClick?: () => void;
  productName?: string;
}

/**
 * Accessible variant selector enforcing >= 48px touch targets on mobile
 * and clear sold-out cues with optional overflow trigger.
 */
export function VariantSelector({
  variants,
  selectedVariant,
  onSelect,
  tone = "light",
  singleRow = false,
  maxVisible,
  onOverflowClick,
  productName,
}: VariantSelectorProps) {
  const visibleVariants =
    typeof maxVisible === "number" ? variants.slice(0, maxVisible) : variants;
  const extraCount =
    typeof maxVisible === "number"
      ? Math.max(0, variants.length - maxVisible)
      : 0;

  return (
    <div
      className={
        singleRow
          ? "flex flex-nowrap items-center gap-1.5"
          : "flex flex-wrap items-center gap-2"
      }
    >
      {visibleVariants.map((variant) => {
        const isSelected = variant.id === selectedVariant?.id;
        const soldOut = variant.stock <= 0;
        const displayLabel = formatVariantDisplayLabel(variant, variants);

        const baseStyle =
          tone === "dark"
            ? soldOut
              ? "border-white/15 bg-white/5 text-[var(--text-muted-on-dark)] line-through"
              : isSelected
                ? "border-[var(--text-on-dark)] bg-[var(--text-on-dark)] text-[var(--surface-obsidian)]"
                : "border-white/20 bg-white/5 text-[var(--text-on-dark)] hover:border-white/45"
            : soldOut
              ? "border-[var(--border-subtle)] bg-[var(--surface-card)]/60 text-[var(--text-secondary)] line-through"
              : isSelected
                ? "border-2 border-[var(--text-primary)] bg-[var(--surface-elevated)] font-semibold text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]";

        return (
          <button
            key={variant.id}
            type="button"
            onClick={() => onSelect(variant)}
            aria-pressed={isSelected}
            aria-label={`Seleccionar variante ${displayLabel} (${variant.color_name})${
              soldOut ? " — Agotado" : ""
            }`}
            className={`relative inline-flex min-h-12 min-w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 lg:min-h-10 lg:px-3 ${baseStyle}`}
          >
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 shrink-0 rounded-full border ${
                isSelected
                  ? tone === "dark"
                    ? "border-black/35 ring-1 ring-black/15"
                    : "border-[var(--border-strong)]"
                  : tone === "dark"
                    ? "border-white/55"
                    : "border-black/25"
              }`}
              style={{ backgroundColor: variant.color_hex }}
            />
            <span>{displayLabel}</span>
          </button>
        );
      })}

      {extraCount > 0 && onOverflowClick ? (
        <button
          type="button"
          onClick={onOverflowClick}
          aria-label={`Ver ${extraCount} variantes adicionales${
            productName ? ` de ${productName}` : ""
          }`}
          className={`inline-flex min-h-12 min-w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl px-3 text-xs font-semibold underline lg:min-h-10 ${
            tone === "dark"
              ? "text-[var(--text-muted-on-dark)] hover:text-[var(--text-on-dark)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          +{extraCount}
        </button>
      ) : null}
    </div>
  );
}
