"use client";

import { Check, Eye, Plus, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PriceTag } from "@/components/ui/PriceTag";
import { VariantSelector } from "@/components/ui/VariantSelector";
import { useCart } from "@/context/cart-context";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatVariantDisplayLabel } from "@/lib/format";
import type { ProductVariantRow, ProductWithDetails } from "@/types/database";

interface ProductCardProps {
  product: ProductWithDetails;
  index: number;
  disableLayoutAnimation?: boolean;
  onInspect: (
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
    ? items.find((i) => i.variant.id === selectedVariant.id)?.quantity ?? 0
    : 0;
  const isAtStockLimit =
    !isOutOfStock &&
    selectedVariant !== null &&
    inBagSelectedQty >= selectedVariant.stock;

  const variantImage = selectedVariant
    ? product.gallery.find((img) => img.variant_id === selectedVariant.id)
    : undefined;
  const primaryImage = variantImage ?? product.gallery[0];
  const primarySrc = primaryImage?.image_url ?? product.image_url;
  const primaryAlt = primaryImage?.image_alt ?? product.image_alt;
  const hoverImage = product.gallery.find(
    (img) => img.image_url !== primarySrc
  );

  const handleQuickAdd = () => {
    if (!selectedVariant || isOutOfStock || isAtStockLimit) return;
    const result = addItem(product, selectedVariant);
    if (!result.added) return;
    setLastAddedVariantId(selectedVariant.id);
    setAddedFeedback(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAddedFeedback(false), 2400);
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
  const showVariantInCta =
    product.variants.length > 1 && Boolean(activeVariantLabel);

  return (
    <motion.article
      layout={
        prefersReducedMotion || disableLayoutAnimation ? false : "position"
      }
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index * 0.035, 0.18),
        ease: EASE_OUT_EXPO,
      }}
      className="group flex h-full flex-col rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3 shadow-[var(--shadow-card)] transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-cta-primary)]/45"
    >
      {/* Image frame + clickable En bolsa sibling (never nested buttons) */}
      <div className="relative">
        <button
          type="button"
          onClick={() => onInspect(product, selectedVariant, true)}
          aria-label={`Vista rápida de ${product.name}`}
          className="block w-full cursor-pointer text-left"
        >
          <motion.div
            layoutId={
              prefersReducedMotion ? undefined : `card-frame-${product.id}`
            }
            transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
            className="relative aspect-square overflow-hidden rounded-[calc(var(--radius-card)-0.25rem)] border border-[var(--border-subtle)] bg-[var(--surface-tint)]"
          >
            <Image
              src={primarySrc}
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
            {canHoverFine && hoverImage && !allVariantsSoldOut ? (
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

            {/* Top-left Status Badge (editorial tags use neutral badge so amber discount badges stay exclusive) */}
            {allVariantsSoldOut ? (
              <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-[var(--badge-oos-bg)] px-2.5 py-1 text-xs font-medium tracking-wide text-[var(--badge-oos-text)]">
                Agotado
              </span>
            ) : product.badge ? (
              <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-[var(--badge-editorial-bg)] px-2.5 py-1 text-xs font-medium tracking-wide text-[var(--badge-editorial-text)]">
                {product.badge}
              </span>
            ) : null}

            {/* Quick-view cue (hover-only on desktop, subtle compact pill on touch) */}
            {!allVariantsSoldOut ? (
              <span
                aria-hidden="true"
                className={`studio-light-pill pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  canHoverFine
                    ? "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
                    : "opacity-90"
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Vista rápida</span>
              </span>
            ) : null}
          </motion.div>

          {/* Architectural Shelf Plinth */}
          <div className="relative mx-4 mt-1.5 h-1 overflow-hidden rounded-full bg-[var(--surface-shelf-ledge)]">
            {canHoverFine ? (
              <span
                aria-hidden="true"
                className="absolute inset-0 origin-center scale-x-0 rounded-full bg-[var(--color-cta-primary)] opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100 group-focus-within:scale-x-100 group-focus-within:opacity-100"
              />
            ) : null}
          </div>
        </button>

        {/* Interactive In-Bag Pill */}
        {inBagTotalQty > 0 ? (
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir bolsa: ${inBagTotalQty} ${
              inBagTotalQty === 1 ? "unidad" : "unidades"
            } de ${product.name}`}
            className="absolute top-3 right-3 z-20 cursor-pointer rounded-md bg-[var(--surface-page)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] tabular-nums shadow-sm transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)]"
          >
            En bolsa · {inBagTotalQty}
          </button>
        ) : null}
      </div>

      {/* Title Links Directly to /producto/[slug] */}
      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex min-h-[2.75rem] items-start justify-between gap-2.5">
          <h3 className="min-w-0 flex-1 font-display text-base leading-snug font-semibold tracking-tight text-[var(--text-primary)]">
            <Link
              href={`/producto/${product.slug}`}
              className="line-clamp-2 hover:underline"
            >
              {product.name}
            </Link>
          </h3>
          <div className="shrink-0">
            <PriceTag
              priceCents={product.price_cents}
              compareAtCents={product.compare_at_cents}
              size="sm"
              align="right"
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

        {/* Variant Chips + Explicit Conversion CTA */}
        <div className="mt-auto flex flex-col gap-2.5 pt-3.5">
          <div className="overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <VariantSelector
              variants={product.variants}
              selectedVariant={selectedVariant}
              singleRow
              onSelect={(variant) => {
                setSelectedVariant(variant);
                setAddedFeedback(false);
              }}
              maxVisible={4}
              onOverflowClick={() => onInspect(product, selectedVariant, true)}
              productName={product.name}
            />
          </div>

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
            <a
              href={`https://wa.me/51936081881?text=${encodeURIComponent(
                `Hola Danilore Store, deseo que me avisen cuando vuelva a estar disponible "${product.name}".`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)]/70 px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] lg:min-h-11"
            >
              <span>Avísame cuando vuelva</span>
            </a>
          ) : addedFeedback ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full bg-[var(--color-whatsapp)] px-4 text-xs font-semibold text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)] lg:min-h-11"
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
            <motion.button
              type="button"
              disabled={isOutOfStock || isAtStockLimit}
              onClick={handleQuickAdd}
              whileTap={
                isOutOfStock || isAtStockLimit ? undefined : { scale: 0.96 }
              }
              transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                aria-label={
                  isOutOfStock
                    ? `${product.name} agotado`
                    : isAtStockLimit
                      ? `Stock máximo alcanzado para ${product.name}`
                      : `Agregar ${product.name}${showVariantInCta ? ` (${activeVariantLabel})` : ""} a la bolsa`
                }
                className={`inline-flex min-h-12 w-full touch-manipulation items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors duration-200 lg:min-h-11 ${
                  isOutOfStock || isAtStockLimit
                    ? "cursor-not-allowed border border-[var(--border-subtle)] bg-[var(--surface-card)]/60 text-[var(--text-secondary)]"
                    : "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] hover:bg-[var(--color-cta-primary-hover)]"
                }`}
              >
                {isAtStockLimit ? (
                  <span className="tabular-nums">
                    Máx. {selectedVariant?.stock ?? 0} en bolsa
                  </span>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {showVariantInCta
                        ? `Agregar · ${activeVariantLabel}`
                        : "Agregar"}
                    </span>
                  </>
                )}
              </motion.button>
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
