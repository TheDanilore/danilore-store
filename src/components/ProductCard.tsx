"use client";

import { Check, Images, MessageCircle, Plus, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PriceTag } from "@/components/ui/PriceTag";
import { useCart } from "@/context/cart-context";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN, formatVariantDisplayLabel } from "@/lib/format";
import type { ProductVariantRow, ProductWithDetails } from "@/types/database";

interface ProductCardProps {
  product: ProductWithDetails;
  index: number;
  disableLayoutAnimation?: boolean;
  onInspect?: (
    product: ProductWithDetails,
    selectedVariant: ProductVariantRow | null,
    fromCard: boolean
  ) => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function ProductCard({
  product,
  index,
  disableLayoutAnimation = false,
  onInspect,
}: ProductCardProps) {
  const { items, addItem, updateQuantity, openDrawer } = useCart();
  const { canHoverFine, prefersReducedMotion } = usePointerCapabilities();

  const defaultVariant =
    product.variants.find((v) => v.is_default && v.stock > 0) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0] ??
    null;

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariantRow | null>(defaultVariant);
  const [showAlternateImage, setShowAlternateImage] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [lastAddedVariantId, setLastAddedVariantId] = useState<string | null>(
    null
  );
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const allVariantsSoldOut =
    product.variants.length === 0 ||
    product.variants.every((v) => v.stock <= 0);
  const fallbackAvailableVariant =
    product.variants.find(
      (v) => v.id !== selectedVariant?.id && v.stock > 0
    ) ?? null;

  const isOutOfStock = !selectedVariant || selectedVariant.stock <= 0;
  const isLowStock =
    !isOutOfStock && selectedVariant !== null && selectedVariant.stock <= 3;

  const inBagTotalQty = items
    .filter((i) => i.product.id === product.id)
    .reduce((sum, i) => sum + i.quantity, 0);
  const inBagSelectedQty = selectedVariant
    ? (items.find((i) => i.variant.id === selectedVariant.id)?.quantity ?? 0)
    : 0;
  const isAtStockLimit =
    !isOutOfStock &&
    selectedVariant !== null &&
    inBagSelectedQty >= selectedVariant.stock;

  const hasDiscount =
    typeof product.compare_at_cents === "number" &&
    product.compare_at_cents > product.price_cents;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.compare_at_cents! - product.price_cents) /
          product.compare_at_cents!) *
          100
      )
    : 0;

  const variantImage = selectedVariant
    ? product.gallery.find((img) => img.variant_id === selectedVariant.id)
    : undefined;
  const primaryImage = variantImage ?? product.gallery[0];
  const primarySrc = primaryImage?.image_url ?? product.image_url;
  const primaryAlt = primaryImage?.image_alt ?? product.image_alt;
  const hoverImage = product.gallery.find(
    (img) => img.image_url !== primarySrc
  );
  const displayedSrc =
    showAlternateImage && hoverImage ? hoverImage.image_url : primarySrc;

  const handleQuickAdd = () => {
    if (!selectedVariant || isOutOfStock || isAtStockLimit) return;
    const result = addItem(product, selectedVariant);
    if (!result.added) return;
    setLastAddedVariantId(selectedVariant.id);
    setAddedFeedback(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAddedFeedback(false), 3200);
  };

  const handleUndoLastAdd = () => {
    if (!lastAddedVariantId) return;
    updateQuantity(lastAddedVariantId, -1);
    setAddedFeedback(false);
    setLastAddedVariantId(null);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
  };

  const activeVariantLabel = selectedVariant
    ? formatVariantDisplayLabel(selectedVariant, product.variants)
    : "";

  const hasMultipleVariants = product.variants.length > 1;
  const hasDistinctColors =
    hasMultipleVariants &&
    new Set(product.variants.map((v) => v.color_hex.toLowerCase())).size > 1;
  const visibleSwatches = product.variants.slice(0, 4);
  const extraSwatchCount = Math.max(0, product.variants.length - 4);

  const detailHref = selectedVariant
    ? `/producto/${product.slug}?variante=${encodeURIComponent(selectedVariant.id)}`
    : `/producto/${product.slug}`;

  const whatsappInquiryHref = `https://wa.me/51936081881?text=${encodeURIComponent(
    `Hola Danilore Store, quiero consultar por "${product.name}"${activeVariantLabel ? ` (${activeVariantLabel})` : ""} - ${formatPEN(product.price_cents)}.`
  )}`;

  const whatsappStockHref = `https://wa.me/51936081881?text=${encodeURIComponent(
    `Hola Danilore Store, deseo consultar disponibilidad o pedido por cantidad de "${product.name}"${activeVariantLabel ? ` (${activeVariantLabel})` : ""}.`
  )}`;

  return (
    <motion.article
      layout={
        prefersReducedMotion || disableLayoutAnimation ? false : "position"
      }
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.26,
        delay: Math.min(index * 0.03, 0.15),
        ease: EASE_OUT_EXPO,
      }}
      className="group flex h-full flex-col rounded-[calc(var(--radius-card)+0.25rem)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3 shadow-[var(--shadow-card)] transition-shadow hover:shadow-md"
    >
      {/* Product Photo Frame linking directly to PDP + Touch Photo Toggle */}
      <div>
        <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-tint)]">
          <Link href={detailHref} className="relative block h-full w-full">
            <Image
              src={displayedSrc}
              alt={primaryAlt}
              fill
              loading="lazy"
              decoding="async"
              quality={85}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className={`studio-photo-adapt object-cover ${
                allVariantsSoldOut ? "opacity-60" : ""
              } ${
                canHoverFine
                  ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  : ""
              }`}
            />
            {canHoverFine &&
            hoverImage &&
            !allVariantsSoldOut &&
            !showAlternateImage ? (
              <Image
                src={hoverImage.image_url}
                alt=""
                aria-hidden="true"
                fill
                loading="lazy"
                decoding="async"
                quality={85}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="studio-photo-adapt pointer-events-none object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
              />
            ) : null}
          </Link>

          {/* Top-left Status & Savings Pills */}
          <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 flex flex-wrap gap-1.5">
            {allVariantsSoldOut ? (
              <span className="rounded-full bg-[var(--badge-oos-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--badge-oos-text)]">
                Agotado
              </span>
            ) : product.badge ? (
              <span className="rounded-full bg-[var(--badge-editorial-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--badge-editorial-text)]">
                {product.badge}
              </span>
            ) : null}

            {hasDiscount && !allVariantsSoldOut ? (
              <span className="rounded-full bg-[var(--badge-discount-bg)] px-2.5 py-1 text-xs font-bold text-[var(--badge-discount-text)] tabular-nums">
                −{discountPercent}%
              </span>
            ) : null}
          </div>

          {/* Top-right In-Bag Pill (>= 44px touch target) */}
          {inBagTotalQty > 0 ? (
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Abrir bolsa: ${inBagTotalQty} ${
                inBagTotalQty === 1 ? "unidad" : "unidades"
              } de ${product.name}`}
              className="absolute top-2.5 right-2.5 z-20 inline-flex min-h-11 cursor-pointer touch-manipulation items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 text-xs font-semibold text-[var(--text-primary)] tabular-nums shadow-sm transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)]"
            >
              En bolsa · {inBagTotalQty}
            </button>
          ) : null}

          {/* Touch-Friendly Bottom-Right Photo Toggle */}
          {hoverImage && !allVariantsSoldOut ? (
            <button
              type="button"
              onClick={() => setShowAlternateImage((prev) => !prev)}
              aria-pressed={showAlternateImage}
              aria-label={
                showAlternateImage
                  ? `Ver vista principal de ${product.name}`
                  : `Ver otra vista de ${product.name}`
              }
              className="studio-light-pill absolute right-2.5 bottom-2.5 z-20 inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] tabular-nums shadow-sm transition-colors hover:border-[var(--color-cta-primary)]"
            >
              <Images className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {showAlternateImage ? "2/2" : `${product.gallery.length} fotos`}
              </span>
            </button>
          ) : null}
        </div>

        {/* Subtle Shelf Plinth inspired by magic-moments */}
        <div className="relative mx-3 mt-2 h-1 overflow-hidden rounded-full bg-[var(--surface-shelf-ledge)]">
          {canHoverFine ? (
            <span
              aria-hidden="true"
              className="absolute inset-0 origin-center scale-x-0 rounded-full bg-[var(--color-cta-primary)] opacity-0 transition-all duration-300 group-hover:scale-x-100 group-hover:opacity-100"
            />
          ) : null}
        </div>
      </div>

      {/* Product Metadata + Variants + Conversion Row */}
      <div className="mt-3 flex flex-1 flex-col px-1 pb-1">
        <div className="flex min-h-[2.75rem] items-start justify-between gap-2.5">
          <h3 className="min-w-0 flex-1 font-display text-base leading-snug font-bold tracking-tight text-[var(--text-primary)]">
            <Link href={detailHref} className="line-clamp-2 hover:underline">
              {product.name}
            </Link>
          </h3>
          <div className="shrink-0">
            <PriceTag
              priceCents={product.price_cents}
              compareAtCents={product.compare_at_cents}
              size="sm"
              align="right"
              showDiscountBadge={false}
            />
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="truncate text-xs text-[var(--text-secondary)]">
            {product.subtitle}
          </p>
          {isLowStock && selectedVariant ? (
            <span className="shrink-0 text-xs font-semibold text-[var(--text-accent-accessible)] tabular-nums">
              {selectedVariant.stock === 1
                ? "Última ud."
                : `Últimas ${selectedVariant.stock} uds.`}
            </span>
          ) : null}
        </div>

        {/* Compact Non-Clipping Variant Picker */}
        {hasMultipleVariants ? (
          hasDistinctColors ? (
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="min-w-0 truncate text-xs font-medium text-[var(--text-secondary)]">
                Opción:{" "}
                <span className="text-[var(--text-primary)]">
                  {activeVariantLabel}
                </span>
              </p>
              <div
                role="group"
                aria-label={`Elegir variante de ${product.name}`}
                className="-mr-2 flex shrink-0 items-center"
              >
                {visibleSwatches.map((variant) => {
                  const isSelected = variant.id === selectedVariant?.id;
                  const soldOut = variant.stock <= 0;
                  const label = formatVariantDisplayLabel(
                    variant,
                    product.variants
                  );
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={soldOut}
                      aria-label={`Variante ${label}${soldOut ? " (agotado)" : ""}`}
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedVariant(variant);
                        setAddedFeedback(false);
                      }}
                      className="touch-target-48 group/swatch -ml-2 inline-flex cursor-pointer touch-manipulation items-center justify-center rounded-full first:ml-0 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <span
                        className={`h-4 w-4 rounded-full border border-[var(--border-strong)] transition-transform ${
                          isSelected
                            ? "scale-110 ring-2 ring-[var(--color-cta-primary)] ring-offset-2 ring-offset-[var(--surface-elevated)]"
                            : "group-hover/swatch:scale-110"
                        }`}
                        style={{ backgroundColor: variant.color_hex }}
                      />
                    </button>
                  );
                })}
                {extraSwatchCount > 0 ? (
                  onInspect ? (
                    <button
                      type="button"
                      onClick={() => onInspect(product, selectedVariant, true)}
                      aria-label={`Ver ${extraSwatchCount} variantes más de ${product.name}`}
                      className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full text-xs font-semibold text-[var(--text-accent-accessible)] tabular-nums"
                    >
                      +{extraSwatchCount}
                    </button>
                  ) : (
                    <Link
                      href={detailHref}
                      aria-label={`Ver ${extraSwatchCount} variantes más de ${product.name}`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-xs font-semibold text-[var(--text-accent-accessible)] tabular-nums"
                    >
                      +{extraSwatchCount}
                    </Link>
                  )
                ) : null}
              </div>
            </div>
          ) : (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {product.variants.slice(0, 3).map((variant) => {
                const isSelected = variant.id === selectedVariant?.id;
                const soldOut = variant.stock <= 0;
                const label = formatVariantDisplayLabel(
                  variant,
                  product.variants
                );
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={soldOut}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedVariant(variant);
                      setAddedFeedback(false);
                    }}
                    className={`inline-flex min-h-11 cursor-pointer touch-manipulation items-center rounded-full border px-3 text-xs font-medium transition-colors ${
                      soldOut
                        ? "cursor-not-allowed border-[var(--border-subtle)] text-[var(--text-muted)] line-through opacity-55"
                        : isSelected
                          ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                          : "border-[var(--border-subtle)] bg-[var(--surface-page)] text-[var(--text-primary)] hover:border-[var(--color-cta-primary)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )
        ) : null}

        <div className="mt-auto flex flex-col gap-2.5 pt-3">
          {isOutOfStock && fallbackAvailableVariant ? (
            <button
              type="button"
              onClick={() => {
                setSelectedVariant(fallbackAvailableVariant);
                setAddedFeedback(false);
              }}
              className="inline-flex min-h-12 w-full cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] lg:min-h-11"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cambiar a {fallbackAvailableVariant.label} disp.</span>
            </button>
          ) : allVariantsSoldOut ? (
            <div className="flex items-center gap-2">
              <Link
                href={`/catalogo?categoria=${encodeURIComponent(product.category.slug)}`}
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] lg:min-h-11"
              >
                Ver similares
              </Link>
              <a
                href={whatsappStockHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Consultar reposición de ${product.name} por WhatsApp`}
                className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-whatsapp)] text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)] lg:min-h-11 lg:min-w-11"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          ) : isAtStockLimit ? (
            <a
              href={whatsappStockHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--color-whatsapp)] px-4 text-xs font-semibold text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)] lg:min-h-11"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                Máx. {selectedVariant?.stock ?? 0} · Cotizar lote
              </span>
            </a>
          ) : addedFeedback ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full bg-[var(--color-cta-primary)] px-4 text-xs font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)] lg:min-h-11"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver bolsa</span>
              </button>
              <button
                type="button"
                onClick={handleUndoLastAdd}
                className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-strong)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-tint)] lg:min-h-11"
              >
                Deshacer
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                onClick={handleQuickAdd}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                aria-label={`Agregar ${product.name}${
                  hasMultipleVariants && activeVariantLabel
                    ? ` (${activeVariantLabel})`
                    : ""
                } a la bolsa`}
                className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full bg-[var(--color-cta-primary)] px-4 text-xs font-semibold text-[var(--color-cta-primary-ink)] transition-colors duration-200 hover:bg-[var(--color-cta-primary-hover)] lg:min-h-11"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Agregar</span>
              </motion.button>

              <a
                href={whatsappInquiryHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Consultar ${product.name} por WhatsApp`}
                className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-page)] text-[var(--text-whatsapp-accessible)] transition-colors hover:border-[var(--color-whatsapp)] hover:bg-[var(--color-whatsapp)] hover:text-[var(--color-whatsapp-ink)] lg:min-h-11 lg:min-w-11"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {isAtStockLimit
          ? `Alcanzaste el máximo disponible de ${product.name} (${selectedVariant?.stock ?? 0}) en tu bolsa.`
          : addedFeedback
            ? `${product.name}${activeVariantLabel ? ` (${activeVariantLabel})` : ""} agregado a tu bolsa.`
            : ""}
      </span>
    </motion.article>
  );
}
