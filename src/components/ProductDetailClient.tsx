"use client";

import {
  Check,
  ChevronLeft,
  ChevronUp,
  Layers,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Navbar } from "@/components/Navbar";
import { ProductGallery } from "@/components/ProductGallery";
import { SiteFooter } from "@/components/SiteFooter";
import { AdaptiveSheet } from "@/components/ui/AdaptiveSheet";
import { PriceTag } from "@/components/ui/PriceTag";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { SizeGuideBox } from "@/components/ui/SizeGuideBox";
import { VariantSelector } from "@/components/ui/VariantSelector";
import { useCart } from "@/context/cart-context";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN } from "@/lib/format";
import { evaluateSingleProductShipping } from "@/lib/shipping";
import type {
  HeroLook,
  ProductVariantRow,
  ProductWithDetails,
} from "@/types/database";

interface ProductDetailClientProps {
  product: ProductWithDetails;
  initialVariantId?: string;
  standLook: HeroLook | null;
  standCompanions: ProductWithDetails[];
  categoryPeers: ProductWithDetails[];
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function ProductDetailClient({
  product,
  initialVariantId,
  standLook,
  standCompanions,
  categoryPeers,
}: ProductDetailClientProps) {
  const {
    items,
    orderNote,
    setOrderNote,
    totalCount,
    isDrawerOpen,
    addItem,
    addBundle,
    openDrawer,
  } = useCart();
  const { canHoverFine } = usePointerCapabilities();
  const [, startTransition] = useTransition();

  const initialVariant =
    product.variants.find((v) => v.id === initialVariantId) ??
    product.variants.find((v) => v.is_default && v.stock > 0) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0] ??
    null;

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariantRow | null>(initialVariant);
  const [quantity, setQuantity] = useState(1);
  const [activeInfoTab, setActiveInfoTab] = useState<"details" | "shipping">(
    "details"
  );
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [bundleNotice, setBundleNotice] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState("");
  const addTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addTimerRef.current !== null) window.clearTimeout(addTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleSelectVariant = (variant: ProductVariantRow) => {
    startTransition(() => {
      setSelectedVariant(variant);
      setQuantity(1);
    });
    const params = new URLSearchParams(window.location.search);
    params.set("variante", variant.id);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${params.toString()}`
    );
  };

  const isOutOfStock = !selectedVariant || selectedVariant.stock <= 0;
  const fallbackAvailableVariant =
    product.variants.find(
      (v) => v.id !== selectedVariant?.id && v.stock > 0
    ) ?? null;
  const allVariantsSoldOut = product.variants.every((v) => v.stock <= 0);

  const isLowStock =
    !isOutOfStock && selectedVariant !== null && selectedVariant.stock <= 3;
  const inBagForVariant = selectedVariant
    ? (items.find((i) => i.variant.id === selectedVariant.id)?.quantity ?? 0)
    : 0;
  const remainingStock = selectedVariant
    ? Math.max(0, selectedVariant.stock - inBagForVariant)
    : 0;
  const isAtStockLimit =
    !isOutOfStock && selectedVariant !== null && remainingStock <= 0;

  const effectiveQty = Math.min(quantity, Math.max(1, remainingStock));

  const handleAdd = () => {
    if (!selectedVariant || isOutOfStock || isAtStockLimit) {
      setLiveStatus(
        isOutOfStock
          ? "Sin stock disponible para esta variante."
          : `Stock máximo alcanzado (${selectedVariant?.stock ?? 0}).`
      );
      return;
    }
    const result = addItem(product, selectedVariant, false, effectiveQty);
    if (!result.added) return;
    setAdded(true);
    setQuantity(1);
    setLiveStatus(
      `${effectiveQty}× ${product.name} (${selectedVariant.label}) agregado a tu bolsa.`
    );
    if (addTimerRef.current !== null) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setAdded(false), 1600);
  };

  // Silent desktop shortcut: "A" adds selected variant & quantity to bag
  useHotkeys([
    {
      key: "a",
      enabled:
        !isDrawerOpen && !isMobileSheetOpen && !isOutOfStock && !isAtStockLimit,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        handleAdd();
      },
    },
  ]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.name} | Danilore Store`,
          text: product.description,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopyError(false);
      setCopiedLink(true);
      setLiveStatus("Enlace del producto copiado al portapapeles.");
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopyError(false);
        setCopiedLink(true);
        setLiveStatus("Enlace del producto copiado al portapapeles.");
        if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedLink(false), 1800);
      } catch {
        setCopyError(true);
        setLiveStatus("No se pudo copiar; copia la barra de dirección.");
        if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopyError(false), 2400);
      }
    }
  };

  const standAllProducts = standLook ? [product, ...standCompanions] : [];
  const shippingEst = evaluateSingleProductShipping(product);

  const whatsappDirectHref = `https://wa.me/51936081881?text=${encodeURIComponent(
    `Hola Danilore Store, deseo pedir o consultar sobre "${product.name}"${selectedVariant ? ` (${selectedVariant.label})` : ""} × ${effectiveQty} — ${formatPEN(product.price_cents * effectiveQty)}.`
  )}`;

  const whatsappRestockHref = `https://wa.me/51936081881?text=${encodeURIComponent(
    `Hola Danilore Store, deseo que me avisen cuando vuelva "${product.name}".`
  )}`;

  return (
    <div className="min-h-screen bg-[var(--surface-page)] text-[var(--text-primary)]">
      <div role="status" aria-live="polite" className="sr-only">
        {liveStatus}
      </div>

      <Navbar />

      <main className="pb-28 md:pb-16">
        {/* Top Light-First Showcase Band (matching magic-moments continuity) */}
        <section className="border-b border-[var(--border-subtle)] bg-[var(--surface-tint)] pt-24 pb-12 text-[var(--text-primary)] sm:pb-16 md:pt-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            {/* Breadcrumb & Share Action */}
            <nav
              aria-label="Ruta de navegación"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/catalogo"
                  className="inline-flex min-h-11 items-center gap-1.5 font-medium text-[var(--text-primary)] hover:text-[var(--text-accent-accessible)]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Catálogo</span>
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                  href={`/catalogo?categoria=${encodeURIComponent(product.category.slug)}`}
                  className="inline-flex min-h-11 items-center hover:text-[var(--text-accent-accessible)]"
                >
                  {product.category.name}
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[var(--text-accent-accessible)]">
                  {product.name}
                </span>
              </div>

              <ShortcutTooltip label="Compartir enlace del producto">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] shadow-sm transition-colors hover:border-[var(--color-cta-primary)]"
                >
                  {copiedLink ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-[var(--text-accent-accessible)]"
                        aria-hidden="true"
                      />
                      <span>¡Enlace copiado!</span>
                    </>
                  ) : copyError ? (
                    <span role="alert" className="text-[var(--text-accent-accessible)]">
                      No se pudo copiar
                    </span>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Compartir</span>
                    </>
                  )}
                </button>
              </ShortcutTooltip>
            </nav>

            {/* Split View on Tablet/Desktop */}
            <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12 md:gap-10 lg:gap-12">
              <div className="md:sticky md:top-24 md:col-span-6">
                <ProductGallery
                  gallery={product.gallery}
                  selectedVariantId={selectedVariant?.id ?? null}
                  badge={product.badge}
                  productName={product.name}
                  tone="light"
                  isPrimaryAboveFold
                  enableGlobalHotkeys
                />
              </div>

              <div className="flex flex-col justify-between gap-5 md:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <span className="rounded-full bg-[var(--surface-elevated)] px-3 py-1 font-semibold text-[var(--text-accent-accessible)]">
                      {product.category.name}
                    </span>
                    <span className="tabular-nums">
                      SKU: {selectedVariant?.sku ?? "—"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] tabular-nums">
                      <Package
                        className="h-3.5 w-3.5 text-[var(--text-accent-accessible)]"
                        aria-hidden="true"
                      />
                      {isOutOfStock
                        ? "Agotado"
                        : isLowStock && selectedVariant
                          ? `Últimas ${selectedVariant.stock} uds.`
                          : `${selectedVariant?.stock ?? 0} disp.`}
                    </span>
                    {inBagForVariant > 0 ? (
                      <button
                        type="button"
                        onClick={openDrawer}
                        className="inline-flex min-h-8 cursor-pointer items-center rounded-full bg-[var(--color-cta-primary)] px-3 text-xs font-semibold text-[var(--color-cta-primary-ink)] tabular-nums hover:bg-[var(--color-cta-primary-hover)]"
                      >
                        En bolsa · {inBagForVariant}
                      </button>
                    ) : null}
                  </div>

                  <h1 className="mt-3 font-display text-3xl leading-[1.02] font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl xl:text-5xl">
                    {product.name}
                  </h1>

                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    {product.subtitle}
                  </p>

                  <div className="mt-4">
                    <PriceTag
                      priceCents={product.price_cents}
                      compareAtCents={product.compare_at_cents}
                      size="lg"
                      tone="light"
                    />
                  </div>

                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {product.description}
                  </p>

                  {/* Variant Picker + Size/Measure Guide */}
                  <div className="mt-5">
                    <p className="mb-2.5 text-xs font-medium text-[var(--text-secondary)]">
                      Variante:{" "}
                      <span className="font-semibold text-[var(--text-primary)]">
                        {selectedVariant?.label} · {selectedVariant?.color_name}
                      </span>
                    </p>
                    <VariantSelector
                      variants={product.variants}
                      selectedVariant={selectedVariant}
                      onSelect={handleSelectVariant}
                      tone="light"
                      productName={product.name}
                    />
                    <SizeGuideBox product={product} tone="light" />
                  </div>

                  {/* Order-wide Note */}
                  <div className="mt-5">
                    <label
                      htmlFor="pdp-order-note"
                      className="block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Nota general del pedido (opcional)
                    </label>
                    <input
                      id="pdp-order-note"
                      name="pdp_order_note"
                      type="text"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      data-hotkey-ignore="true"
                      maxLength={160}
                      placeholder="Ej. Empaque para regalo o referencia de entrega..."
                      className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/75 focus:border-[var(--color-cta-primary)] sm:text-sm lg:min-h-11"
                    />
                  </div>
                </div>

                {/* Primary Purchase Controls with Pre-Add QuantityStepper */}
                <div className="flex flex-col gap-3">
                  {isOutOfStock && fallbackAvailableVariant ? (
                    <button
                      type="button"
                      onClick={() => handleSelectVariant(fallbackAvailableVariant)}
                      className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] py-3.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>
                        Cambiar a {fallbackAvailableVariant.label} disponible
                      </span>
                    </button>
                  ) : allVariantsSoldOut ? (
                    <a
                      href={whatsappRestockHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-whatsapp)] py-3.5 text-sm font-semibold text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Avísame por WhatsApp cuando vuelva</span>
                    </a>
                  ) : isAtStockLimit ? (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={openDrawer}
                        className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 text-sm font-semibold text-[var(--color-cta-primary-ink)] tabular-nums hover:bg-[var(--color-cta-primary-hover)]"
                      >
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>
                          Máx. {selectedVariant?.stock} en bolsa · Ver bolsa (
                          {totalCount})
                        </span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <QuantityStepper
                        tone="light"
                        quantity={effectiveQty}
                        maxStock={remainingStock}
                        itemName={product.name}
                        onDecrement={() =>
                          setQuantity((q) => Math.max(1, q - 1))
                        }
                        onIncrement={() =>
                          setQuantity((q) => Math.min(remainingStock, q + 1))
                        }
                      />

                      <ShortcutTooltip label="Agregar a la bolsa" shortcut="A">
                        <motion.button
                          type="button"
                          onClick={handleAdd}
                          whileTap={{ scale: 0.97 }}
                          transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                          className={`inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors duration-200 ${
                            added
                              ? "bg-[var(--color-whatsapp)] text-[var(--color-whatsapp-ink)]"
                              : "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] hover:bg-[var(--color-cta-primary-hover)]"
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
                              <span>Agregado a tu bolsa</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" aria-hidden="true" />
                              <span>
                                Agregar ·{" "}
                                {formatPEN(product.price_cents * effectiveQty)}
                              </span>
                            </>
                          )}
                        </motion.button>
                      </ShortcutTooltip>
                    </div>
                  )}

                  {totalCount > 0 && !isAtStockLimit ? (
                    <button
                      type="button"
                      onClick={openDrawer}
                      className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] tabular-nums lg:min-h-11"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ver bolsa ({totalCount})</span>
                    </button>
                  ) : null}

                  <a
                    href={whatsappDirectHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--color-whatsapp)] px-5 text-sm font-semibold text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)] lg:min-h-11"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Pedir o consultar por WhatsApp</span>
                  </a>

                  {/* Light Trust Badges */}
                  <ul
                    aria-label="Beneficios y métodos de pago"
                    className="mt-1 grid grid-cols-1 gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3.5 text-xs text-[var(--text-secondary)] sm:grid-cols-3"
                  >
                    <li className="flex items-center gap-2">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[var(--text-accent-accessible)]"
                        aria-hidden="true"
                      />
                      <span>Yape · Plin · Tarjeta</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Truck
                        className="h-4 w-4 shrink-0 text-[var(--text-accent-accessible)]"
                        aria-hidden="true"
                      />
                      <span>
                        {shippingEst.priceCents !== null
                          ? `Shalom ${shippingEst.tier} · ${formatPEN(shippingEst.priceCents)}`
                          : "Envíos Shalom a todo el Perú"}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <RefreshCw
                        className="h-4 w-4 shrink-0 text-[var(--text-accent-accessible)]"
                        aria-hidden="true"
                      />
                      <Link
                        href="/cambios-y-devoluciones"
                        className="underline hover:text-[var(--text-primary)]"
                      >
                        Cambios 7 días
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Structured Product Details & Shalom Shipping Tabs */}
        <section
          aria-label="Especificaciones y envío"
          className="border-b border-[var(--border-subtle)] bg-[var(--surface-page)] py-10 sm:py-12"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div
              role="tablist"
              aria-label="Información del producto"
              className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeInfoTab === "details"}
                onClick={() => setActiveInfoTab("details")}
                className={`min-h-11 cursor-pointer rounded-full px-5 text-xs font-semibold transition-colors ${
                  activeInfoTab === "details"
                    ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Detalles y materiales
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeInfoTab === "shipping"}
                onClick={() => setActiveInfoTab("shipping")}
                className={`min-h-11 cursor-pointer rounded-full px-5 text-xs font-semibold transition-colors ${
                  activeInfoTab === "shipping"
                    ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Envío Shalom y cambios
              </button>
            </div>

            {activeInfoTab === "details" ? (
              <dl className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium text-[var(--text-secondary)]">
                    Material principal
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--text-primary)]">
                    {product.material}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[var(--text-secondary)]">
                    Línea / Edición
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--text-primary)]">
                    {product.origin}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[var(--text-secondary)]">
                    Dimensiones y peso de envío
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--text-primary)] tabular-nums">
                    {product.dimensions_cm.length} ×{" "}
                    {product.dimensions_cm.width} ×{" "}
                    {product.dimensions_cm.height} cm · {product.weight_grams} g
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 text-sm sm:grid-cols-2">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Despacho nacional vía Shalom
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {shippingEst.priceCents !== null
                      ? `Este producto por unidad entra en ${shippingEst.tierLabel} (${formatPEN(shippingEst.priceCents)} referencial agencia a agencia). Plazo estimado: 2 a 4 días hábiles.`
                      : "Calculado automáticamente en tu bolsa según el peso y volumen total (desde S/ 8.00 en Paquete XXS)."}
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Garantía de cambio en 7 días
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Tienes 7 días calendario desde la recepción para cambiar
                    medida o variante en stock, o reposición al 100% ante fallas
                    de fábrica.{" "}
                    <Link
                      href="/cambios-y-devoluciones"
                      className="font-semibold text-[var(--text-accent-accessible)] underline"
                    >
                      Ver condiciones
                    </Link>
                    .
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Matching Combo Companions */}
        {standLook && standCompanions.length > 0 ? (
          <section className="border-b border-[var(--border-subtle)] bg-[var(--surface-tint)]/55 py-12 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                    Completa el combo · {standLook.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    Lleva los {standAllProducts.length} productos de este combo y
                    obtén {standLook.bundle_discount_percent}% de descuento
                    automático en tu bolsa.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/#combos"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--color-cta-primary)] lg:min-h-11"
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ver combos (−10%)</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      const { addedCount, skippedCount } =
                        addBundle(standAllProducts);
                      if (addedCount === 0) {
                        setBundleNotice(
                          "Todos los productos de este combo ya están en su stock máximo."
                        );
                        setLiveStatus(
                          "Todos los productos del combo ya están en tu bolsa."
                        );
                      } else if (skippedCount > 0) {
                        setBundleNotice(
                          `Se agregaron ${addedCount} productos (${skippedCount} en stock máximo).`
                        );
                      } else {
                        setBundleNotice(null);
                      }
                    }}
                    className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 text-xs font-semibold text-[var(--color-cta-primary-ink)] hover:bg-[var(--color-cta-primary-hover)] lg:min-h-11"
                  >
                    <span>
                      Agregar combo (−{standLook.bundle_discount_percent}%)
                    </span>
                  </button>
                </div>
              </div>

              {bundleNotice ? (
                <p className="mb-4 text-xs font-semibold text-[var(--text-accent-accessible)]">
                  {bundleNotice}
                </p>
              ) : null}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {standCompanions.map((peer) => (
                  <article
                    key={peer.id}
                    className="group flex flex-col rounded-[calc(var(--radius-card)+0.25rem)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3 shadow-[var(--shadow-card)] transition-shadow hover:shadow-md"
                  >
                    <Link
                      href={`/producto/${peer.slug}`}
                      className="flex flex-1 flex-col"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-tint)]">
                        <Image
                          src={peer.image_url}
                          alt={peer.image_alt}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className={`studio-photo-adapt object-cover ${
                            canHoverFine
                              ? "transition-transform duration-500 group-hover:scale-[1.04]"
                              : ""
                          }`}
                        />
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-2 px-1">
                        <h3 className="font-display text-base font-bold text-[var(--text-primary)] group-hover:underline">
                          {peer.name}
                        </h3>
                        <PriceTag
                          priceCents={peer.price_cents}
                          compareAtCents={peer.compare_at_cents}
                          size="sm"
                          align="right"
                        />
                      </div>
                      <p className="mt-1 px-1 pb-1 text-xs text-[var(--text-secondary)]">
                        {peer.subtitle}
                      </p>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* More Curated Products */}
        {categoryPeers.length > 0 ? (
          <section className="bg-[var(--surface-page)] pt-12 sm:pt-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div className="mb-8 flex items-end justify-between gap-4">
                <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  También te puede interesar
                </h2>
                <Link
                  href="/catalogo"
                  className="text-xs font-semibold text-[var(--text-accent-accessible)] underline"
                >
                  Ver todo el catálogo
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {categoryPeers.map((peer) => (
                  <article
                    key={peer.id}
                    className="group flex flex-col rounded-[calc(var(--radius-card)+0.25rem)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3 shadow-[var(--shadow-card)] transition-shadow hover:shadow-md"
                  >
                    <Link
                      href={`/producto/${peer.slug}`}
                      className="flex flex-1 flex-col"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-tint)]">
                        <Image
                          src={peer.image_url}
                          alt={peer.image_alt}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="(max-width: 640px) 100vw, 25vw"
                          className={`studio-photo-adapt object-cover ${
                            canHoverFine
                              ? "transition-transform duration-500 group-hover:scale-[1.04]"
                              : ""
                          }`}
                        />
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-2 px-1">
                        <h3 className="font-display text-base font-bold text-[var(--text-primary)] group-hover:underline">
                          {peer.name}
                        </h3>
                        <PriceTag
                          priceCents={peer.price_cents}
                          compareAtCents={peer.compare_at_cents}
                          size="sm"
                          align="right"
                        />
                      </div>
                      <p className="mt-1 px-1 pb-1 text-xs text-[var(--text-secondary)]">
                        {peer.subtitle}
                      </p>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>

      {/* Mobile Sticky Bottom Action Bar (Deep Pine thumb-zone contrast) */}
      <div
        data-surface="obsidian"
        className="safe-bottom-pad fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian)] px-4 pt-3 text-[var(--text-on-dark)] shadow-[var(--shadow-sticky-bar)] md:hidden"
      >
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setIsMobileSheetOpen(true)}
            aria-label="Cambiar variante, cantidad o agregar nota"
            className="flex min-h-12 min-w-0 max-w-[44%] cursor-pointer touch-manipulation flex-col justify-center rounded-xl border border-white/20 bg-white/10 px-3 text-left"
          >
            <span className="inline-flex items-center gap-1 truncate text-xs text-[var(--text-secondary-on-dark)]">
              <span className="truncate">{selectedVariant?.label ?? "Única"}</span>
              <ChevronUp className="h-3 w-3 shrink-0" aria-hidden="true" />
            </span>
            <span className="font-display text-sm font-bold text-[var(--text-on-dark)] tabular-nums">
              {formatPEN(product.price_cents * effectiveQty)}
            </span>
          </button>

          {allVariantsSoldOut ? (
            <a
              href={whatsappRestockHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--color-whatsapp)] px-4 text-xs font-semibold text-[var(--color-whatsapp-ink)]"
            >
              <span>Avísame por WhatsApp</span>
            </a>
          ) : isAtStockLimit ? (
            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full bg-[var(--color-cta-primary)] px-4 text-xs font-semibold text-[var(--color-cta-primary-ink)] tabular-nums"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ver bolsa ({totalCount})</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAdd}
              className={`inline-flex min-h-12 flex-1 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${
                isOutOfStock
                  ? "cursor-not-allowed bg-white/15 text-[var(--text-muted-on-dark)]"
                  : added
                    ? "cursor-pointer bg-[var(--color-whatsapp)] text-[var(--color-whatsapp-ink)]"
                    : "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
              }`}
            >
              {isOutOfStock ? (
                <span>Agotado</span>
              ) : added ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Agregado</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Agregar ({effectiveQty})</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Light-First Mobile Bottom Sheet for Variant, Quantity & Note */}
      <AdaptiveSheet
        isOpen={isMobileSheetOpen}
        onClose={() => setIsMobileSheetOpen(false)}
        desktopMode="modal"
        ariaLabel="Opciones de variante, cantidad y nota"
        surfaceClassName="bg-[var(--surface-page)] text-[var(--text-primary)]"
        zIndexClass="z-50"
      >
        <div className="safe-bottom-pad flex flex-col gap-5 px-5 pt-2 pb-4">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <p className="font-display text-base font-bold text-[var(--text-primary)]">
                {product.name}
              </p>
              <PriceTag
                priceCents={product.price_cents}
                compareAtCents={product.compare_at_cents}
                size="sm"
                tone="light"
              />
            </div>
            <button
              type="button"
              onClick={() => setIsMobileSheetOpen(false)}
              aria-label="Cerrar selector de variante"
              className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-medium text-[var(--text-secondary)]">
              Variante:{" "}
              <span className="font-semibold text-[var(--text-primary)]">
                {selectedVariant?.label} · {selectedVariant?.color_name}
              </span>
            </p>
            <VariantSelector
              variants={product.variants}
              selectedVariant={selectedVariant}
              onSelect={handleSelectVariant}
              tone="light"
              productName={product.name}
            />
          </div>

          {!isOutOfStock && !isAtStockLimit ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Cantidad ({remainingStock} disp.)
              </span>
              <QuantityStepper
                tone="light"
                quantity={effectiveQty}
                maxStock={remainingStock}
                itemName={product.name}
                onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
                onIncrement={() =>
                  setQuantity((q) => Math.min(remainingStock, q + 1))
                }
              />
            </div>
          ) : null}

          <div>
            <label
              htmlFor="pdp-mobile-note"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Nota general del pedido (opcional)
            </label>
            <input
              id="pdp-mobile-note"
              name="pdp_mobile_note"
              type="text"
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              data-hotkey-ignore="true"
              maxLength={160}
              placeholder="Ej. Empaque para regalo o referencia..."
              className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/75 focus:ring-2 focus:ring-[var(--color-cta-primary)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setIsMobileSheetOpen(false)}
            className="min-h-12 w-full cursor-pointer touch-manipulation rounded-full bg-[var(--color-cta-primary)] text-sm font-semibold text-[var(--color-cta-primary-ink)]"
          >
            Confirmar selección
          </button>
        </div>
      </AdaptiveSheet>

      <SiteFooter />
    </div>
  );
}
