"use client";

import { Check, Eye, Plus } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/cart-context";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN } from "@/lib/format";
import type { ProductVariantRow, ProductWithDetails } from "@/types/database";

interface ProductCardProps {
  product: ProductWithDetails;
  index: number;
  onInspect: (
    product: ProductWithDetails,
    selectedVariant: ProductVariantRow | null,
    fromCard: boolean
  ) => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function ProductCard({ product, index, onInspect }: ProductCardProps) {
  const { items, addItem } = useCart();
  const { canHoverFine, prefersReducedMotion } = usePointerCapabilities();

  const defaultVariant =
    product.variants.find((v) => v.is_default && v.stock > 0) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0] ??
    null;

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariantRow | null>(defaultVariant);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [stockNotice, setStockNotice] = useState<string | null>(null);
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
  const isOutOfStock = !selectedVariant || selectedVariant.stock <= 0;
  const isLowStock =
    !isOutOfStock && selectedVariant !== null && selectedVariant.stock <= 3;

  const extraVariantsCount = Math.max(0, product.variants.length - 4);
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
    if (!selectedVariant || isOutOfStock || isAtStockLimit) {
      setStockNotice(
        isOutOfStock
          ? "Variante agotada."
          : `Máximo disponible en bolsa (${selectedVariant?.stock ?? 0}).`
      );
      return;
    }
    const result = addItem(product, selectedVariant);
    if (!result.added) {
      setStockNotice(`Máximo disponible en bolsa (${selectedVariant.stock}).`);
      return;
    }
    setStockNotice(null);
    setAddedFeedback(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <motion.article
      layout={prefersReducedMotion ? false : "position"}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index * 0.035, 0.18),
        ease: EASE_OUT_EXPO,
      }}
      className="group flex h-full flex-col"
    >
      {/* Image button opens Quick View zoom */}
      <button
        type="button"
        onClick={() => onInspect(product, selectedVariant, true)}
        aria-label={`Vista rápida de ${product.name}`}
        className="block w-full cursor-pointer text-left"
      >
        {/* Limestone Pedestal Frame + Architectural Shelf Plinth */}
        <div className="relative">
          <motion.div
            layoutId={
              prefersReducedMotion ? undefined : `card-frame-${product.id}`
            }
            transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
            className="relative aspect-square overflow-hidden rounded-2xl bg-[#E9E6DF]"
          >
            <Image
              src={primarySrc}
              alt={primaryAlt}
              fill
              priority={index < 2}
              loading={index < 4 ? "eager" : undefined}
              quality={85}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className={`object-cover ${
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
                quality={85}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="pointer-events-none object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
              />
            ) : null}

            {/* Top-left Status Badge */}
            {allVariantsSoldOut ? (
              <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-[#5C5852] px-2.5 py-1 text-xs font-medium tracking-wide text-[#F3F1ED]">
                Agotado
              </span>
            ) : product.badge ? (
              <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-[#141413] px-2.5 py-1 text-xs font-medium tracking-wide text-[#F3F1ED]">
                {product.badge}
              </span>
            ) : null}

            {/* Top-right In-Bag Status Pill */}
            {inBagTotalQty > 0 ? (
              <span className="pointer-events-none absolute top-3 right-3 rounded-md bg-[#F3F1ED] px-2.5 py-1 text-xs font-semibold text-[#141413] tabular-nums shadow-sm">
                En bolsa · {inBagTotalQty}
              </span>
            ) : null}

            {/* Visual quick-view cue (always visible on touchscreens, hover-revealed on desktop) */}
            <span
              aria-hidden="true"
              className={`studio-light-pill pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[#141413]/12 px-3 py-1.5 text-xs font-semibold text-[#141413] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                canHoverFine
                  ? "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
                  : "opacity-95"
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Vista rápida</span>
            </span>
          </motion.div>

          {/* Architectural Shelf Plinth */}
          <div className="relative mx-4 mt-1.5 h-1 overflow-hidden rounded-full bg-[#D8D3C9]">
            {canHoverFine ? (
              <span
                aria-hidden="true"
                className="absolute inset-0 origin-center scale-x-0 rounded-full bg-[#C87A4B] opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100 group-focus-within:scale-x-100 group-focus-within:opacity-100"
              />
            ) : null}
          </div>
        </div>
      </button>

      {/* Title Links Directly to /producto/[slug] (supports Cmd/Ctrl+click & SEO) */}
      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2.5">
          <Link
            href={`/producto/${product.slug}`}
            className="line-clamp-2 font-display text-base leading-snug font-semibold tracking-tight text-[#141413] hover:underline"
          >
            {product.name}
          </Link>
          <div className="shrink-0 text-right tabular-nums">
            <span className="block text-sm font-semibold text-[#141413]">
              {formatPEN(product.price_cents)}
            </span>
            {product.compare_at_cents ? (
              <span className="block text-xs text-[#5C5852] line-through">
                {formatPEN(product.compare_at_cents)}
              </span>
            ) : null}
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="truncate text-xs text-[#5C5852]">{product.subtitle}</p>
          {isLowStock && selectedVariant ? (
            <span className="shrink-0 text-xs font-semibold text-[#9A552C] tabular-nums">
              {selectedVariant.stock === 1
                ? "Última ud."
                : `Últimas ${selectedVariant.stock} uds.`}
            </span>
          ) : null}
        </div>

        {/* Baseline-locked Variant Chips + Full-Width Quick Add */}
        <div className="mt-auto flex flex-col gap-2.5 pt-3.5">
          <div className="flex min-h-11 flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:min-h-9">
            {product.variants.slice(0, 4).map((variant) => {
              const isSelected = variant.id === selectedVariant?.id;
              const variantSoldOut = variant.stock <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => {
                    setSelectedVariant(variant);
                    setStockNotice(null);
                  }}
                  aria-label={`Seleccionar variante ${variant.label} (${variant.color_name})${
                    variantSoldOut ? " — Agotado" : ""
                  }`}
                  aria-pressed={isSelected}
                  className={`relative inline-flex min-h-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1 rounded-lg border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150 md:min-h-9 md:px-2.5 ${
                    variantSoldOut
                      ? "border-[#141413]/15 bg-[#E9E6DF]/50 text-[#5C5852] line-through"
                      : isSelected
                        ? "border-[#141413] bg-[#141413] text-[#F3F1ED]"
                        : "border-[#141413]/15 bg-transparent text-[#5C5852] hover:border-[#141413]/40 hover:text-[#141413]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full border ${
                      isSelected ? "border-white/35" : "border-black/20"
                    }`}
                    style={{ backgroundColor: variant.color_hex }}
                  />
                  <span>{variant.label}</span>
                </button>
              );
            })}
            {extraVariantsCount > 0 ? (
              <button
                type="button"
                onClick={() => onInspect(product, selectedVariant, true)}
                aria-label={`Ver ${extraVariantsCount} variantes adicionales de ${product.name}`}
                className="relative inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg px-2.5 text-xs font-medium text-[#5C5852] underline hover:text-[#141413] md:min-h-9 md:min-w-0 md:px-2"
              >
                +{extraVariantsCount}
              </button>
            ) : null}
          </div>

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
                  : `Agregar ${product.name} a la bolsa`
            }
            className={`inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors duration-200 ${
              isOutOfStock || isAtStockLimit
                ? "cursor-not-allowed border border-[#141413]/10 bg-[#E9E6DF]/50 text-[#5C5852]"
                : addedFeedback
                  ? "cursor-pointer bg-[#C87A4B] text-[#111113]"
                  : "cursor-pointer border border-[#141413]/18 bg-[#E9E6DF] text-[#141413] hover:bg-[#141413] hover:text-[#F3F1ED]"
            }`}
          >
            {isOutOfStock ? (
              <span>Agotado</span>
            ) : isAtStockLimit ? (
              <span className="tabular-nums">
                Máx. {selectedVariant?.stock ?? 0} en bolsa
              </span>
            ) : addedFeedback ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Agregado</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Agregar</span>
              </>
            )}
          </motion.button>
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {stockNotice
          ? stockNotice
          : addedFeedback
            ? `${product.name}${selectedVariant ? ` (${selectedVariant.label})` : ""} agregado a tu bolsa.`
            : ""}
      </span>
    </motion.article>
  );
}
