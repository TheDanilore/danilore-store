"use client";

import { Check, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { VariantSelector } from "@/components/ui/VariantSelector";
import { formatPEN, formatVariantDisplayLabel } from "@/lib/format";
import type {
  HeroLookPin,
  ProductVariantRow,
  ProductWithDetails,
} from "@/types/database";

interface LookbookPieceRowProps {
  pin: HeroLookPin;
  product: ProductWithDetails;
  chosenVariant?: ProductVariantRow;
  inBagQty: number;
  isHighlighted: boolean;
  isAdded: boolean;
  rowRef?: (el: HTMLLIElement | null) => void;
  onHighlight: () => void;
  onHoverChange: (hovered: boolean) => void;
  onSelectVariant: (variant: ProductVariantRow) => void;
  onQuickAdd: () => void;
  onUpdateQty: (delta: number) => void;
}

/**
 * Cohesive editorial row inside Lookbook's "En este look" drawer/sheet:
 * reuses VariantSelector (with duplicate-label disambiguation + 48px mobile targets)
 * and inline QuantityStepper once the item is in the bag.
 */
export function LookbookPieceRow({
  pin,
  product,
  chosenVariant,
  inBagQty,
  isHighlighted,
  isAdded,
  rowRef,
  onHighlight,
  onHoverChange,
  onSelectVariant,
  onQuickAdd,
  onUpdateQty,
}: LookbookPieceRowProps) {
  const isOutOfStock = !chosenVariant || chosenVariant.stock <= 0;
  const atStockLimit =
    chosenVariant !== undefined && inBagQty >= chosenVariant.stock;
  const allSoldOut = product.variants.every((v) => v.stock <= 0);
  const variantLabel = chosenVariant
    ? formatVariantDisplayLabel(chosenVariant, product.variants)
    : "Única";

  const productHref = chosenVariant
    ? `/producto/${product.slug}?variante=${encodeURIComponent(chosenVariant.id)}`
    : `/producto/${product.slug}`;

  return (
    <li
      ref={rowRef}
      onClick={onHighlight}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      className={`grid cursor-pointer grid-cols-[76px_1fr] items-start gap-3.5 py-4.5 transition-colors ${
        isHighlighted
          ? "-mx-3 rounded-xl bg-gradient-to-r from-[var(--surface-card)] to-transparent px-3"
          : ""
      }`}
    >
      <Link
        href={productHref}
        onClick={(e) => e.stopPropagation()}
        className="relative h-[92px] w-[76px] shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)]"
      >
        <Image
          src={product.image_url}
          alt={product.image_alt}
          fill
          loading="lazy"
          decoding="async"
          sizes="76px"
          quality={85}
          className="object-cover object-center"
        />
        <span className="absolute top-1 right-1.5 rounded bg-[var(--surface-page)]/85 px-1 font-mono text-xs font-semibold text-[var(--text-primary)] tabular-nums">
          {pin.number}
        </span>
      </Link>

      <div className="flex min-w-0 flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-xs tracking-[0.04em] text-[var(--text-secondary)] uppercase">
              {pin.number} · {product.category.name}
            </p>
            <Link
              href={productHref}
              onClick={(e) => e.stopPropagation()}
              className="mt-0.5 block truncate font-display text-base font-semibold tracking-tight text-[var(--text-primary)] hover:underline"
            >
              {product.name}
            </Link>
          </div>
          <span className="shrink-0 font-mono text-sm font-semibold whitespace-nowrap text-[var(--text-primary)] tabular-nums">
            {formatPEN(product.price_cents)}
          </span>
        </div>

        {/* Shared Accessible Variant Selector (>= 48px on mobile) */}
        {product.variants.length > 0 ? (
          <div onClick={(e) => e.stopPropagation()}>
            <VariantSelector
              variants={product.variants}
              selectedVariant={chosenVariant ?? null}
              onSelect={onSelectVariant}
              maxVisible={4}
              productName={product.name}
            />
          </div>
        ) : null}

        {/* Inline Bag Action: QuantityStepper if added, Quick-Add, or WhatsApp restock */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex flex-wrap items-center justify-between gap-2"
        >
          {allSoldOut ? (
            <a
              href={`https://wa.me/51936081881?text=${encodeURIComponent(
                `Hola Danilore Store, deseo que me avisen cuando vuelva "${product.name}".`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--color-cta-primary)]"
            >
              Avísame por WhatsApp
            </a>
          ) : inBagQty > 0 && chosenVariant ? (
            <>
              <span className="font-mono text-xs font-semibold text-[var(--text-accent-accessible)] tabular-nums">
                En bolsa · {variantLabel}
                {atStockLimit ? " (máx.)" : ""}
              </span>
              <QuantityStepper
                tone="light"
                quantity={inBagQty}
                maxStock={chosenVariant.stock}
                itemName={product.name}
                onDecrement={() => onUpdateQty(-1)}
                onIncrement={() => onUpdateQty(1)}
              />
            </>
          ) : (
            <>
              <span className="text-xs text-[var(--text-secondary)]">
                {isOutOfStock
                  ? "Variante agotada"
                  : chosenVariant && chosenVariant.stock <= 3
                    ? `Últimas ${chosenVariant.stock} uds.`
                    : `${chosenVariant?.stock ?? 0} disp.`}
              </span>
              <button
                type="button"
                onClick={onQuickAdd}
                disabled={isOutOfStock || atStockLimit}
                aria-label={`Agregar ${product.name} (${variantLabel}) a la bolsa`}
                className={`inline-flex min-h-12 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors lg:min-h-9 lg:px-3.5 ${
                  isAdded
                    ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                    : isOutOfStock || atStockLimit
                      ? "cursor-not-allowed border-[var(--border-subtle)] text-[var(--text-secondary)]/55"
                      : "border-[var(--text-primary)] text-[var(--text-primary)] hover:bg-[var(--color-cta-dark)] hover:text-[var(--color-cta-dark-ink)]"
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Listo</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Agregar · {variantLabel}</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
