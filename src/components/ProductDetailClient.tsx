"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Layers,
  Package,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { useCart } from "@/context/cart-context";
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
  const { items, totalCount, addItem, addBundle, openDrawer } = useCart();
  const { canHoverFine } = usePointerCapabilities();

  const initialVariant =
    product.variants.find((v) => v.id === initialVariantId) ??
    product.variants.find((v) => v.is_default && v.stock > 0) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0] ??
    null;

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariantRow | null>(initialVariant);
  const [added, setAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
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
    setSelectedVariant(variant);
    const params = new URLSearchParams(window.location.search);
    params.set("variante", variant.id);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${params.toString()}`
    );
  };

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

  const handleCopyLink = async () => {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setLiveStatus("Enlace del producto copiado al portapapeles.");
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setLiveStatus("No se pudo copiar; copia la barra de dirección.");
    }
  };

  const standAllProducts = standLook
    ? [product, ...standCompanions]
    : [];

  return (
    <div className="min-h-screen bg-[#F3F1ED] text-[#141413]">
      <div role="status" aria-live="polite" className="sr-only">
        {liveStatus}
      </div>

      <Navbar />

      <main className="pb-16">
        {/* Top Obsidian Showcase Band */}
        <section className="-mt-28 bg-[#111113] pt-36 pb-12 text-[#F5F3EE] md:-mt-16 md:pt-28 sm:pb-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            {/* Breadcrumb */}
            <nav
              aria-label="Ruta de navegación"
              className="mb-8 flex flex-wrap items-center justify-between gap-3 text-xs text-[#B8B3AA]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-[#F5F3EE] hover:opacity-80"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inicio</span>
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                  href={`/?categoria=${encodeURIComponent(product.category.slug)}#catalogo`}
                  className="hover:text-[#F5F3EE]"
                >
                  {product.category.name}
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-[#E3A77D]">{product.name}</span>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/12"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#E3A77D]" aria-hidden="true" />
                    <span>¡Enlace copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiar enlace</span>
                  </>
                )}
              </button>
            </nav>

            {/* Product Pedestal + Specs */}
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-white/10 bg-[#E9E6DF] shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
                  <Image
                    src={product.image_url}
                    alt={product.image_alt}
                    fill
                    priority
                    quality={90}
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                  {product.badge ? (
                    <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-[#F3F1ED]">
                      {product.badge}
                    </span>
                  ) : null}
                </div>
                <div
                  aria-hidden="true"
                  className="mx-10 mt-2 h-0.5 rounded-full bg-[#C87A4B]/80"
                />
              </div>

              <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tracking-wider text-[#E3A77D] uppercase">
                    <span>{product.category.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.origin}</span>
                    {inBagForVariant > 0 ? (
                      <button
                        type="button"
                        onClick={openDrawer}
                        className="cursor-pointer rounded-full bg-[#F5F3EE] px-2.5 py-0.5 text-[11px] font-semibold tracking-normal text-[#111113] normal-case tabular-nums hover:opacity-90"
                      >
                        En tu bolsa · {inBagForVariant}
                      </button>
                    ) : null}
                  </div>

                  <h1 className="mt-3 font-display text-4xl leading-[0.95] font-bold tracking-[-0.04em] text-[#F5F3EE] sm:text-5xl xl:text-6xl">
                    {product.name}
                  </h1>

                  <p className="mt-2 text-sm text-[#B8B3AA]">
                    {product.subtitle}
                  </p>

                  <div className="mt-5 flex items-baseline gap-3 tabular-nums">
                    <span className="font-display text-3xl font-bold text-[#F5F3EE]">
                      {formatPEN(product.price_cents)}
                    </span>
                    {product.compare_at_cents ? (
                      <span className="text-base text-[#B8B3AA] line-through">
                        {formatPEN(product.compare_at_cents)}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D4CFC6] sm:text-base">
                    {product.description}
                  </p>

                  <dl className="mt-6 space-y-3 border-y border-white/12 py-4 text-xs">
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
                        <Package
                          className="h-3.5 w-3.5 text-[#E3A77D]"
                          aria-hidden="true"
                        />
                        <span
                          className={isLowStock ? "text-[#E3A77D]" : undefined}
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
                            onClick={() => handleSelectVariant(variant)}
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
                              className="h-2.5 w-2.5 rounded-full border border-black/25"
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

                  {totalCount > 0 ? (
                    <button
                      type="button"
                      onClick={openDrawer}
                      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/18 bg-white/5 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/12 tabular-nums"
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
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/18 bg-white/5 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/12"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                    <span>Pedir o consultar por WhatsApp (+51 936 081 881)</span>
                  </a>

                  <p className="pt-1 text-xs text-[#B8B3AA]">
                    Entrega en Lima 24–48 h · Provincias 2–4 días ·{" "}
                    <Link
                      href="/cambios-y-devoluciones"
                      className="text-[#F5F3EE] underline"
                    >
                      Cambios sin fricción en 7 días
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Matching Stand Companions ("Combina en el stand") */}
        {standLook && standCompanions.length > 0 ? (
          <section className="border-b border-[#141413]/10 bg-[#F3F1ED] py-12 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
                    Combina en {standLook.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#5C5852]">
                    Lleva las {standAllProducts.length} piezas del stand y obtén{" "}
                    {standLook.bundle_discount_percent}% de descuento automático
                    en tu bolsa.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href={`/lookbook?look=${encodeURIComponent(standLook.id)}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#141413]/20 px-4 text-xs font-semibold text-[#141413] hover:border-[#141413]"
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
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#141413] px-5 text-xs font-semibold text-[#F3F1ED] hover:opacity-90"
                  >
                    <span>
                      Agregar conjunto (-{standLook.bundle_discount_percent}%)
                    </span>
                  </button>
                </div>
              </div>

              {bundleNotice ? (
                <p className="mb-4 text-xs font-semibold text-[#9A552C]">
                  {bundleNotice}
                </p>
              ) : null}

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {standCompanions.map((peer) => (
                  <Link
                    key={peer.id}
                    href={`/producto/${peer.slug}`}
                    className="group flex flex-col"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#E9E6DF]">
                      <Image
                        src={peer.image_url}
                        alt={peer.image_alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className={`object-cover ${
                          canHoverFine
                            ? "transition-transform duration-500 group-hover:scale-[1.04]"
                            : ""
                        }`}
                      />
                    </div>
                    <div className="mx-4 mt-1.5 h-1 rounded-full bg-[#D8D3C9]" />
                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <span className="font-display text-base font-semibold text-[#141413]">
                        {peer.name}
                      </span>
                      <span className="text-sm font-semibold text-[#141413] tabular-nums">
                        {formatPEN(peer.price_cents)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#5C5852]">
                      {peer.subtitle}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* More Curated Pieces */}
        {categoryPeers.length > 0 ? (
          <section className="bg-[#F3F1ED] pt-12 sm:pt-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div className="mb-8 flex items-end justify-between gap-4">
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
                  Otras piezas en repisa
                </h2>
                <Link
                  href="/#catalogo"
                  className="text-xs font-semibold text-[#9A552C] underline"
                >
                  Ver todo el catálogo
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {categoryPeers.map((peer) => (
                  <Link
                    key={peer.id}
                    href={`/producto/${peer.slug}`}
                    className="group flex flex-col"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#E9E6DF]">
                      <Image
                        src={peer.image_url}
                        alt={peer.image_alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className={`object-cover ${
                          canHoverFine
                            ? "transition-transform duration-500 group-hover:scale-[1.04]"
                            : ""
                        }`}
                      />
                    </div>
                    <div className="mx-4 mt-1.5 h-1 rounded-full bg-[#D8D3C9]" />
                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <span className="font-display text-base font-semibold text-[#141413]">
                        {peer.name}
                      </span>
                      <span className="text-sm font-semibold text-[#141413] tabular-nums">
                        {formatPEN(peer.price_cents)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#5C5852]">
                      {peer.subtitle}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}
