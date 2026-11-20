"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ShoppingBag,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { resolveDefaultVariant, useCart } from "@/context/cart-context";
import { useDialogAccessibility } from "@/hooks/use-dialog-accessibility";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN } from "@/lib/format";
import type {
  CategorySlug,
  ProductVariantRow,
  ProductWithDetails,
  StorefrontBootstrap,
} from "@/types/database";

interface VitrinaShowcaseClientProps {
  initialData: StorefrontBootstrap;
  initialCategory?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export function VitrinaShowcaseClient({
  initialData,
  initialCategory,
}: VitrinaShowcaseClientProps) {
  const { categories, products } = initialData;
  const { canHoverFine, prefersReducedMotion } = usePointerCapabilities();
  const { items, addItem, openDrawer } = useCart();

  const validInitialCategory = useMemo<CategorySlug | "all">(() => {
    if (!initialCategory) return "all";
    const match = categories.find((cat) => cat.slug === initialCategory);
    return match ? match.slug : "all";
  }, [categories, initialCategory]);

  const [activeCategory, setActiveCategory] = useState<CategorySlug | "all">(
    validInitialCategory,
  );
  const [zoomedProductId, setZoomedProductId] = useState<string | null>(null);
  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<
    Record<string, string>
  >({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [bagNotice, setBagNotice] = useState<string | null>(null);

  const zoomDialogRef = useRef<HTMLDivElement | null>(null);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return products;
    return products.filter((p) => p.category.slug === activeCategory);
  }, [activeCategory, products]);

  const zoomedIndex = useMemo(() => {
    if (!zoomedProductId) return -1;
    return filteredProducts.findIndex((p) => p.id === zoomedProductId);
  }, [filteredProducts, zoomedProductId]);

  const zoomedProduct: ProductWithDetails | null =
    zoomedIndex >= 0 ? (filteredProducts[zoomedIndex] ?? null) : null;

  const prevProduct: ProductWithDetails | null =
    zoomedIndex >= 0 && filteredProducts.length > 1
      ? (filteredProducts[
          (zoomedIndex - 1 + filteredProducts.length) % filteredProducts.length
        ] ?? null)
      : null;

  const nextProduct: ProductWithDetails | null =
    zoomedIndex >= 0 && filteredProducts.length > 1
      ? (filteredProducts[(zoomedIndex + 1) % filteredProducts.length] ?? null)
      : null;

  const handleCloseZoom = useCallback(() => {
    setZoomedProductId(null);
    setBagNotice(null);
  }, []);

  useDialogAccessibility(
    Boolean(zoomedProduct),
    handleCloseZoom,
    zoomDialogRef,
  );

  const stepZoom = useCallback(
    (delta: number) => {
      if (filteredProducts.length === 0 || zoomedIndex < 0) return;
      const nextIdx =
        (zoomedIndex + delta + filteredProducts.length) %
        filteredProducts.length;
      const nextItem = filteredProducts[nextIdx];
      if (nextItem) {
        setZoomedProductId(nextItem.id);
        setBagNotice(null);
      }
    },
    [filteredProducts, zoomedIndex],
  );

  useEffect(() => {
    if (!zoomedProduct) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepZoom(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepZoom(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepZoom, zoomedProduct]);

  const getActiveVariant = (
    product: ProductWithDetails,
  ): ProductVariantRow | undefined => {
    const selectedId = selectedVariantByProduct[product.id];
    if (selectedId) {
      const match = product.variants.find((v) => v.id === selectedId);
      if (match) return match;
    }
    return resolveDefaultVariant(product);
  };

  const getProductQtyInBag = (productId: string, variantId?: string) => {
    if (variantId) {
      const exact = items.find(
        (line) =>
          line.product.id === productId &&
          (line.variant?.id ?? "default") === variantId,
      );
      return exact?.quantity ?? 0;
    }
    return items
      .filter((line) => line.product.id === productId)
      .reduce((acc, line) => acc + line.quantity, 0);
  };

  const handleAddZoomedToBag = () => {
    if (!zoomedProduct) return;
    const variant = getActiveVariant(zoomedProduct);
    const result = addItem(zoomedProduct, variant, false);
    if (result.added) {
      setJustAddedId(zoomedProduct.id);
      setBagNotice(
        `${zoomedProduct.name}${variant ? ` (${variant.label})` : ""} añadido a tu bolsa.`,
      );
      window.setTimeout(() => {
        setJustAddedId((curr) => (curr === zoomedProduct.id ? null : curr));
      }, 1400);
    } else if (result.atLimit) {
      setBagNotice(
        "Alcanzaste el límite de unidades disponibles para esta variante.",
      );
    }
  };

  return (
    <div
      data-surface="obsidian"
      className="relative min-h-screen bg-[#121214] text-[#F5F3EE]"
    >
      {/* Subtle studio overhead radial spill */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 42% at 50% 0%, rgba(200, 122, 75, 0.12) 0%, rgba(18, 18, 20, 0) 70%)",
        }}
      />

      <Navbar />

      <LayoutGroup>
        <main className="relative mx-auto max-w-[1440px] px-4 pb-16 pt-24 sm:px-6 md:pt-24 lg:px-8">
          {/* Compact Architectural Header so all 2x5 illuminated shelves fit in 1 desktop viewport */}
          <header className="mb-6 flex flex-col gap-3 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-3xl font-bold tracking-[-0.04em] text-[#F5F3EE] sm:text-4xl">
                Vitrina de piezas.
              </h1>
              <p className="font-mono text-xs text-[#A8A298]">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1
                  ? "pieza en repisa"
                  : "piezas en repisas iluminadas"}
              </p>
            </div>

            <div className="flex max-w-full flex-wrap items-center gap-2.5">
              <div
                role="tablist"
                aria-label="Filtrar vitrina por categoría"
                className="flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto overflow-y-hidden rounded-full border border-white/15 bg-[#18181B] p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === "all"}
                  onClick={() => setActiveCategory("all")}
                  className={`relative min-h-9 shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeCategory === "all"
                      ? "text-[#121214]"
                      : "text-[#F5F3EE]/75 hover:text-[#F5F3EE]"
                  }`}
                >
                  {activeCategory === "all" && (
                    <motion.span
                      layoutId={
                        prefersReducedMotion ? undefined : "vitrina-cat-pill"
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.28,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="absolute inset-0 rounded-full bg-[#F5F3EE]"
                    />
                  )}
                  <span className="relative z-10">Todos</span>
                </button>

                {categories.map((cat) => {
                  const isActive = activeCategory === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(cat.slug)}
                      className={`relative min-h-9 shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? "text-[#121214]"
                          : "text-[#F5F3EE]/75 hover:text-[#F5F3EE]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={
                            prefersReducedMotion
                              ? undefined
                              : "vitrina-cat-pill"
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.28,
                            ease: EASE_OUT_EXPO,
                          }}
                          className="absolute inset-0 rounded-full bg-[#F5F3EE]"
                        />
                      )}
                      <span className="relative z-10">{cat.name}</span>
                    </button>
                  );
                })}
              </div>

              <Link
                href="/lookbook"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-[#F5F3EE]/90 transition-colors hover:border-[#FF8A52] hover:text-[#FF8A52]"
              >
                Ver Lookbook
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </header>

          {/* 2 x 5 Illuminated Vitrine Wall */}
          <section aria-label="Vitrina de productos en repisas iluminadas">
            <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-6 lg:grid-cols-5">
              {filteredProducts.map((product, index) => {
                const qtyInBag = getProductQtyInBag(product.id);
                const isZoomed = zoomedProductId === product.id;
                const slotCode = String(index + 1).padStart(2, "0");

                return (
                  <li key={product.id} className="group flex flex-col">
                    <button
                      type="button"
                      onClick={() => {
                        setZoomedProductId(product.id);
                        setBagNotice(null);
                      }}
                      aria-label={`Inspeccionar ${product.name}, ${formatPEN(product.price_cents)}`}
                      className="relative flex w-full cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF6B2B]"
                    >
                      {/* Recessed Lit Vitrine Alcove (4:3 aspect fits 2x5 rows cleanly inside 1440x900) */}
                      <motion.div
                        layoutId={
                          !prefersReducedMotion && !isZoomed
                            ? `vitrina-img-${product.id}`
                            : undefined
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.36,
                          ease: EASE_OUT_EXPO,
                        }}
                        className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/12 bg-[#1A191C] transition-transform duration-300 ${
                          canHoverFine
                            ? "group-hover:-translate-y-1.5 group-hover:border-[#FF6B2B]/55"
                            : ""
                        }`}
                      >
                        <Image
                          src={product.image_url}
                          alt={product.image_alt}
                          fill
                          priority={index < 5}
                          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 18vw"
                          quality={85}
                          className="object-cover object-center"
                        />

                        {/* Subtle studio edge vignette */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#121214]/15 via-transparent to-[#121214]/25 shadow-[inset_0_0_24px_rgba(18,18,20,0.34)]"
                        />

                        {/* Slot code badge */}
                        <span className="pointer-events-none absolute left-2 top-2 rounded-full border border-white/15 bg-[#121214]/82 px-2 py-0.5 font-mono text-xs font-medium text-[#F5F3EE]/90">
                          {slotCode}
                        </span>

                        {qtyInBag > 0 && (
                          <span className="pointer-events-none absolute right-2 top-2 rounded-full border border-[#FF8A52]/50 bg-[#121214]/88 px-2 py-0.5 font-mono text-xs font-medium text-[#FF8A52]">
                            ×{qtyInBag}
                          </span>
                        )}
                      </motion.div>

                      {/* Floating Acrylic Shelf Ledge + Warm #FF6B2B Amber Underglow */}
                      <div aria-hidden="true" className="relative mt-1.5 w-full">
                        <div className="h-2 w-full rounded-sm border border-white/25 bg-gradient-to-b from-white/25 via-white/10 to-white/5 shadow-[0_1px_0_rgba(255,255,255,0.18)_inset]" />
                        <div
                          className={`mx-auto h-3.5 w-[88%] rounded-b-full bg-gradient-to-b from-[#FF6B2B]/75 via-[#C87A4B]/28 to-transparent transition-opacity duration-300 ${
                            canHoverFine
                              ? "opacity-40 group-hover:opacity-100 group-focus-visible:opacity-100"
                              : "opacity-60"
                          }`}
                        />
                      </div>

                      {/* Compact Gallery Plate Beneath Shelf */}
                      <div className="mt-1 flex w-full items-baseline justify-between gap-2 px-0.5">
                        <div className="min-w-0">
                          <h2 className="truncate font-display text-sm font-semibold text-[#F5F3EE] transition-colors group-hover:text-[#FF8A52]">
                            {product.name}
                          </h2>
                          <p className="truncate text-xs text-[#A8A298]">
                            {product.subtitle}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-medium text-[#FF8A52] tabular-nums">
                          {formatPEN(product.price_cents)}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </main>

        {/* Immersive Camera-Zoom Detail View with Adjacent Products Partially Visible */}
        <AnimatePresence>
          {zoomedProduct && (
            <motion.div
              ref={zoomDialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="vitrina-zoom-title"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.24,
                ease: EASE_OUT_EXPO,
              }}
              className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto overflow-x-hidden bg-[#121214]/98 px-4 py-5 backdrop-blur-md sm:px-8 sm:py-6"
            >
              {/* Warm studio floor light spill */}
              <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 56%, rgba(200, 122, 75, 0.18) 0%, rgba(18, 18, 20, 0) 52%)",
                }}
              />

              {/* Top Bar: Back to Grid + Index + Bag/Close */}
              <div className="relative z-10 mx-auto flex w-full max-w-[1380px] items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleCloseZoom}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-white/18 bg-[#18181B] px-4 py-1.5 text-xs font-medium text-[#F5F3EE] transition-colors hover:border-[#FF8A52]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Volver a vitrina
                </button>

                <div className="flex items-center gap-2">
                  <span className="hidden font-mono text-xs text-[#A8A298] sm:inline">
                    PIEZA {String(zoomedIndex + 1).padStart(2, "0")} /{" "}
                    {String(filteredProducts.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={openDrawer}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-[#F5F3EE] transition-colors hover:border-[#FF8A52]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    Bolsa
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseZoom}
                    aria-label="Cerrar vista de detalle"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#18181B] text-[#F5F3EE] transition-colors hover:border-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Upper Split Panels: Left Product Code/Spec · Right Purchase Control */}
              <div className="relative z-10 mx-auto mt-4 grid w-full max-w-[1380px] grid-cols-1 items-start gap-6 lg:grid-cols-12">
                {/* Upper-Left Panel: Bold Title, Technical Spec & Edition Tag */}
                <div className="lg:col-span-6">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#FF8A52]">
                    UNIDAD {String(zoomedIndex + 1).padStart(2, "0")} ·{" "}
                    {zoomedProduct.origin}
                  </p>
                  <h2
                    id="vitrina-zoom-title"
                    className="mt-1.5 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl"
                  >
                    {zoomedProduct.name}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#C2BDB4]">
                    {zoomedProduct.material} · {zoomedProduct.subtitle}
                  </p>
                </div>

                {/* Upper-Right Panel: Price, Dynamic Variant Selector & Add to Bag */}
                <div className="rounded-2xl border border-white/14 bg-[#18181B]/90 p-5 backdrop-blur-md lg:col-span-6">
                  {(() => {
                    const activeVariant = getActiveVariant(zoomedProduct);
                    const qtyInBag = getProductQtyInBag(
                      zoomedProduct.id,
                      activeVariant?.id,
                    );
                    const stock = activeVariant?.stock ?? 0;
                    const atLimit = stock <= 0 || qtyInBag >= stock;
                    const isAdded = justAddedId === zoomedProduct.id;

                    return (
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-baseline gap-2.5 tabular-nums">
                            <span className="font-display text-2xl font-bold text-white sm:text-3xl">
                              {formatPEN(zoomedProduct.price_cents)}
                            </span>
                            {zoomedProduct.compare_at_cents && (
                              <span className="text-sm text-[#A8A298] line-through">
                                {formatPEN(zoomedProduct.compare_at_cents)}
                              </span>
                            )}
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 font-mono text-xs ${
                              stock > 3
                                ? "bg-white/10 text-[#F5F3EE]/85"
                                : stock > 0
                                  ? "bg-[#FF6B2B]/20 text-[#FF8A52]"
                                  : "bg-white/5 text-[#F5F3EE]/40"
                            }`}
                          >
                            {stock > 3
                              ? "Disponible"
                              : stock > 0
                                ? `Últimas ${stock}`
                                : "Agotado"}
                          </span>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                          {zoomedProduct.variants.length > 0 && (
                            <label
                              htmlFor={`vitrina-var-${zoomedProduct.id}`}
                              className="flex-1"
                            >
                              <span className="sr-only">
                                Elegir variante o talla
                              </span>
                              <select
                                id={`vitrina-var-${zoomedProduct.id}`}
                                name={`vitrina_variant_${zoomedProduct.id}`}
                                value={activeVariant?.id ?? ""}
                                onChange={(e) => {
                                  setSelectedVariantByProduct((prev) => ({
                                    ...prev,
                                    [zoomedProduct.id]: e.target.value,
                                  }));
                                  setBagNotice(null);
                                }}
                                className="min-h-11 w-full cursor-pointer rounded-full border border-white/20 bg-[#121214] px-4 text-xs font-medium text-white focus:border-[#FF6B2B] focus:outline-none"
                              >
                                {zoomedProduct.variants.map((variant) => (
                                  <option
                                    key={variant.id}
                                    value={variant.id}
                                    disabled={variant.stock <= 0}
                                  >
                                    {variant.label} · {variant.color_name} (
                                    {variant.stock} disp.)
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}

                          <button
                            type="button"
                            onClick={handleAddZoomedToBag}
                            disabled={atLimit}
                            className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${
                              isAdded
                                ? "bg-[#FF6B2B] text-[#121214]"
                                : atLimit
                                  ? "cursor-not-allowed bg-white/10 text-white/40"
                                  : "border border-white/25 bg-[#F5F3EE] text-[#121214] hover:bg-[#FF8A52]"
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-4 w-4" aria-hidden="true" />
                                Añadido
                              </>
                            ) : atLimit ? (
                              "Máximo en bolsa"
                            ) : (
                              <>
                                <ShoppingBag
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                Agregar a la bolsa
                              </>
                            )}
                          </button>

                          <Link
                            href={`/producto/${zoomedProduct.slug}`}
                            onClick={handleCloseZoom}
                            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/18 px-4 text-xs font-medium text-[#C2BDB4] transition-colors hover:border-white hover:text-white"
                          >
                            Ficha
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>

                        <div className="flex items-center justify-between border-t border-white/10 pt-2 text-xs">
                          <a
                            href={`https://wa.me/51936081881?text=${encodeURIComponent(
                              `Hola Danilore Store, deseo consultar sobre "${zoomedProduct.name}" en Vitrina - ${formatPEN(zoomedProduct.price_cents)}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-[#FF8A52] hover:text-white transition-colors"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                            <span>WhatsApp: +51 936 081 881</span>
                          </a>
                          <span className="text-[#A8A298]">Lima 24–48 h · 7 días cambios</span>
                        </div>

                        {bagNotice && (
                          <p
                            role="status"
                            aria-live="polite"
                            className="rounded-xl border border-[#FF8A52]/30 bg-[#FF6B2B]/15 px-3 py-2 text-xs text-[#F5F3EE]"
                          >
                            {bagNotice}
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Center Horizontal Carousel Stage with Partially Visible Adjacent Items */}
              <div className="relative z-10 my-auto flex w-full items-center justify-center gap-6 py-4 sm:gap-12">
                {/* Left Adjacent Product Peek */}
                {prevProduct ? (
                  <button
                    type="button"
                    onClick={() => stepZoom(-1)}
                    aria-label={`Ver producto anterior: ${prevProduct.name}`}
                    className="group hidden w-[200px] shrink-0 cursor-pointer flex-col items-center opacity-35 transition-all duration-300 hover:opacity-75 md:flex lg:w-[240px]"
                  >
                    <div className="relative aspect-[5/4] w-full scale-90 overflow-hidden rounded-xl border border-white/12 bg-[#1A191C]">
                      <Image
                        src={prevProduct.image_url}
                        alt={prevProduct.image_alt}
                        fill
                        sizes="240px"
                        quality={75}
                        className="object-cover object-center"
                      />
                    </div>
                    <div className="mt-2 h-1.5 w-[90%] rounded-sm border border-white/15 bg-white/10" />
                  </button>
                ) : null}

                {/* Center Spotlight Product on Glowing Hero Acrylic Shelf */}
                <div className="flex w-full max-w-[380px] shrink-0 flex-col items-center">
                  <motion.div
                    key={zoomedProduct.id}
                    layoutId={
                      prefersReducedMotion
                        ? undefined
                        : `vitrina-img-${zoomedProduct.id}`
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.36,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl border border-white/20 bg-[#1A191C] shadow-[0_28px_70px_rgba(0,0,0,0.6)]"
                  >
                    <Image
                      src={zoomedProduct.image_url}
                      alt={zoomedProduct.image_alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 90vw, 380px"
                      quality={90}
                      className="object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_rgba(18,18,20,0.28)]"
                    />
                  </motion.div>

                  {/* Glowing Glass/Acrylic Hero Shelf Ledge */}
                  <div
                    aria-hidden="true"
                    className="mt-2.5 flex w-[108%] flex-col items-center"
                  >
                    <div className="h-2.5 w-full rounded-sm border border-[#FF8A52]/55 bg-gradient-to-b from-white/30 via-white/12 to-white/5" />
                    <div className="h-6 w-[90%] rounded-b-full bg-gradient-to-b from-[#FF6B2B]/80 via-[#FF6B2B]/25 to-transparent" />
                  </div>
                </div>

                {/* Right Adjacent Product Peek */}
                {nextProduct ? (
                  <button
                    type="button"
                    onClick={() => stepZoom(1)}
                    aria-label={`Ver siguiente producto: ${nextProduct.name}`}
                    className="group hidden w-[200px] shrink-0 cursor-pointer flex-col items-center opacity-35 transition-all duration-300 hover:opacity-75 md:flex lg:w-[240px]"
                  >
                    <div className="relative aspect-[5/4] w-full scale-90 overflow-hidden rounded-xl border border-white/12 bg-[#1A191C]">
                      <Image
                        src={nextProduct.image_url}
                        alt={nextProduct.image_alt}
                        fill
                        sizes="240px"
                        quality={75}
                        className="object-cover object-center"
                      />
                    </div>
                    <div className="mt-2 h-1.5 w-[90%] rounded-sm border border-white/15 bg-white/10" />
                  </button>
                ) : null}
              </div>

              {/* Bottom Prev/Next Shelf Stepper */}
              <div className="relative z-10 mx-auto flex w-full max-w-[1380px] items-center justify-between gap-4">
                <p className="font-mono text-xs text-[#A8A298]">
                  Usa ← → para recorrer la vitrina · Esc para volver
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepZoom(-1)}
                    aria-label="Pieza anterior"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 text-[#F5F3EE] transition-colors hover:border-[#FF8A52] hover:text-[#FF8A52]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepZoom(1)}
                    aria-label="Siguiente pieza"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 text-[#F5F3EE] transition-colors hover:border-[#FF8A52] hover:text-[#FF8A52]"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>

      <SiteFooter />
    </div>
  );
}
