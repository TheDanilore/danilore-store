"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Layers,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { SiteFooter } from "@/components/SiteFooter";
import { PriceTag } from "@/components/ui/PriceTag";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { resolveDefaultVariant, useCart } from "@/context/cart-context";
import { MOCK_HERO_LOOKS } from "@/data/catalog";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN } from "@/lib/format";
import type {
  CategoryRow,
  HeroLook,
  ProductVariantRow,
  ProductWithDetails,
} from "@/types/database";

const ProductSpotlightModal = lazy(() =>
  import("@/components/ProductSpotlightModal").then((mod) => ({
    default: mod.ProductSpotlightModal,
  }))
);

interface HomeShowcaseClientProps {
  categories: CategoryRow[];
  allProducts: ProductWithDetails[];
  heroLooks: HeroLook[];
  initialStandId?: string;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const HERO_PICK_IDS = [
  "prod-pulsera-eslabon",
  "prod-pulseras-furia-duo",
  "prod-koala-respiracion-luz",
  "prod-auriculares-bt53",
] as const;

const SHORT_HERO_LABELS: Record<string, string> = {
  "prod-pulsera-eslabon": "Cadena 7 mm",
  "prod-pulseras-furia-duo": "Dúo Nocturno",
  "prod-koala-respiracion-luz": "Koala Luz",
  "prod-auriculares-bt53": "Audífonos BT",
};

const PURCHASE_STEPS = [
  {
    step: "01",
    title: "Elige tus productos o combos",
    body: "Explora joyería en acero 316L, regalos para pareja, juegos y tech en stock real con precios claros en Soles.",
  },
  {
    step: "02",
    title: "Calculamos tu envío Shalom al instante",
    body: "Tu bolsa evalúa automáticamente peso y medidas para aplicar Paquete XXS desde S/ 8.00 o el tramo exacto a tu agencia.",
  },
  {
    step: "03",
    title: "Paga fácil y recibe en todo el Perú",
    body: "Confirma tu pedido por WhatsApp con Yape, Plin, transferencia o tarjeta y cuenta con cambios dentro de 7 días.",
  },
] as const;

export function HomeShowcaseClient({
  categories,
  allProducts,
  heroLooks,
}: HomeShowcaseClientProps) {
  const { items, addItem, openDrawer } = useCart();
  const { prefersReducedMotion } = usePointerCapabilities();
  const comboLooks = heroLooks.length > 0 ? heroLooks : MOCK_HERO_LOOKS;

  const heroProducts = useMemo(() => {
    const picked = HERO_PICK_IDS.map((id) =>
      allProducts.find((p) => p.id === id)
    ).filter((p): p is ProductWithDetails => Boolean(p));

    return picked.length >= 2 ? picked : allProducts.slice(0, 4);
  }, [allProducts]);

  const [selectedHeroIdx, setSelectedHeroIdx] = useState(0);
  const [heroAdded, setHeroAdded] = useState(false);
  const heroTimerRef = useRef<number | null>(null);

  const [selectedComboIdx, setSelectedComboIdx] = useState(0);
  const [comboAddedId, setComboAddedId] = useState<string | null>(null);
  const comboTimerRef = useRef<number | null>(null);

  const [inspected, setInspected] = useState<{
    product: ProductWithDetails;
    variant: ProductVariantRow | null;
    fromCard: boolean;
  } | null>(null);
  const [hasOpenedSpotlight, setHasOpenedSpotlight] = useState(false);

  useEffect(() => {
    return () => {
      if (heroTimerRef.current) window.clearTimeout(heroTimerRef.current);
      if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
    };
  }, []);

  const activeHeroProduct =
    heroProducts[selectedHeroIdx] ?? heroProducts[0] ?? allProducts[0] ?? null;
  const activeHeroVariant = activeHeroProduct
    ? (resolveDefaultVariant(activeHeroProduct) ?? null)
    : null;
  const heroInBagQty = activeHeroVariant
    ? items
        .filter((i) => i.variant.id === activeHeroVariant.id)
        .reduce((sum, i) => sum + i.quantity, 0)
    : 0;
  const heroAtLimit = Boolean(
    activeHeroVariant && heroInBagQty >= activeHeroVariant.stock
  );

  const featuredProducts = useMemo(() => {
    const featured = allProducts.filter((p) => p.is_featured);
    if (featured.length >= 8) return featured.slice(0, 8);
    const seen = new Set(featured.map((p) => p.id));
    const padded = [...featured];
    for (const p of allProducts) {
      if (padded.length >= 8) break;
      if (!seen.has(p.id)) {
        padded.push(p);
        seen.add(p.id);
      }
    }
    return padded;
  }, [allProducts]);

  const productById = useMemo(
    () => new Map(allProducts.map((p) => [p.id, p])),
    [allProducts]
  );

  const categoryCards = useMemo(() => {
    return categories.map((cat) => {
      const catProducts = allProducts.filter((p) => p.category_id === cat.id);
      return {
        category: cat,
        count: catProducts.length,
        previewImage: catProducts[0]?.image_url ?? null,
        previewAlt: catProducts[0]?.image_alt ?? cat.name,
      };
    });
  }, [categories, allProducts]);

  const activeCombo = comboLooks[selectedComboIdx] ?? comboLooks[0] ?? null;

  const comboProducts = useMemo(() => {
    if (!activeCombo) return [];
    return activeCombo.pins
      .map((pin) => ({
        pin,
        product: productById.get(pin.product_id) ?? null,
      }))
      .filter(
        (
          entry
        ): entry is {
          pin: (typeof activeCombo.pins)[number];
          product: ProductWithDetails;
        } => Boolean(entry.product)
      );
  }, [activeCombo, productById]);

  const comboRawCents = comboProducts.reduce(
    (sum, entry) => sum + entry.product.price_cents,
    0
  );
  const comboDiscountedCents = activeCombo
    ? Math.round(comboRawCents * (1 - activeCombo.bundle_discount_percent / 100))
    : comboRawCents;

  const openSpotlight = (
    product: ProductWithDetails,
    variant: ProductVariantRow | null,
    fromCard: boolean
  ) => {
    setHasOpenedSpotlight(true);
    setInspected({ product, variant, fromCard });
  };

  const handleHeroAdd = () => {
    if (!activeHeroProduct || !activeHeroVariant || heroAtLimit) return;
    addItem(activeHeroProduct, activeHeroVariant, false, 1);
    setHeroAdded(true);
    if (heroTimerRef.current) window.clearTimeout(heroTimerRef.current);
    heroTimerRef.current = window.setTimeout(() => setHeroAdded(false), 1200);
  };

  const handleAddCombo = () => {
    if (!activeCombo || comboProducts.length === 0) return;
    comboProducts.forEach((entry, idx) => {
      const variant = resolveDefaultVariant(entry.product);
      if (variant && variant.stock > 0) {
        addItem(entry.product, variant, idx === comboProducts.length - 1, 1);
      }
    });
    setComboAddedId(activeCombo.id);
    if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
    comboTimerRef.current = window.setTimeout(
      () => setComboAddedId(null),
      1500
    );
  };

  const heroWhatsappHref = `https://wa.me/51936081881?text=${encodeURIComponent(
    activeHeroProduct
      ? `Hola Danilore Store, quisiera pedir o consultar por "${activeHeroProduct.name}".`
      : "Hola Danilore Store, quisiera consultar sobre sus productos."
  )}`;

  const heroIndexFormatted = String(selectedHeroIdx + 1).padStart(2, "0");
  const heroTotalFormatted = String(heroProducts.length).padStart(2, "0");

  return (
    <div className="min-h-dvh bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar />

      <main>
        {/* Hero Band — Clean Ice Cobalt Tint */}
        <section className="hero-tint-glow border-b border-[var(--border-subtle)] bg-[var(--surface-tint)] pt-24 pb-12 sm:pt-28 sm:pb-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy & Conversion CTAs */}
            <div className="lg:col-span-6">
              <h1 className="font-display text-4xl leading-[0.95] font-bold tracking-[-0.04em] text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
                Accesorios, regalos y tech listos para enviar.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
                Joyería en acero 316L, sets para pareja, peluches virales, juegos
                y tecnología en stock real con envíos Shalom a todo el Perú.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/catalogo"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-6 text-sm font-semibold text-[var(--color-cta-primary-ink)] shadow-[var(--shadow-card)] transition-colors hover:bg-[var(--color-cta-primary-hover)]"
                >
                  <span>Explorar catálogo</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href={heroWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition-colors hover:border-[var(--color-whatsapp)] hover:text-[var(--text-whatsapp-accessible)]"
                >
                  <MessageCircle
                    className="h-4 w-4 shrink-0 text-[var(--text-whatsapp-accessible)]"
                    aria-hidden="true"
                  />
                  <span>Pedir por WhatsApp</span>
                </a>
              </div>

              <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-[var(--text-secondary)]">
                <li className="inline-flex items-center gap-1.5">
                  <ShieldCheck
                    className="h-4 w-4 text-[var(--text-accent)]"
                    aria-hidden="true"
                  />
                  <span>Yape · Plin · Tarjeta</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Truck
                    className="h-4 w-4 text-[var(--text-accent)]"
                    aria-hidden="true"
                  />
                  <span>Shalom desde S/ 8.00</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <RefreshCw
                    className="h-4 w-4 text-[var(--text-accent)]"
                    aria-hidden="true"
                  />
                  <span>Cambios en 7 días</span>
                </li>
              </ul>
            </div>

            {/* Right Interactive Product Spotlight Card */}
            {activeHeroProduct ? (
              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 shadow-[var(--shadow-elevated)] sm:p-6">
                  <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
                    <Link
                      href={`/producto/${activeHeroProduct.slug}`}
                      className="group relative aspect-square overflow-hidden rounded-2xl bg-[var(--surface-tint)] sm:col-span-6"
                    >
                      <Image
                        src={activeHeroProduct.image_url}
                        alt={activeHeroProduct.image_alt}
                        fill
                        priority
                        sizes="(max-width: 640px) 92vw, 320px"
                        className="studio-photo-adapt object-cover transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                      />
                      {activeHeroProduct.badge ? (
                        <span className="absolute top-3 left-3 rounded-full bg-[var(--badge-editorial-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--badge-editorial-text)]">
                          {activeHeroProduct.badge}
                        </span>
                      ) : null}
                    </Link>

                    <div className="flex flex-col justify-between gap-3 sm:col-span-6">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[var(--text-accent)]">
                            {activeHeroProduct.category.name}
                          </span>
                          <span className="font-mono text-[var(--text-muted)] tabular-nums">
                            {heroIndexFormatted} / {heroTotalFormatted}
                          </span>
                        </div>

                        <Link
                          href={`/producto/${activeHeroProduct.slug}`}
                          className="mt-1.5 block hover:text-[var(--text-accent)]"
                        >
                          <h2 className="font-display text-xl leading-tight font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                            {activeHeroProduct.name}
                          </h2>
                        </Link>

                        <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                          {activeHeroProduct.subtitle}
                        </p>

                        <div className="mt-3">
                          <PriceTag
                            priceCents={activeHeroProduct.price_cents}
                            compareAtCents={activeHeroProduct.compare_at_cents}
                            size="lg"
                            tone="light"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 pt-1">
                        <motion.button
                          type="button"
                          disabled={!activeHeroVariant || heroAtLimit}
                          onClick={handleHeroAdd}
                          whileTap={
                            heroAtLimit || prefersReducedMotion
                              ? undefined
                              : { scale: 0.97 }
                          }
                          transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                          className={`inline-flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors ${
                            heroAtLimit
                              ? "cursor-not-allowed bg-[var(--surface-card)] text-[var(--text-muted)]"
                              : heroAdded
                                ? "bg-[var(--surface-obsidian)] text-[var(--text-on-dark)]"
                                : "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] hover:bg-[var(--color-cta-primary-hover)]"
                          }`}
                        >
                          {heroAtLimit ? (
                            <span>
                              Stock máximo ({activeHeroVariant?.stock ?? 0})
                            </span>
                          ) : heroAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Agregado a tu bolsa</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="tabular-nums">
                                Agregar · {formatPEN(activeHeroProduct.price_cents)}
                              </span>
                            </>
                          )}
                        </motion.button>

                        <div className="flex items-center gap-2">
                          <ShortcutTooltip label="Abrir vista rápida del producto">
                            <button
                              type="button"
                              onClick={() =>
                                openSpotlight(
                                  activeHeroProduct,
                                  activeHeroVariant,
                                  false
                                )
                              }
                              className="inline-flex min-h-11 flex-1 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-page)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-tint)]"
                            >
                              Vista rápida
                            </button>
                          </ShortcutTooltip>

                          {heroInBagQty > 0 ? (
                            <button
                              type="button"
                              onClick={openDrawer}
                              className="inline-flex min-h-11 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full border border-[var(--color-cta-primary)]/40 bg-[var(--surface-tint)] px-3.5 text-xs font-semibold text-[var(--text-accent)] tabular-nums"
                            >
                              <ShoppingBag
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Bolsa ({heroInBagQty})</span>
                            </button>
                          ) : (
                            <Link
                              href={`/producto/${activeHeroProduct.slug}`}
                              className="inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
                            >
                              <span>Ver ficha</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hero Highlight Switcher (2x2 clean grid — zero label truncation) */}
                  <div
                    role="group"
                    aria-label="Elegir producto destacado"
                    className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-4"
                  >
                    {heroProducts.map((prod, idx) => {
                      const isSelected = idx === selectedHeroIdx;
                      const shortName =
                        SHORT_HERO_LABELS[prod.id] ??
                        prod.name.split(" ").slice(0, 2).join(" ");
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedHeroIdx(idx);
                            setHeroAdded(false);
                          }}
                          className={`flex min-h-12 cursor-pointer touch-manipulation items-center gap-2.5 rounded-2xl border px-3 py-2 text-left transition-colors ${
                            isSelected
                              ? "border-[var(--color-cta-primary)] bg-[var(--surface-tint)]"
                              : "border-[var(--border-subtle)] bg-[var(--surface-page)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[var(--surface-card)]">
                            <Image
                              src={prod.image_url}
                              alt=""
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-xs leading-tight font-semibold text-[var(--text-primary)]">
                              {shortName}
                            </span>
                            <span className="block text-xs text-[var(--text-accent)] tabular-nums">
                              {formatPEN(prod.price_cents)}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Editorial Photo Categories Band — Neutral Page */}
        <section className="border-b border-[var(--border-subtle)] bg-[var(--surface-page)] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
                  Explora por categoría.
                </h2>
                <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
                  Cuatro líneas curadas listas para despacho inmediato en Perú.
                </p>
              </div>
              <Link
                href="/catalogo"
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-[var(--text-accent)] hover:underline"
              >
                <span>Ver todo el catálogo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categoryCards.map(
                ({ category, count, previewImage, previewAlt }) => (
                  <article key={category.id} className="group flex flex-col">
                    <Link
                      href={`/catalogo?categoria=${category.slug}`}
                      className="flex flex-1 flex-col rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3 shadow-[var(--shadow-card)] transition-all hover:border-[var(--color-cta-primary)] hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[calc(var(--radius-card)-0.3rem)] bg-[var(--surface-tint)]">
                        {previewImage ? (
                          <Image
                            src={previewImage}
                            alt={previewAlt}
                            fill
                            loading="lazy"
                            decoding="async"
                            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
                            className="studio-photo-adapt object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        ) : null}
                      </div>
                      <div className="mt-3 flex flex-1 items-center justify-between gap-2 px-0.5 pb-0.5">
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-base leading-tight font-bold tracking-tight text-[var(--text-primary)]">
                            {category.name}
                          </h3>
                          <span className="mt-0.5 block text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                            {count} {count === 1 ? "producto" : "productos"}
                          </span>
                        </div>
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-tint)] text-[var(--text-accent-accessible)] transition-colors group-hover:bg-[var(--color-cta-primary)] group-hover:text-[var(--color-cta-primary-ink)]">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </article>
                )
              )}
            </div>
          </div>
        </section>

        {/* Featured Products Band — Ice Cobalt Tint (clean 8-item showcase + CTA to /catalogo) */}
        <section
          id="tienda"
          className="scroll-mt-24 border-b border-[var(--border-subtle)] bg-[var(--surface-tint)] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
                  Productos destacados.
                </h2>
                <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
                  Los favoritos de la tienda listos para agregar directo a tu bolsa.
                </p>
              </div>
              <Link
                href="/catalogo"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] hover:text-[var(--text-accent)] tabular-nums"
              >
                <span>Ver los {allProducts.length} productos</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  disableLayoutAnimation
                  onInspect={(prod, variant) =>
                    openSpotlight(prod, variant, false)
                  }
                />
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <Link
                href="/catalogo"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-7 text-sm font-semibold text-[var(--color-cta-primary-ink)] shadow-[var(--shadow-card)] transition-colors hover:bg-[var(--color-cta-primary-hover)] tabular-nums"
              >
                <span>
                  Explorar los {allProducts.length} productos del catálogo
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Curated Combos Band — Neutral Page */}
        {activeCombo ? (
          <section
            id="combos"
            className="scroll-mt-24 border-b border-[var(--border-subtle)] bg-[var(--surface-page)] py-14 sm:py-20"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
                    Combos listos para regalar.
                  </h2>
                  <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
                    Lleva sets curados con 10% de ahorro frente a los productos por
                    separado.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Elegir combo"
                  className="flex flex-wrap items-center gap-2"
                >
                  {comboLooks.map((combo, idx) => {
                    const isSelected = idx === selectedComboIdx;
                    return (
                      <button
                        key={combo.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedComboIdx(idx)}
                        className={`inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                            : "border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span className="font-mono opacity-80 tabular-nums">
                          {combo.index_label}
                        </span>
                        <span>{combo.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 items-center gap-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 shadow-[var(--shadow-card)] sm:p-8 lg:grid-cols-12">
                {/* Left Combo Visual */}
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-[var(--surface-tint)] sm:aspect-[4/3] lg:col-span-6">
                  <Image
                    src={activeCombo.image_url}
                    alt={activeCombo.image_alt}
                    fill
                    loading="lazy"
                    decoding="async"
                    sizes="(max-width: 1024px) 92vw, 560px"
                    className="studio-photo-adapt object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-[var(--badge-discount-bg)] px-3 py-1 text-xs font-bold text-[var(--badge-discount-text)] tabular-nums">
                    −{activeCombo.bundle_discount_percent}% Combo
                  </span>
                </div>

                {/* Right Combo Details & Individual Piece Triggers */}
                <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-accent)]">
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Combo {activeCombo.index_label} · {comboProducts.length}{" "}
                        piezas incluidas
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                      {activeCombo.headline}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {activeCombo.subcopy}
                    </p>
                  </div>

                  {/* Pieces inside the combo */}
                  <div className="space-y-2.5">
                    {comboProducts.map(({ pin, product }) => {
                      const variant = resolveDefaultVariant(product) ?? null;
                      return (
                        <div
                          key={pin.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-page)] p-3"
                        >
                          <Link
                            href={`/producto/${product.slug}`}
                            className="flex min-w-0 flex-1 items-center gap-3 hover:opacity-90"
                          >
                            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-tint)]">
                              <Image
                                src={product.image_url}
                                alt={product.image_alt}
                                fill
                                loading="lazy"
                                decoding="async"
                                sizes="48px"
                                className="object-cover"
                              />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
                                {product.name}
                              </span>
                              <span className="block text-xs text-[var(--text-secondary)] tabular-nums">
                                {pin.spot_label} ·{" "}
                                {formatPEN(product.price_cents)}
                              </span>
                            </span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => openSpotlight(product, variant, false)}
                            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] hover:text-[var(--text-accent)]"
                          >
                            Ver pieza
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <span className="block text-xs text-[var(--text-secondary)]">
                        Precio del combo
                      </span>
                      <div className="mt-0.5 flex items-baseline gap-2 tabular-nums">
                        <span className="font-display text-2xl font-bold text-[var(--text-primary)]">
                          {formatPEN(comboDiscountedCents)}
                        </span>
                        <span className="text-sm text-[var(--text-muted)] line-through">
                          {formatPEN(comboRawCents)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleAddCombo}
                        className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-6 text-sm font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)]"
                      >
                        {comboAddedId === activeCombo.id ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>Combo agregado</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Agregar combo completo</span>
                          </>
                        )}
                      </button>

                      <Link
                        href="/catalogo?oferta=1"
                        className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-tint)]"
                      >
                        <span>Ver ofertas</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* 3-Step Guide Band — Ice Cobalt Tint */}
        <section className="border-b border-[var(--border-subtle)] bg-[var(--surface-tint)] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
              Compra simple en 3 pasos.
            </h2>

            <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
              {PURCHASE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-6 shadow-[var(--shadow-card)]"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-tint)] font-mono text-xs font-bold text-[var(--text-accent)] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Light-first Shalom Shipping Section — Neutral Page */}
        <section
          id="envios"
          className="scroll-mt-24 bg-[var(--surface-page)] py-14 sm:py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl leading-[0.98] font-bold tracking-[-0.035em] text-[var(--text-primary)] sm:text-5xl">
                Envíos a todo el Perú.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Confirmamos stock real antes de despachar y calculamos
                automáticamente tu tarifa Shalom según peso y dimensiones del
                carrito (desde S/ 8.00 en Paquete XXS).
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="https://wa.me/51936081881"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-whatsapp)] px-5 text-sm font-semibold text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Consultar por WhatsApp</span>
                </a>

                <Link
                  href="/cambios-y-devoluciones"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] hover:text-[var(--text-accent)]"
                >
                  Política de cambios
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <dl className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-5 py-2 shadow-[var(--shadow-card)] sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-2 py-4">
                  <dt className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Modalidad de entrega
                  </dt>
                  <dd className="text-sm font-semibold text-[var(--text-primary)]">
                    Agencia Shalom a todo el Perú
                  </dd>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 py-4">
                  <dt className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Plazo y tarifa
                  </dt>
                  <dd className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                    2–4 días hábiles · Desde S/ 8.00 (Paquete XXS)
                  </dd>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 py-4">
                  <dt className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Cambios y pago seguro
                  </dt>
                  <dd className="text-sm font-semibold text-[var(--text-accent)]">
                    7 días · Yape / Plin / Tarjeta
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      {hasOpenedSpotlight ? (
        <Suspense fallback={null}>
          <ProductSpotlightModal
            product={inspected?.product ?? null}
            initialVariant={inspected?.variant ?? null}
            useSharedLayout={inspected?.fromCard ?? false}
            onClose={() => setInspected(null)}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
