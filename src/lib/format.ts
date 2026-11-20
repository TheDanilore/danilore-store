import type { ProductVariantRow } from "@/types/database";

/**
 * Formats integer price in Peruvian Soles (centimos -> "S/ 420.00").
 */
export function formatPEN(cents: number): string {
  const amount = cents / 100;
  return `S/ ${amount.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Disambiguates variant labels (e.g. two colorways both titled "Única")
 * so chips, CTAs, and select menus always show distinct human-readable options.
 */
export function formatVariantDisplayLabel(
  variant: Pick<ProductVariantRow, "label" | "color_name">,
  allVariants: Pick<ProductVariantRow, "label" | "color_name">[]
): string {
  const duplicateCount = allVariants.filter(
    (item) => item.label === variant.label
  ).length;
  if (duplicateCount <= 1) return variant.label;
  return variant.label.toLowerCase() === "única"
    ? variant.color_name
    : `${variant.label} · ${variant.color_name}`;
}
