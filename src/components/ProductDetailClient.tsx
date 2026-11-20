"use client";

import {
  ArrowLeft,
  Check,
  ChevronUp,
  Copy,
  Layers,
  Package,
  Plus,
  RefreshCw,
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
import { VariantSelector } from "@/components/ui/VariantSelector";
import { useCart } from "@/context/cart-context";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN } from "@/lib/format";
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
    updateQuantity,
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
    ? items.find((i) => i.variant.id === selectedVariant.id)?.quantity ?? 0
    : 0;
  const isAtStockLimit =
    !isOutOfStock &&
    selectedVariant !== null &&
    inBagForVariant >= selectedVariant.stock;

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
    if (!result.added) return;
    setAdded(true);
    setLiveStatus(
      `${product.name} (${selectedVariant.label}) agregado a tu bolsa.`
    );
    if (addTimerRef.current !== null) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setAdded(false), 1200);
  };

  // Silent desktop shortcut: "A" adds selected variant to bag (silenced inside inputs/dialogs)
  useHotkeys([
    {
      key: "a",
      enabled: !isDrawerOpen && !isMobileSheetOpen && !isOutOfStock && !isAtStockLimit,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        handleAdd();
      },
    },
  ]);

  const handleCopyLink = async () => {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(url);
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
  };

  const standAllProducts = standLook
    ? [product, ...standCompanions]
    : [];

  return (
    <div className="min-h-screen bg-[var(--surface-page)] text-[var(--text-primary)]">
      <div role="status" aria-live="polite" className="sr-only">
        {liveStatus}
      </div>

      <Navbar />

      <main className="pb-28 md:pb-16">
        {/* Top Obsidian Showcase Band */}
        <section
          data-surface="obsidian"
          className="bg-[var(--surface-obsidian)] pt-24 pb-12 text-[var(--text-on-dark)] sm:pb-16 md:pt-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            {/* Breadcrumb */}
            <nav
              aria-label="Ruta de navegación"
              className="mb-8 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted-on-dark)]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/"
                  className="inline-flex min-h-12 items-center gap-1.5 text-[var(--text-on-dark)] hover:opacity-80 lg:min-h-11"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inicio</span>
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                  href={`/catalogo?categoria=${encodeURIComponent(product.category.slug)}`}
                  className="inline-flex min-h-12 items-center hover:text-[var(--text-on-dark)] lg:min-h-11"
                >
                  {product.category.name}
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-[var(--text-accent-on-dark)]">
                  {product.name}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[var(--border-on-dark)] bg-white/5 px-4 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:bg-white/12 lg:min-h-11"
              >
                {copiedLink ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-[var(--text-accent-on-dark)]"
                      aria-hidden="true"
                    />
                    <span>¡Enlace copiado!</span>
                  </>
                ) : copyError ? (
                  <span role="alert" className="text-[var(--text-accent-on-dark)]">
                    No se pudo copiar
                  </span>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiar enlace</span>
                  </>
                )}
              </button>
            </nav>

            {/* Split View on Tablet/Desktop */}
            <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12 md:gap-10 lg:items-center lg:gap-12">
              <div className="md:sticky md:top-24 md:col-span-6 lg:static">
                <ProductGallery
                  gallery={product.gallery}
                  selectedVariantId={selectedVariant?.id ?? null}
                  badge={product.badge}
                  isPrimaryAboveFold
                  enableGlobalHotkeys
                />
              </div>

              <div className="flex flex-col justify-between gap-6 md:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tracking-wider text-[var(--text-accent-on-dark)] uppercase">
                    <span>{product.category.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.origin}</span>
                    {inBagForVariant > 0 ? (
                      <button
                        type="button"
                        onClick={openDrawer}
                        className="cursor-pointer rounded-full bg-[var(--text-on-dark)] px-2.5 py-0.5 text-xs font-semibold tracking-normal text-[var(--surface-obsidian)] normal-case tabular-nums hover:opacity-90"
                      >
                        En tu bolsa · {inBagForVariant}
                      </button>
                    ) : null}
                  </div>

                  <h1 className="mt-3 font-display text-4xl leading-[0.95] font-bold tracking-[-0.04em] text-[var(--text-on-dark)] sm:text-5xl xl:text-6xl">
                    {product.name}
                  </h1>

                  <p className="mt-2 text-sm text-[var(--text-muted-on-dark)]">
                    {product.subtitle}
                  </p>

                  <div className="mt-5">
                    <PriceTag
                      priceCents={product.price_cents}
                      compareAtCents={product.compare_at_cents}
                      size="lg"
                      tone="dark"
                    />
                  </div>

                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary-on-dark)] sm:text-base">
                    {product.description}
                  </p>

                  <dl className="mt-6 space-y-3 border-y border-white/12 py-4 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--text-muted-on-dark)]">Material</dt>
                      <dd className="text-right font-medium text-[var(--text-on-dark)]">
                        {product.material}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--text-muted-on-dark)]">SKU</dt>
                      <dd className="font-medium text-[var(--text-on-dark)] tabular-nums">
                        {selectedVariant?.sku ?? "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--text-muted-on-dark)]">
                        Disponibilidad
                      </dt>
                      <dd className="inline-flex items-center gap-1.5 font-medium text-[var(--text-on-dark)] tabular-nums">
                        <Package
                          className="h-3.5 w-3.5 text-[var(--text-accent-on-dark)]"
                          aria-hidden="true"
                        />
                        <span
                          className={
                            isLowStock
                              ? "text-[var(--text-accent-on-dark)]"
                              : undefined
                          }
                        >
                          {isOutOfStock
                            ? "Agotado temporalmente"
                            : isLowStock && selectedVariant
                              ? `Últimas ${selectedVariant.stock} unidades en stock`
                              : `${selectedVariant?.stock ?? 0} unidades en stock`}
                        </span>
                      </dd>
                    </div>
                  </dl>

                  {/* Variant Picker */}
                  <div className="mt-5">
                    <p className="mb-3 text-xs font-medium text-[var(--text-muted-on-dark)]">
                      Variante:{" "}
                      <span className="font-semibold text-[var(--text-on-dark)]">
                        {selectedVariant?.label} · {selectedVariant?.color_name}
                      </span>
                    </p>
                    <VariantSelector
                      variants={product.variants}
                      selectedVariant={selectedVariant}
                      onSelect={handleSelectVariant}
                      tone="dark"
                      productName={product.name}
                    />
                    <details className="mt-3 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-xs">
                      <summary className="cursor-pointer font-medium text-[var(--text-on-dark)]">
                        Guía de tallas y medidas
                      </summary>
                      <p className="mt-2 leading-relaxed text-[var(--text-muted-on-dark)]">
                        Prendas con calce relajado urbano: S (pecho 96–100 cm), M
                        (102–106 cm), L (108–114 cm). Calzado en horma europea
                        estándar (EU 39–43); si estás entre dos tallas, elige la
                        superior. Cambios sin costo dentro de 14 días en Lima.
                      </p>
                    </details>
                  </div>

                  {/* Optional Customization / Gift Note (auto-silences hotkeys) */}
                  <div className="mt-5">
                    <label
                      htmlFor="pdp-order-note"
                      className="block text-xs font-medium text-[var(--text-muted-on-dark)]"
                    >
                      Nota o detalle para tu pedido (opcional)
                    </label>
                    <input
                      id="pdp-order-note"
                      type="text"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      data-hotkey-ignore="true"
                      maxLength={160}
                      placeholder="Ej. Empaque para regalo o referencia de entrega..."
                      className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-on-dark)] bg-white/5 px-3.5 text-sm text-[var(--text-on-dark)] placeholder:text-[var(--text-muted-on-dark)]/75 focus:border-[var(--color-cta-primary)] focus:outline-none lg:min-h-11"
                    />
                  </div>
                </div>

                {/* Primary Purchase Controls */}
                <div className="flex flex-col gap-2.5">
                  {isOutOfStock && fallbackAvailableVariant ? (
                    <button
                      type="button"
                      onClick={() => handleSelectVariant(fallbackAvailableVariant)}
                      className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 py-3.5 text-sm font-semibold text-[var(--text-on-dark)] transition-colors hover:border-[var(--color-cta-primary)]"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>
                        Cambiar a {fallbackAvailableVariant.label} disponible
                      </span>
                    </button>
                  ) : allVariantsSoldOut ? (
                    <a
                      href={`https://wa.me/51936081881?text=${encodeURIComponent(
                        `Hola Danilore Store, deseo que me avisen cuando vuelva "${product.name}".`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 py-3.5 text-sm font-semibold text-[var(--text-on-dark)]"
                    >
                      <span>Avísame por WhatsApp cuando vuelva</span>
                    </a>
                  ) : inBagForVariant > 0 && selectedVariant ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <QuantityStepper
                        tone="dark"
                        quantity={inBagForVariant}
                        maxStock={selectedVariant.stock}
                        itemName={product.name}
                        onDecrement={() => updateQuantity(selectedVariant.id, -1)}
                        onIncrement={() => updateQuantity(selectedVariant.id, 1)}
                      />
                      <button
                        type="button"
                        onClick={openDrawer}
                        className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)] tabular-nums"
                      >
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>Ver bolsa ({totalCount})</span>
                      </button>
                    </div>
                  ) : (
                    <ShortcutTooltip label="Agregar a la bolsa" shortcut="A">
                      <motion.button
                        type="button"
                        disabled={isOutOfStock || isAtStockLimit}
                        onClick={handleAdd}
                        whileTap={
                          isOutOfStock || isAtStockLimit
                            ? undefined
                            : { scale: 0.97 }
                        }
                        transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                        className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-semibold transition-colors duration-200 ${
                          isOutOfStock || isAtStockLimit
                            ? "cursor-not-allowed bg-white/10 text-[var(--text-muted-on-dark)]"
                            : added
                              ? "cursor-pointer bg-[var(--text-on-dark)] text-[var(--surface-obsidian)]"
                              : "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] hover:bg-[var(--color-cta-primary-hover)]"
                        }`}
                      >
                        {isAtStockLimit ? (
                          <span>
                            Stock máximo en bolsa ({selectedVariant?.stock})
                          </span>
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
                  )}

                  {totalCount > 0 && inBagForVariant === 0 ? (
                    <button
                      type="button"
                      onClick={openDrawer}
                      className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border-on-dark)] bg-white/5 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:bg-white/12 tabular-nums lg:min-h-11"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ver bolsa ({totalCount})</span>
                    </button>
                  ) : null}

                  <a
                    href={`https://wa.me/51936081881?text=${encodeURIComponent(
                      `Hola Danilore Store, deseo consultar sobre "${product.name}"${selectedVariant ? ` (${selectedVariant.label})` : ""} - ${formatPEN(product.price_cents)}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border-on-dark)] bg-white/5 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:bg-white/12 lg:min-h-11"
                  >
                    <span
                      className="h-2 w-2 animate-pulse rounded-full bg-emerald-500"
                      aria-hidden="true"
                    />
                    <span>Pedir o consultar por WhatsApp (+51 936 081 881)</span>
                  </a>

                  {/* Scannable CRO Trust Badges */}
                  <ul
                    aria-label="Beneficios y métodos de pago"
                    className="mt-2 grid grid-cols-1 gap-2 rounded-2xl border border-[var(--border-on-dark)] bg-white/5 p-3.5 text-xs text-[var(--text-secondary-on-dark)] sm:grid-cols-3"
                  >
                    <li className="flex items-center gap-2">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[var(--text-accent-on-dark)]"
                        aria-hidden="true"
                      />
                      <span>Yape · Plin · Tarjeta</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Truck
                        className="h-4 w-4 shrink-0 text-[var(--text-accent-on-dark)]"
                        aria-hidden="true"
                      />
                      <span>Lima 24–48 h</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <RefreshCw
                        className="h-4 w-4 shrink-0 text-[var(--text-accent-on-dark)]"
                        aria-hidden="true"
                      />
                      <Link
                        href="/cambios-y-devoluciones"
                        className="underline hover:text-[var(--text-on-dark)]"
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

        {/* Matching Stand Companions */}
        {standLook && standCompanions.length > 0 ? (
          <section className="border-b border-[var(--border-subtle)] bg-[var(--surface-page)] py-12 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                    Combina en {standLook.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    Lleva las {standAllProducts.length} piezas del stand y obtén{" "}
                    {standLook.bundle_discount_percent}% de descuento automático
                    en tu bolsa.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href={`/lookbook?look=${encodeURIComponent(standLook.id)}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--text-primary)] lg:min-h-11"
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ver escena en lookbook</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      const { addedCount, skippedCount } =
                        addBundle(standAllProducts);
                      if (addedCount === 0) {
                        setBundleNotice(
                          "Todas las piezas de este conjunto ya están en su stock máximo."
                        );
                        setLiveStatus(
                          "Todas las piezas del conjunto ya están en tu bolsa."
                        );
                      } else if (skippedCount > 0) {
                        setBundleNotice(
                          `Se agregaron ${addedCount} piezas (${skippedCount} en stock máximo).`
                        );
                      } else {
                        setBundleNotice(null);
                      }
                    }}
                    className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--color-cta-dark)] px-5 text-xs font-semibold text-[var(--color-cta-dark-ink)] hover:opacity-90 lg:min-h-11"
                  >
                    <span>
                      Agregar conjunto (-{standLook.bundle_discount_percent}%)
                    </span>
                  </button>
                </div>
              </div>

              {bundleNotice ? (
                <p className="mb-4 text-xs font-semibold text-[var(--text-accent-accessible)]">
                  {bundleNotice}
                </p>
              ) : null}

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {standCompanions.map((peer) => (
                  <article key={peer.id} className="group flex flex-col">
                    <Link href={`/producto/${peer.slug}`} className="flex flex-col">
                      <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-card)]">
                        <Image
                          src={peer.image_url}
                          alt={peer.image_alt}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className={`object-cover ${
                            canHoverFine
                              ? "transition-transform duration-500 group-hover:scale-[1.04]"
                              : ""
                          }`}
                        />
                      </div>
                      <div className="mx-4 mt-1.5 h-1 rounded-full bg-[var(--surface-shelf-ledge)]" />
                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[var(--text-primary)] group-hover:underline">
                          {peer.name}
                        </h3>
                        <PriceTag
                          priceCents={peer.price_cents}
                          compareAtCents={peer.compare_at_cents}
                          size="sm"
                          align="right"
                        />
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {peer.subtitle}
                      </p>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* More Curated Pieces */}
        {categoryPeers.length > 0 ? (
          <section className="bg-[var(--surface-page)] pt-12 sm:pt-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div className="mb-8 flex items-end justify-between gap-4">
                <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  Otras piezas en repisa
                </h2>
                <Link
                  href="/catalogo"
                  className="text-xs font-semibold text-[var(--text-accent-accessible)] underline"
                >
                  Ver todo el catálogo
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {categoryPeers.map((peer) => (
                  <article key={peer.id} className="group flex flex-col">
                    <Link href={`/producto/${peer.slug}`} className="flex flex-col">
                      <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-card)]">
                        <Image
                          src={peer.image_url}
                          alt={peer.image_alt}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="(max-width: 640px) 100vw, 25vw"
                          className={`object-cover ${
                            canHoverFine
                              ? "transition-transform duration-500 group-hover:scale-[1.04]"
                              : ""
                          }`}
                        />
                      </div>
                      <div className="mx-4 mt-1.5 h-1 rounded-full bg-[var(--surface-shelf-ledge)]" />
                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[var(--text-primary)] group-hover:underline">
                          {peer.name}
                        </h3>
                        <PriceTag
                          priceCents={peer.price_cents}
                          compareAtCents={peer.compare_at_cents}
                          size="sm"
                          align="right"
                        />
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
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

      {/* Mobile Sticky Bottom Action Bar with Variant Bottom Sheet Trigger */}
      <div className="safe-bottom-pad fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian)]/96 px-4 pt-3 text-[var(--text-on-dark)] backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setIsMobileSheetOpen(true)}
            aria-label="Cambiar variante o agregar nota"
            className="flex min-h-12 min-w-0 max-w-[44%] cursor-pointer touch-manipulation flex-col justify-center rounded-xl border border-white/15 bg-white/5 px-3 text-left"
          >
            <span className="inline-flex items-center gap-1 truncate text-xs text-[var(--text-muted-on-dark)]">
              <span className="truncate">{selectedVariant?.label ?? "Única"}</span>
              <ChevronUp className="h-3 w-3 shrink-0" aria-hidden="true" />
            </span>
            <span className="font-display text-sm font-bold text-[var(--text-on-dark)] tabular-nums">
              {formatPEN(product.price_cents)}
            </span>
          </button>

          {allVariantsSoldOut ? (
            <a
              href={`https://wa.me/51936081881?text=${encodeURIComponent(
                `Hola Danilore Store, deseo que me avisen cuando vuelva "${product.name}".`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-semibold text-[var(--text-on-dark)]"
            >
              <span>Avísame por WhatsApp</span>
            </a>
          ) : inBagForVariant > 0 && selectedVariant ? (
            <div className="flex flex-1 items-center justify-end gap-2">
              <QuantityStepper
                tone="dark"
                quantity={inBagForVariant}
                maxStock={selectedVariant.stock}
                itemName={product.name}
                onDecrement={() => updateQuantity(selectedVariant.id, -1)}
                onIncrement={() => updateQuantity(selectedVariant.id, 1)}
              />
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-[var(--color-cta-primary)] px-4 text-xs font-semibold text-[var(--color-cta-primary-ink)] tabular-nums"
              >
                Bolsa ({totalCount})
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock || isAtStockLimit}
              onClick={handleAdd}
              className={`inline-flex min-h-12 flex-1 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${
                isOutOfStock || isAtStockLimit
                  ? "cursor-not-allowed bg-white/10 text-[var(--text-muted-on-dark)]"
                  : added
                    ? "cursor-pointer bg-[var(--text-on-dark)] text-[var(--surface-obsidian)]"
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

      {/* Mobile Bottom Sheet for Variant Selection, Quantity & Personalization Note */}
      <AdaptiveSheet
        isOpen={isMobileSheetOpen}
        onClose={() => setIsMobileSheetOpen(false)}
        desktopMode="modal"
        ariaLabel="Opciones de variante y nota"
        surfaceClassName="bg-[var(--surface-obsidian)] text-[var(--text-on-dark)]"
        zIndexClass="z-50"
      >
        <div className="safe-bottom-pad flex flex-col gap-5 px-5 pt-2 pb-4">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-on-dark)] pb-3">
            <div>
              <p className="font-display text-base font-bold text-[var(--text-on-dark)]">
                {product.name}
              </p>
              <PriceTag
                priceCents={product.price_cents}
                compareAtCents={product.compare_at_cents}
                size="sm"
                tone="dark"
              />
            </div>
            <button
              type="button"
              onClick={() => setIsMobileSheetOpen(false)}
              aria-label="Cerrar selector de variante"
              className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-white/5 text-[var(--text-on-dark)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-medium text-[var(--text-muted-on-dark)]">
              Variante:{" "}
              <span className="font-semibold text-[var(--text-on-dark)]">
                {selectedVariant?.label} · {selectedVariant?.color_name}
              </span>
            </p>
            <VariantSelector
              variants={product.variants}
              selectedVariant={selectedVariant}
              onSelect={handleSelectVariant}
              tone="dark"
              productName={product.name}
            />
          </div>

          <div>
            <label
              htmlFor="pdp-mobile-note"
              className="block text-xs font-medium text-[var(--text-muted-on-dark)]"
            >
              Nota o personalización (opcional)
            </label>
            <input
              id="pdp-mobile-note"
              type="text"
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              data-hotkey-ignore="true"
              maxLength={160}
              placeholder="Ej. Empaque para regalo..."
              className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-on-dark)] bg-white/5 px-3.5 text-base text-[var(--text-on-dark)] placeholder:text-[var(--text-muted-on-dark)]/75 focus:border-[var(--color-cta-primary)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => {
              if (inBagForVariant === 0) handleAdd();
              setIsMobileSheetOpen(false);
            }}
            className="inline-flex min-h-12 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 text-sm font-semibold text-[var(--color-cta-primary-ink)] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-[var(--text-muted-on-dark)]"
          >
            {isOutOfStock ? (
              <span>Variante agotada</span>
            ) : inBagForVariant > 0 ? (
              <span>Listo ({inBagForVariant} en bolsa)</span>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Agregar · {formatPEN(product.price_cents)}</span>
              </>
            )}
          </button>
        </div>
      </AdaptiveSheet>

      <SiteFooter />
    </div>
  );
}
