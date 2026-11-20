"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  MessageCircle,
  Plus,
  RefreshCw,
  ShoppingBag,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProductGallery } from "@/components/ProductGallery";
import { AdaptiveSheet } from "@/components/ui/AdaptiveSheet";
import { PriceTag } from "@/components/ui/PriceTag";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { SizeGuideBox } from "@/components/ui/SizeGuideBox";
import { VariantSelector } from "@/components/ui/VariantSelector";
import { resolveDefaultVariant, useCart } from "@/context/cart-context";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { formatPEN, formatVariantDisplayLabel } from "@/lib/format";
import type { ProductVariantRow, ProductWithDetails } from "@/types/database";

interface VitrineInspectSheetProps {
  products: ProductWithDetails[];
  zoomedProductId: string | null;
  onSelectProductId: (id: string | null) => void;
}

/**
 * Chameleon inspector overlay for `/vitrina`:
 * - Mobile (< 768px): Bottom Sheet with Gallery FIRST + Variant pills (>= 48px) + Sticky Thumb Bar.
 * - Tablet (768–1023px): Split View Gallery + Spec/Purchase panel.
 * - Desktop (>= 1024px): Sculptural illuminated shelf stage with neighbor peeks and hover-only shortcuts.
 */
export function VitrineInspectSheet({
  products,
  zoomedProductId,
  onSelectProductId,
}: VitrineInspectSheetProps) {
  const {
    items,
    orderNote,
    setOrderNote,
    totalCount,
    isDrawerOpen,
    addItem,
    updateQuantity,
    openDrawer,
  } = useCart();

  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<
    Record<string, string>
  >({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState("");
  const addTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addTimerRef.current !== null) {
        window.clearTimeout(addTimerRef.current);
      }
    };
  }, []);

  const zoomedIndex = zoomedProductId
    ? products.findIndex((p) => p.id === zoomedProductId)
    : -1;
  const zoomedProduct: ProductWithDetails | null =
    zoomedIndex >= 0 ? (products[zoomedIndex] ?? null) : null;

  const prevProduct: ProductWithDetails | null =
    zoomedIndex >= 0 && products.length > 1
      ? (products[(zoomedIndex - 1 + products.length) % products.length] ??
        null)
      : null;

  const nextProduct: ProductWithDetails | null =
    zoomedIndex >= 0 && products.length > 1
      ? (products[(zoomedIndex + 1) % products.length] ?? null)
      : null;

  const closeSheet = useCallback(() => {
    setStatusNotice("");
    onSelectProductId(null);
  }, [onSelectProductId]);

  const stepZoom = useCallback(
    (delta: number) => {
      if (products.length <= 1 || zoomedIndex < 0) return;
      const targetIdx = (zoomedIndex + delta + products.length) % products.length;
      const target = products[targetIdx];
      if (target) {
        onSelectProductId(target.id);
        setStatusNotice(
          `Pieza ${targetIdx + 1} de ${products.length}: ${target.name}.`
        );
      }
    },
    [onSelectProductId, products, zoomedIndex]
  );

  const getActiveVariant = (
    product: ProductWithDetails
  ): ProductVariantRow | undefined => {
    const selectedId = selectedVariantByProduct[product.id];
    if (selectedId) {
      const match = product.variants.find((v) => v.id === selectedId);
      if (match) return match;
    }
    return resolveDefaultVariant(product);
  };

  const activeVariant = zoomedProduct
    ? getActiveVariant(zoomedProduct)
    : undefined;
  const activeVariantLabel =
    zoomedProduct && activeVariant
      ? formatVariantDisplayLabel(activeVariant, zoomedProduct.variants)
      : "Única";

  const isOutOfStock = !activeVariant || activeVariant.stock <= 0;
  const allVariantsSoldOut = zoomedProduct
    ? zoomedProduct.variants.every((v) => v.stock <= 0)
    : true;
  const fallbackVariant = zoomedProduct
    ? (zoomedProduct.variants.find(
        (v) => v.id !== activeVariant?.id && v.stock > 0
      ) ?? null)
    : null;
  const fallbackLabel =
    zoomedProduct && fallbackVariant
      ? formatVariantDisplayLabel(fallbackVariant, zoomedProduct.variants)
      : "";

  const qtyInBagForVariant = activeVariant
    ? (items.find((i) => i.variant.id === activeVariant.id)?.quantity ?? 0)
    : 0;
  const isAtStockLimit =
    !isOutOfStock &&
    activeVariant !== undefined &&
    qtyInBagForVariant >= activeVariant.stock;
  const isLowStock =
    !isOutOfStock && activeVariant !== undefined && activeVariant.stock <= 3;

  const handleSelectVariant = (variant: ProductVariantRow) => {
    if (!zoomedProduct) return;
    const label = formatVariantDisplayLabel(variant, zoomedProduct.variants);
    setSelectedVariantByProduct((prev) => ({
      ...prev,
      [zoomedProduct.id]: variant.id,
    }));
    setStatusNotice(
      variant.stock > 0
        ? `Variante ${label} seleccionada (${variant.stock} disponibles).`
        : `Variante ${label} agotada.`
    );
  };

  const handleAddZoomedToBag = useCallback(() => {
    if (!zoomedProduct || !activeVariant || isOutOfStock || isAtStockLimit) {
      setStatusNotice(
        isOutOfStock
          ? "Sin stock disponible para esta variante."
          : `Stock máximo alcanzado (${activeVariant?.stock ?? 0}).`
      );
      return;
    }
    const result = addItem(zoomedProduct, activeVariant, false);
    if (result.added) {
      setJustAddedId(zoomedProduct.id);
      setStatusNotice(
        `${zoomedProduct.name} (${activeVariantLabel}) agregado a tu bolsa.`
      );
      if (addTimerRef.current !== null) window.clearTimeout(addTimerRef.current);
      addTimerRef.current = window.setTimeout(() => {
        setJustAddedId((curr) =>
          curr === zoomedProduct.id ? null : curr
        );
      }, 1400);
    } else if (result.atLimit) {
      setStatusNotice(
        `Alcanzaste el máximo disponible (${activeVariant.stock}) de ${zoomedProduct.name}.`
      );
    }
  }, [
    activeVariant,
    activeVariantLabel,
    addItem,
    isAtStockLimit,
    isOutOfStock,
    zoomedProduct,
  ]);

  // Silent desktop shortcuts (never printed in UI; automatically muted inside inputs/notes)
  useHotkeys([
    {
      key: "ArrowLeft",
      enabled: Boolean(zoomedProduct) && !isDrawerOpen && products.length > 1,
      handler: () => stepZoom(-1),
    },
    {
      key: "ArrowRight",
      enabled: Boolean(zoomedProduct) && !isDrawerOpen && products.length > 1,
      handler: () => stepZoom(1),
    },
    {
      key: "a",
      enabled:
        Boolean(zoomedProduct) &&
        !isDrawerOpen &&
        !isOutOfStock &&
        !isAtStockLimit,
      handler: handleAddZoomedToBag,
    },
  ]);

  return (
    <AdaptiveSheet
      isOpen={Boolean(zoomedProduct)}
      onClose={closeSheet}
      desktopMode="modal"
      maxWidthClass="max-w-5xl lg:max-w-6xl"
      ariaLabelledBy="vitrina-zoom-title"
      surfaceClassName="bg-[var(--surface-obsidian)] text-[var(--text-on-dark)]"
      zIndexClass="z-50"
    >
      {zoomedProduct ? (
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <div
            aria-hidden="true"
            className="vitrine-stage-spill pointer-events-none absolute inset-0"
          />

          <div role="status" aria-live="polite" className="sr-only">
            {statusNotice}
          </div>

          {/* Header Bar */}
          <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-on-dark)] bg-[var(--surface-obsidian)] px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={closeSheet}
              className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[var(--border-on-dark)] bg-white/5 px-4 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:border-[var(--color-cta-primary)] lg:min-h-11"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver a vitrina</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="hidden font-mono text-xs text-[var(--text-muted-on-dark)] tabular-nums sm:inline">
                PIEZA {String(zoomedIndex + 1).padStart(2, "0")} /{" "}
                {String(products.length).padStart(2, "0")}
              </span>

              <button
                type="button"
                onClick={() => {
                  closeSheet();
                  openDrawer();
                }}
                aria-label={`Abrir bolsa (${totalCount})`}
                className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[var(--border-on-dark)] bg-white/5 px-4 text-xs font-semibold text-[var(--text-on-dark)] tabular-nums transition-colors hover:border-[var(--color-cta-primary)] lg:min-h-11"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Bolsa ({totalCount})</span>
              </button>

              <ShortcutTooltip label="Cerrar vitrina" shortcut="Esc">
                <button
                  type="button"
                  onClick={closeSheet}
                  aria-label="Cerrar vista de detalle"
                  className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-white/5 text-[var(--text-on-dark)] transition-colors hover:bg-[var(--text-on-dark)] hover:text-[var(--surface-obsidian)] lg:h-11 lg:w-11"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </ShortcutTooltip>
            </div>
          </div>

          {/* Scrollable Chameleon Stage Body: Mobile stacks Photo FIRST; Tablet/Desktop Split View */}
          <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-6">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-6 md:grid-cols-12 md:gap-8">
              {/* Left / Top Stage Column: Protagonist Photography + Illuminated Shelf Pedestal */}
              <div className="flex flex-col items-center md:sticky md:top-0 md:col-span-6">
                <div className="flex w-full items-center gap-3">
                  {prevProduct ? (
                    <ShortcutTooltip
                      label={`Anterior: ${prevProduct.name}`}
                      shortcut="←"
                      placement="top"
                    >
                      <button
                        type="button"
                        onClick={() => stepZoom(-1)}
                        aria-label={`Ver pieza anterior: ${prevProduct.name}`}
                        className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-white/5 text-[var(--text-on-dark)] transition-colors hover:border-[var(--color-cta-primary)] hover:text-[var(--text-accent-on-dark)] lg:inline-flex"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </ShortcutTooltip>
                  ) : null}

                  <div className="min-w-0 flex-1">
                    <ProductGallery
                      gallery={zoomedProduct.gallery}
                      selectedVariantId={activeVariant?.id ?? null}
                      badge={zoomedProduct.badge}
                      isPrimaryAboveFold
                      sizes="(max-width: 768px) 92vw, 460px"
                    />
                    <div
                      aria-hidden="true"
                      className="mt-2.5 flex w-full flex-col items-center"
                    >
                      <div className="h-2.5 w-full rounded-sm border border-[var(--color-cta-primary)]/50 bg-gradient-to-b from-white/25 via-white/10 to-white/5" />
                      <div className="vitrine-shelf-glow h-5 w-[90%] rounded-b-full opacity-90" />
                    </div>
                  </div>

                  {nextProduct ? (
                    <ShortcutTooltip
                      label={`Siguiente: ${nextProduct.name}`}
                      shortcut="→"
                      placement="top"
                    >
                      <button
                        type="button"
                        onClick={() => stepZoom(1)}
                        aria-label={`Ver siguiente pieza: ${nextProduct.name}`}
                        className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-white/5 text-[var(--text-on-dark)] transition-colors hover:border-[var(--color-cta-primary)] hover:text-[var(--text-accent-on-dark)] lg:inline-flex"
                      >
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </ShortcutTooltip>
                  ) : null}
                </div>

                {/* Mobile & Tablet Stepper Controls (zero shortcut text) */}
                {products.length > 1 ? (
                  <div className="mt-3 flex w-full items-center justify-between gap-2 lg:hidden">
                    <button
                      type="button"
                      onClick={() => stepZoom(-1)}
                      className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full border border-[var(--border-on-dark)] bg-white/5 px-3 text-xs font-semibold text-[var(--text-on-dark)]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="truncate">
                        {prevProduct?.name ?? "Anterior"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => stepZoom(1)}
                      className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full border border-[var(--border-on-dark)] bg-white/5 px-3 text-xs font-semibold text-[var(--text-on-dark)]"
                    >
                      <span className="truncate">
                        {nextProduct?.name ?? "Siguiente"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>

              {/* Right / Lower Detail & Purchase Column */}
              <div className="flex flex-col gap-5 rounded-2xl border border-[var(--border-on-dark)] bg-[var(--surface-obsidian-elevated)] p-5 sm:p-6 md:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs tracking-wider text-[var(--text-accent-on-dark)] uppercase">
                    <span>
                      UNIDAD {String(zoomedIndex + 1).padStart(2, "0")}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{zoomedProduct.origin}</span>
                  </div>

                  <h2
                    id="vitrina-zoom-title"
                    className="mt-2 font-display text-2xl leading-[1.02] font-bold tracking-[-0.03em] text-[var(--text-on-dark)] sm:text-4xl"
                  >
                    {zoomedProduct.name}
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary-on-dark)]">
                    {zoomedProduct.material} · {zoomedProduct.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-on-dark)] py-4">
                  <PriceTag
                    priceCents={zoomedProduct.price_cents}
                    compareAtCents={zoomedProduct.compare_at_cents}
                    size="lg"
                    tone="dark"
                  />

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
                      isOutOfStock
                        ? "bg-[var(--badge-oos-bg)] text-[var(--badge-oos-text)]"
                        : isLowStock && activeVariant
                          ? "bg-[var(--color-cta-primary)]/20 text-[var(--text-accent-on-dark)]"
                          : "bg-white/10 text-[var(--text-on-dark)]"
                    }`}
                  >
                    {isOutOfStock
                      ? "Agotado"
                      : isLowStock && activeVariant
                        ? `Últimas ${activeVariant.stock} uds.`
                        : `${activeVariant?.stock ?? 0} disponibles`}
                  </span>
                </div>

                {/* Variant Picker */}
                <div>
                  <p className="mb-2.5 text-xs font-medium text-[var(--text-muted-on-dark)]">
                    Variante:{" "}
                    <span className="font-semibold text-[var(--text-on-dark)]">
                      {activeVariantLabel}
                      {activeVariant?.color_name &&
                      activeVariant.color_name !== activeVariantLabel
                        ? ` · ${activeVariant.color_name}`
                        : ""}
                    </span>
                  </p>
                  <VariantSelector
                    variants={zoomedProduct.variants}
                    selectedVariant={activeVariant ?? null}
                    onSelect={handleSelectVariant}
                    tone="dark"
                    productName={zoomedProduct.name}
                  />
                  <SizeGuideBox product={zoomedProduct} tone="dark" />
                </div>

                {/* Optional Customization Note (automatically silences useHotkeys) */}
                <div>
                  <label
                    htmlFor="vitrina-order-note"
                    className="block text-xs font-medium text-[var(--text-muted-on-dark)]"
                  >
                    Nota o personalización para tu pedido (opcional)
                  </label>
                  <input
                    id="vitrina-order-note"
                    name="vitrina_order_note"
                    type="text"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    data-hotkey-ignore="true"
                    maxLength={160}
                    placeholder="Ej. Empaque para regalo o talla preferida..."
                    className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-on-dark)] bg-white/5 px-3.5 text-sm text-[var(--text-on-dark)] placeholder:text-[var(--text-muted-on-dark)]/75 focus:border-[var(--color-cta-primary)] focus:outline-none lg:min-h-11"
                  />
                </div>

                {/* Tablet / Desktop Primary Actions (hidden on < 768px since Sticky Thumb Bar owns it) */}
                <div className="hidden flex-col gap-2.5 md:flex">
                  {isOutOfStock && fallbackVariant ? (
                    <button
                      type="button"
                      onClick={() => handleSelectVariant(fallbackVariant)}
                      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-sm font-semibold text-[var(--text-on-dark)] transition-colors hover:border-[var(--color-cta-primary)]"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>Cambiar a {fallbackLabel} disponible</span>
                    </button>
                  ) : allVariantsSoldOut ? (
                    <a
                      href={`https://wa.me/51936081881?text=${encodeURIComponent(
                        `Hola Danilore Store, deseo que me avisen cuando vuelva "${zoomedProduct.name}" de Vitrina.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-sm font-semibold text-[var(--text-on-dark)]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Avísame por WhatsApp cuando vuelva</span>
                    </a>
                  ) : qtyInBagForVariant > 0 && activeVariant ? (
                    <div className="flex items-center gap-3">
                      <QuantityStepper
                        tone="dark"
                        quantity={qtyInBagForVariant}
                        maxStock={activeVariant.stock}
                        itemName={zoomedProduct.name}
                        onDecrement={() => updateQuantity(activeVariant.id, -1)}
                        onIncrement={() => updateQuantity(activeVariant.id, 1)}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          closeSheet();
                          openDrawer();
                        }}
                        className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 text-sm font-semibold text-[var(--color-cta-primary-ink)] tabular-nums transition-colors hover:bg-[var(--color-cta-primary-hover)]"
                      >
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>Ver bolsa ({totalCount})</span>
                      </button>
                    </div>
                  ) : (
                    <ShortcutTooltip label="Agregar a la bolsa" shortcut="A">
                      <button
                        type="button"
                        onClick={handleAddZoomedToBag}
                        disabled={isOutOfStock || isAtStockLimit}
                        className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${
                          isOutOfStock || isAtStockLimit
                            ? "cursor-not-allowed bg-white/10 text-[var(--text-muted-on-dark)]"
                            : justAddedId === zoomedProduct.id
                              ? "cursor-pointer bg-[var(--text-on-dark)] text-[var(--surface-obsidian)]"
                              : "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] hover:bg-[var(--color-cta-primary-hover)]"
                        }`}
                      >
                        {justAddedId === zoomedProduct.id ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>Agregado a tu bolsa</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Agregar · {activeVariantLabel}</span>
                          </>
                        )}
                      </button>
                    </ShortcutTooltip>
                  )}

                  <Link
                    href={`/producto/${zoomedProduct.slug}${
                      activeVariant
                        ? `?variante=${encodeURIComponent(activeVariant.id)}`
                        : ""
                    }`}
                    onClick={closeSheet}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border-on-dark)] px-4 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:border-[var(--color-cta-primary)]"
                  >
                    <span>Ver ficha completa</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {/* Trust & WhatsApp Channel */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-on-dark)] pt-3 text-xs">
                  <a
                    href={`https://wa.me/51936081881?text=${encodeURIComponent(
                      `Hola Danilore Store, deseo consultar sobre "${zoomedProduct.name}" (${activeVariantLabel}) en Vitrina - ${formatPEN(zoomedProduct.price_cents)}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 font-mono text-[var(--text-accent-on-dark)] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp: +51 936 081 881</span>
                  </a>
                  <span className="text-[var(--text-muted-on-dark)]">
                    Envíos a todo el Perú · Cambios 7 días
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Sticky Thumb-Zone Conversion Bar with Safe-Area Support */}
          <div className="safe-bottom-pad relative z-20 shrink-0 border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian-soft)] px-4 pt-3 md:hidden">
            <div className="flex items-center gap-2.5">
              {isOutOfStock && fallbackVariant ? (
                <button
                  type="button"
                  onClick={() => handleSelectVariant(fallbackVariant)}
                  className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-semibold text-[var(--text-on-dark)]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cambiar a {fallbackLabel}</span>
                </button>
              ) : allVariantsSoldOut ? (
                <a
                  href={`https://wa.me/51936081881?text=${encodeURIComponent(
                    `Hola Danilore Store, avísame cuando vuelva "${zoomedProduct.name}".`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-semibold text-[var(--text-on-dark)]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Avísame por WhatsApp</span>
                </a>
              ) : qtyInBagForVariant > 0 && activeVariant ? (
                <>
                  <QuantityStepper
                    tone="dark"
                    quantity={qtyInBagForVariant}
                    maxStock={activeVariant.stock}
                    itemName={zoomedProduct.name}
                    onDecrement={() => updateQuantity(activeVariant.id, -1)}
                    onIncrement={() => updateQuantity(activeVariant.id, 1)}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      closeSheet();
                      openDrawer();
                    }}
                    className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full bg-[var(--color-cta-primary)] px-4 text-xs font-semibold text-[var(--color-cta-primary-ink)] tabular-nums"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Ver bolsa ({totalCount})</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleAddZoomedToBag}
                  disabled={isOutOfStock || isAtStockLimit}
                  className={`inline-flex min-h-12 flex-1 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold ${
                    isOutOfStock || isAtStockLimit
                      ? "cursor-not-allowed bg-white/10 text-[var(--text-muted-on-dark)]"
                      : justAddedId === zoomedProduct.id
                        ? "cursor-pointer bg-[var(--text-on-dark)] text-[var(--surface-obsidian)]"
                        : "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                  }`}
                >
                  {justAddedId === zoomedProduct.id ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Agregado</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Agregar · {activeVariantLabel}</span>
                    </>
                  )}
                </button>
              )}

              <Link
                href={`/producto/${zoomedProduct.slug}${
                  activeVariant
                    ? `?variante=${encodeURIComponent(activeVariant.id)}`
                    : ""
                }`}
                onClick={closeSheet}
                aria-label={`Ver ficha completa de ${zoomedProduct.name}`}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1 rounded-full border border-[var(--border-on-dark)] px-3.5 text-xs font-semibold text-[var(--text-on-dark)]"
              >
                <span>Ficha</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </AdaptiveSheet>
  );
}
