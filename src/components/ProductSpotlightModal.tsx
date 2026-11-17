"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Package,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/cart-context";
import { useDialogAccessibility } from "@/hooks/use-dialog-accessibility";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN } from "@/lib/format";
import type { ProductVariantRow, ProductWithDetails } from "@/types/database";

interface ProductSpotlightModalProps {
  product: ProductWithDetails | null;
  initialVariant: ProductVariantRow | null;
  useSharedLayout: boolean;
  onClose: () => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

interface SpotlightSheetProps {
  product: ProductWithDetails;
  initialVariant: ProductVariantRow | null;
  useSharedLayout: boolean;
  onClose: () => void;
}

function SpotlightSheet({
  product,
  initialVariant,
  useSharedLayout,
  onClose,
}: SpotlightSheetProps) {
  const { items, totalCount, addItem, openDrawer } = useCart();
  const { prefersReducedMotion } = usePointerCapabilities();
  const sheetRef = useRef<HTMLDivElement>(null);
  const addTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariantRow | null>(
      () =>
        initialVariant ??
        product.variants.find((v) => v.is_default && v.stock > 0) ??
        product.variants.find((v) => v.stock > 0) ??
        product.variants[0] ??
        null
    );
  const [added, setAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [liveStatus, setLiveStatus] = useState("");

  useDialogAccessibility(true, onClose, sheetRef);

  useEffect(() => {
    return () => {
      if (addTimerRef.current !== null) window.clearTimeout(addTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const isOutOfStock = !selectedVariant || selectedVariant.stock <= 0;
  const isLowStock =
    !isOutOfStock && selectedVariant !== null && selectedVariant.stock <= 3;
  const inBagForVariant = selectedVariant
    ? items.find((i) => i.variant.id === selectedVariant.id)?.quantity ?? 0
    : 0;
  const isAtStockLimit =
    !isOutOfStock &&
    selectedVariant !== null &&
    inBagForVariant >= selectedVariant.stock;

  const detailHref = selectedVariant
    ? `/producto/${product.slug}?variante=${encodeURIComponent(selectedVariant.id)}`
    : `/producto/${product.slug}`;

  const handleAdd = () => {
    if (!selectedVariant || isOutOfStock || isAtStockLimit) {
      setLiveStatus(
        isOutOfStock
          ? "Sin stock disponible para esta variante."
          : `Stock máximo alcanzado (${selectedVariant?.stock ?? 0}).`
      );
      return;
    }
    const result = addItem(product, selectedVariant, false);
    if (!result.added) {
      setLiveStatus("Stock máximo alcanzado en tu bolsa.");
      return;
    }
    setAdded(true);
    setLiveStatus(
      `${product.name} (${selectedVariant.label}) agregado a tu bolsa.`
    );
    if (addTimerRef.current !== null) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setAdded(false), 1200);
  };

  const handleCopyShareLink = async () => {
    try {
      const shareUrl = `${window.location.origin}${detailHref}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setLiveStatus("Enlace del producto copiado para compartir.");
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setLiveStatus("No se pudo copiar el enlace; abre la ficha completa.");
    }
  };

  const handleGoToBag = () => {
    onClose();
    openDrawer();
  };

  return (
    <motion.div
      ref={sheetRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
      className="relative z-10 flex h-dvh w-full flex-col justify-between overflow-y-auto overscroll-contain bg-[#111113] text-[#F5F3EE]"
    >
      <div role="status" aria-live="polite" className="sr-only">
        {liveStatus}
      </div>

      {/* Subtle static tungsten studio glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(circle at 46% 48%, rgba(200, 122, 75, 0.14) 0%, rgba(17, 17, 19, 0) 58%)",
        }}
      />

      {/* Sticky Top Controls Bar so close/share remain accessible while scrolling on mobile */}
      <div className="sticky top-0 z-20 w-full border-b border-white/10 bg-[#111113]/95">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 py-3.5 sm:px-8 sm:py-5">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/12"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{useSharedLayout ? "Volver al catálogo" : "Volver a vitrinas"}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/12"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#E3A77D]" aria-hidden="true" />
                <span>Enlace copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Copiar enlace</span>
                <span className="sm:hidden">Compartir</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar vista rápida"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#F5F3EE] transition-colors hover:bg-[#F5F3EE] hover:text-[#111113]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        </div>
      </div>

      {/* Main Immersive Stage */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 px-4 py-6 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-8">
        {/* Left Monumental Title + Center Product Pedestal */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          >
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tracking-wider text-[#E3A77D] uppercase">
              <span>{product.category.name}</span>
              <span aria-hidden="true">·</span>
              <span>{product.origin}</span>
              {inBagForVariant > 0 ? (
                <button
                  type="button"
                  onClick={handleGoToBag}
                  className="relative inline-flex cursor-pointer items-center rounded-full bg-[#F5F3EE] px-2.5 py-0.5 text-[11px] font-semibold tracking-normal text-[#111113] normal-case tabular-nums before:absolute before:-inset-y-2 before:inset-x-0 before:content-[''] hover:opacity-90"
                >
                  En tu bolsa · {inBagForVariant}
                </button>
              ) : null}
            </div>

            <h2
              id="spotlight-title"
              className="mt-2.5 font-display text-4xl leading-[0.95] font-bold tracking-[-0.04em] text-[#F5F3EE] sm:text-6xl"
            >
              {product.name}
            </h2>
          </motion.div>

          {/* Pedestal Image Frame */}
          <div className="mx-auto w-full max-w-xl">
            <motion.div
              layoutId={
                useSharedLayout && !prefersReducedMotion
                  ? `card-frame-${product.id}`
                  : undefined
              }
              transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
              className="relative aspect-square w-full overflow-hidden rounded-3xl border border-white/10 bg-[#E9E6DF] shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
            >
              <Image
                src={product.image_url}
                alt={product.image_alt}
                fill
                priority
                quality={90}
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover"
              />
            </motion.div>
            <div
              aria-hidden="true"
              className="mx-10 mt-2 h-0.5 rounded-full bg-[#C87A4B]/80"
            />
          </div>
        </div>

        {/* Right Floating Spec & Variant Sheet */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.06, ease: EASE_OUT_EXPO }}
          className="flex flex-col justify-between gap-6 rounded-3xl border border-white/12 bg-[#18181B] p-6 sm:p-8 lg:col-span-5"
        >
          <div>
            <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4 tabular-nums">
              <span className="text-xs font-medium tracking-wide text-[#B8B3AA] uppercase">
                Precio unitario
              </span>
              <div className="text-right">
                <span className="font-display text-3xl font-bold text-[#F5F3EE]">
                  {formatPEN(product.price_cents)}
                </span>
                {product.compare_at_cents ? (
                  <span className="ml-2 text-sm text-[#B8B3AA] line-through">
                    {formatPEN(product.compare_at_cents)}
                  </span>
                ) : null}
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#D4CFC6]">
              {product.description}
            </p>

            <dl className="mt-5 space-y-3 border-y border-white/10 py-4 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#B8B3AA]">Material</dt>
                <dd className="text-right font-medium text-[#F5F3EE]">
                  {product.material}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#B8B3AA]">SKU</dt>
                <dd className="font-medium text-[#F5F3EE] tabular-nums">
                  {selectedVariant?.sku ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#B8B3AA]">Disponibilidad</dt>
                <dd className="inline-flex items-center gap-1.5 font-medium text-[#F5F3EE] tabular-nums">
                  <Package className="h-3.5 w-3.5 text-[#E3A77D]" aria-hidden="true" />
                  <span className={isLowStock ? "text-[#E3A77D]" : undefined}>
                    {isOutOfStock
                      ? "Agotado temporalmente"
                      : isLowStock && selectedVariant
                        ? `Últimas ${selectedVariant.stock} unidades en stock`
                        : `${selectedVariant?.stock ?? 0} unidades en stock`}
                  </span>
                </dd>
              </div>
            </dl>

            {/* Variant Selector */}
            <div className="mt-5">
              <p className="text-xs font-medium text-[#B8B3AA]">
                Variante:{" "}
                <span className="font-semibold text-[#F5F3EE]">
                  {selectedVariant?.label} · {selectedVariant?.color_name}
                </span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id;
                  const soldOut = variant.stock <= 0;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      aria-pressed={active}
                      aria-label={`${variant.label} (${variant.color_name})${
                        soldOut ? " — Agotado" : ""
                      }`}
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors duration-150 ${
                        soldOut
                          ? "border-white/15 bg-white/5 text-[#A8A39A] line-through"
                          : active
                            ? "border-[#F5F3EE] bg-[#F5F3EE] text-[#111113]"
                            : "border-white/18 bg-white/5 text-[#E5E2DA] hover:border-white/45"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full border ${
                          active ? "border-black/25" : "border-white/35"
                        }`}
                        style={{ backgroundColor: variant.color_hex }}
                      />
                      <span>{variant.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <motion.button
              type="button"
              disabled={isOutOfStock || isAtStockLimit}
              onClick={handleAdd}
              whileTap={
                isOutOfStock || isAtStockLimit ? undefined : { scale: 0.97 }
              }
              transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-semibold transition-colors duration-200 ${
                isOutOfStock || isAtStockLimit
                  ? "cursor-not-allowed bg-white/10 text-[#B8B3AA]"
                  : added
                    ? "cursor-pointer bg-[#F5F3EE] text-[#111113]"
                    : "cursor-pointer bg-[#C87A4B] text-[#111113] hover:bg-[#E3A77D]"
              }`}
            >
              {isOutOfStock ? (
                <span>Sin stock disponible</span>
              ) : isAtStockLimit ? (
                <span>Stock máximo en bolsa ({selectedVariant?.stock})</span>
              ) : added ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Agregado a tu bolsa</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Agregar a la bolsa · {formatPEN(product.price_cents)}
                  </span>
                </>
              )}
            </motion.button>

            <div className="flex flex-wrap gap-2">
              {totalCount > 0 ? (
                <button
                  type="button"
                  onClick={handleGoToBag}
                  className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/18 bg-white/5 px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/12 tabular-nums"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ver bolsa ({totalCount})</span>
                </button>
              ) : null}

              <Link
                href={detailHref}
                onClick={onClose}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/18 bg-white/5 px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/12"
              >
                <span>Ver ficha completa</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#E3A77D]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export function ProductSpotlightModal({
  product,
  initialVariant,
  useSharedLayout,
  onClose,
}: ProductSpotlightModalProps) {
  return (
    <AnimatePresence>
      {product ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="spotlight-title"
          className="fixed inset-0 z-50"
        >
          <SpotlightSheet
            key={`${product.id}-${initialVariant?.id ?? "default"}`}
            product={product}
            initialVariant={initialVariant}
            useSharedLayout={useSharedLayout}
            onClose={onClose}
          />
        </div>
      ) : null}
    </AnimatePresence>
  );
}
