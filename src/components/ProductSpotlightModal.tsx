"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProductGallery } from "@/components/ProductGallery";
import {
  AdaptiveSheet,
  useSheetHeaderDrag,
} from "@/components/ui/AdaptiveSheet";
import { PriceTag } from "@/components/ui/PriceTag";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { SizeGuideBox } from "@/components/ui/SizeGuideBox";
import { VariantSelector } from "@/components/ui/VariantSelector";
import { useCart } from "@/context/cart-context";
import { useHotkeys } from "@/hooks/use-hotkeys";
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

function SpotlightSheetContent({
  product,
  initialVariant,
  useSharedLayout,
  onClose,
}: SpotlightSheetProps) {
  const startSheetDrag = useSheetHeaderDrag();
  const { items, totalCount, addItem, openDrawer } = useCart();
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
  const [copyError, setCopyError] = useState(false);
  const [liveStatus, setLiveStatus] = useState("");

  useEffect(() => {
    return () => {
      if (addTimerRef.current !== null) window.clearTimeout(addTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const isOutOfStock = !selectedVariant || selectedVariant.stock <= 0;
  const fallbackAvailableVariant =
    product.variants.find(
      (v) => v.id !== selectedVariant?.id && v.stock > 0
    ) ?? null;
  const allVariantsSoldOut = product.variants.every((v) => v.stock <= 0);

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
      setCopyError(false);
      setCopiedLink(true);
      setLiveStatus("Enlace del producto copiado para compartir.");
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
      setCopyError(true);
      setLiveStatus("No se pudo copiar el enlace; abre la ficha completa.");
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopyError(false), 2400);
    }
  };

  const handleGoToBag = () => {
    onClose();
    openDrawer();
  };

  useHotkeys([
    {
      key: "a",
      enabled: !isOutOfStock && !isAtStockLimit,
      handler: () => {
        if (document.querySelectorAll('[role="dialog"]').length > 1) return;
        handleAdd();
      },
    },
  ]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div role="status" aria-live="polite" className="sr-only">
        {liveStatus}
      </div>

      {/* Header (draggable on mobile bottom sheet) */}
      <div
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button, a")) return;
          startSheetDrag?.(e);
        }}
        className="flex shrink-0 touch-pan-y items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-tint)] px-4 py-3 sm:px-6 sm:py-3.5"
      >
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] lg:h-11"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{useSharedLayout ? "Volver al catálogo" : "Volver"}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex h-12 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] lg:h-11"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--text-accent)]" aria-hidden="true" />
                <span>Copiado</span>
              </>
            ) : copyError ? (
              <span role="alert" className="text-[var(--text-accent)]">
                No se pudo copiar
              </span>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Copiar enlace</span>
                <span className="sm:hidden">Compartir</span>
              </>
            )}
          </button>

          <ShortcutTooltip label="Cerrar vista rápida" shortcut="Esc">
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista rápida"
              className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)] lg:h-11 lg:w-11"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </ShortcutTooltip>
        </div>
      </div>

      {/* Chameleon Split View on Tablet/Desktop, scrollable flow on Mobile */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="grid grid-cols-1 items-start gap-6 p-4 sm:p-6 md:grid-cols-12 md:gap-8">
          {/* Left Sticky Column: Title + Gallery */}
          <div className="flex flex-col gap-4 md:sticky md:top-0 md:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold tracking-wider text-[var(--text-accent)] uppercase">
                <span>{product.category.name}</span>
                <span aria-hidden="true">·</span>
                <span>{product.origin}</span>
                {inBagForVariant > 0 ? (
                  <button
                    type="button"
                    onClick={handleGoToBag}
                    className="inline-flex cursor-pointer items-center rounded-full bg-[var(--color-cta-primary)] px-2.5 py-0.5 text-xs font-semibold tracking-normal text-[var(--color-cta-primary-ink)] normal-case tabular-nums hover:opacity-90"
                  >
                    En tu bolsa · {inBagForVariant}
                  </button>
                ) : null}
              </div>

              <h2
                id="spotlight-title"
                className="mt-2 font-display text-2xl leading-[0.98] font-bold tracking-[-0.035em] text-[var(--text-primary)] sm:text-4xl"
              >
                {product.name}
              </h2>
            </div>

            <ProductGallery
              gallery={product.gallery}
              selectedVariantId={selectedVariant?.id ?? null}
              productName={product.name}
              layoutId={useSharedLayout ? `card-frame-${product.id}` : undefined}
              sizes="(max-width: 768px) 92vw, 480px"
              tone="light"
            />
          </div>

          {/* Right Spec & Variant Column */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 shadow-[var(--shadow-card)] sm:p-6 md:col-span-6">
            <div>
              <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <span className="text-xs font-medium tracking-wide text-[var(--text-secondary)] uppercase">
                  Precio unitario
                </span>
                <PriceTag
                  priceCents={product.price_cents}
                  compareAtCents={product.compare_at_cents}
                  size="lg"
                  tone="light"
                  align="right"
                />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {product.description}
              </p>

              <dl className="mt-5 space-y-3 border-y border-[var(--border-subtle)] py-4 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--text-muted)]">Material</dt>
                  <dd className="text-right font-medium text-[var(--text-primary)]">
                    {product.material}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--text-muted)]">SKU</dt>
                  <dd className="font-medium text-[var(--text-primary)] tabular-nums">
                    {selectedVariant?.sku ?? "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--text-muted)]">Disponibilidad</dt>
                  <dd className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] tabular-nums">
                    <Package
                      className="h-3.5 w-3.5 text-[var(--text-accent)]"
                      aria-hidden="true"
                    />
                    <span className={isLowStock ? "text-[var(--text-accent)]" : undefined}>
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
                <p className="mb-3 text-xs font-medium text-[var(--text-secondary)]">
                  Variante:{" "}
                  <span className="font-semibold text-[var(--text-primary)]">
                    {selectedVariant?.label} · {selectedVariant?.color_name}
                  </span>
                </p>
                <VariantSelector
                  variants={product.variants}
                  selectedVariant={selectedVariant}
                  onSelect={setSelectedVariant}
                  tone="light"
                  productName={product.name}
                />
                <SizeGuideBox product={product} tone="light" />
              </div>
            </div>

            {/* Desktop/Tablet Action Stack */}
            <div className="hidden flex-col gap-2.5 md:flex">
              {isOutOfStock && fallbackAvailableVariant ? (
                <button
                  type="button"
                  onClick={() => setSelectedVariant(fallbackAvailableVariant)}
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] py-3.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Cambiar a {fallbackAvailableVariant.label} disponible
                  </span>
                </button>
              ) : allVariantsSoldOut ? (
                <a
                  href={`https://wa.me/51936081881?text=${encodeURIComponent(
                    `Hola Danilore Store, avísenme cuando vuelva a estar disponible "${product.name}".`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-whatsapp)] py-3.5 text-sm font-semibold text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)]"
                >
                  <span>Notificarme por WhatsApp cuando vuelva</span>
                </a>
              ) : (
                <ShortcutTooltip label="Agregar a la bolsa" shortcut="A">
                  <ShortcutTooltip label="Agregar a la bolsa" shortcut="A">
                    <motion.button
                      type="button"
                      disabled={isOutOfStock || isAtStockLimit}
                      onClick={handleAdd}
                      whileTap={
                        isOutOfStock || isAtStockLimit ? undefined : { scale: 0.97 }
                      }
                      transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                      className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-semibold transition-colors duration-200 ${isOutOfStock || isAtStockLimit
                          ? "cursor-not-allowed bg-[var(--surface-card)] text-[var(--text-muted)]"
                          : added
                            ? "cursor-pointer bg-[var(--surface-obsidian)] text-[var(--text-on-dark)]"
                            : "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] hover:bg-[var(--color-cta-primary-hover)]"
                        }`}
                    >
                      {isAtStockLimit ? (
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
                  </ShortcutTooltip>
                </ShortcutTooltip>
              )}

              <div className="flex flex-wrap gap-2">
                {totalCount > 0 ? (
                  <button
                    type="button"
                    onClick={handleGoToBag}
                    className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-tint)] tabular-nums"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ver bolsa ({totalCount})</span>
                  </button>
                ) : null}

                <Link
                  href={detailHref}
                  onClick={onClose}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-tint)]"
                >
                  <span>Ver ficha completa</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-[var(--text-accent)]"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            {/* Mobile secondary links */}
            <div className="flex flex-wrap gap-2 md:hidden">
              {totalCount > 0 ? (
                <button
                  type="button"
                  onClick={handleGoToBag}
                  className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] tabular-nums"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ver bolsa ({totalCount})</span>
                </button>
              ) : null}
              <Link
                href={detailHref}
                onClick={onClose}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)]"
              >
                <span>Ver ficha completa</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-[var(--text-accent)]"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Thumb-Zone Checkout Bar */}
      <div className="safe-bottom-pad shrink-0 border-t border-[var(--border-subtle)] bg-[var(--surface-elevated)]/96 px-4 pt-3 backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-[var(--text-secondary)]">
              {selectedVariant?.label ?? "Única"}
            </p>
            <p className="font-display text-base font-bold text-[var(--text-primary)] tabular-nums">
              {formatPEN(product.price_cents)}
            </p>
          </div>

          {isOutOfStock && fallbackAvailableVariant ? (
            <button
              type="button"
              onClick={() => setSelectedVariant(fallbackAvailableVariant)}
              className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Usar {fallbackAvailableVariant.label}</span>
            </button>
          ) : allVariantsSoldOut ? (
            <a
              href={`https://wa.me/51936081881?text=${encodeURIComponent(
                `Hola Danilore Store, avísenme cuando vuelva a estar disponible "${product.name}".`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--color-whatsapp)] px-4 text-xs font-semibold text-[var(--color-whatsapp-ink)]"
            >
              <span>Avísame por WhatsApp</span>
            </a>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock || isAtStockLimit}
              onClick={handleAdd}
              className={`inline-flex min-h-12 flex-1 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${isOutOfStock || isAtStockLimit
                  ? "cursor-not-allowed bg-[var(--surface-card)] text-[var(--text-muted)]"
                  : added
                    ? "cursor-pointer bg-[var(--surface-obsidian)] text-[var(--text-on-dark)]"
                    : "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                }`}
            >
              {isOutOfStock ? (
                <span>Agotado</span>
              ) : isAtStockLimit ? (
                <span>Máx. ({selectedVariant?.stock})</span>
              ) : added ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Agregado</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Agregar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductSpotlightModal({
  product,
  initialVariant,
  useSharedLayout,
  onClose,
}: ProductSpotlightModalProps) {
  return (
    <AdaptiveSheet
      isOpen={Boolean(product)}
      onClose={onClose}
      desktopMode="modal"
      maxWidthClass="max-w-5xl"
      ariaLabelledBy="spotlight-title"
      surfaceClassName="bg-[var(--surface-page)] text-[var(--text-primary)]"
      zIndexClass="z-50"
    >
      {product ? (
        <SpotlightSheetContent
          key={`${product.id}-${initialVariant?.id ?? "default"}`}
          product={product}
          initialVariant={initialVariant}
          useSharedLayout={useSharedLayout}
          onClose={onClose}
        />
      ) : null}
    </AdaptiveSheet>
  );
}
