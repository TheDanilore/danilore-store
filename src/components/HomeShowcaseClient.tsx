"use client";

import {
  ArrowRight,
  ArrowUpDown,
  Check,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { CategoryFilter, SortOption } from "@/components/CategoryBar";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { SiteFooter } from "@/components/SiteFooter";
import { PriceTag } from "@/components/ui/PriceTag";
import { resolveDefaultVariant, useCart } from "@/context/cart-context";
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

export function HomeShowcaseClient({
  categories,
  allProducts,
  heroLooks,
}: HomeShowcaseClientProps) {
  const router = useRouter();
  const { items, addItem, addBundle, openDrawer } = useCart();
  const { prefersReducedMotion } = usePointerCapabilities();

  const [heroSearch, setHeroSearch] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroAddedId, setHeroAddedId] = useState<string | null>(null);
  const [comboFeedback, setComboFeedback] = useState<Record<string, string>>(
    {}
  );
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [showAllProducts, setShowAllProducts] = useState(false);

  const [inspected, setInspected] = useState<{
    product: ProductWithDetails;
    variant: ProductVariantRow | null;
    fromCard: boolean;
  } | null>(null);
  const [hasOpenedSpotlight, setHasOpenedSpotlight] = useState(false);
  const addTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addTimerRef.current !== null) {
        window.clearTimeout(addTimerRef.current);
      }
    };
  }, []);

  const openSpotlight = (
    product: ProductWithDetails,
    variant: ProductVariantRow | null,
    fromCard: boolean
  ) => {
    setHasOpenedSpotlight(true);
    setInspected({ product, variant, fromCard });
  };

  const heroProducts = useMemo(() => {
    const featured = allProducts.filter((p) => p.is_featured);
    return (featured.length > 0 ? featured : allProducts).slice(0, 4);
  }, [allProducts]);

  const activeHeroProduct = heroProducts[heroIndex] ?? heroProducts[0];
  const activeHeroVariant = activeHeroProduct
    ? resolveDefaultVariant(activeHeroProduct)
    : undefined;
  const activeHeroInBag = activeHeroVariant
    ? (items.find((i) => i.variant.id === activeHeroVariant.id)?.quantity ?? 0)
    : 0;
  const activeHeroAtLimit =
    !activeHeroVariant ||
    activeHeroVariant.stock <= 0 ||
    activeHeroInBag >= activeHeroVariant.stock;

  const productById = useMemo(
    () => new Map(allProducts.map((p) => [p.id, p])),
    [allProducts]
  );

  const categoryCards = useMemo(() => {
    return categories.map((cat) => {
      const catProducts = allProducts.filter((p) => p.category_id === cat.id);
      const lead = catProducts[0];
      return {
        category: cat,
        count: catProducts.length,
        imageUrl: lead?.image_url ?? "/images/prod-pulsera-eslabon.jpg",
        imageAlt: lead?.image_alt ?? cat.name,
      };
    });
  }, [categories, allProducts]);

  const countsBySlug = useMemo(() => {
    const counts: Record<string, number> = { all: allProducts.length };
    for (const c of categories) counts[c.slug] = 0;
    for (const p of allProducts) {
      counts[p.category.slug] = (counts[p.category.slug] ?? 0) + 1;
    }
    return counts as Record<CategoryFilter, number>;
  }, [categories, allProducts]);

  const filteredGridProducts = useMemo(() => {
    const list =
      activeCategory === "all"
        ? [...allProducts]
        : allProducts.filter((p) => p.category.slug === activeCategory);

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price_cents - b.price_cents);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price_cents - a.price_cents);
    } else {
      list.sort((a, b) => a.sort_order - b.sort_order);
    }
    return list;
  }, [allProducts, activeCategory, sortBy]);

  const visibleGridProducts = useMemo(() => {
    if (activeCategory !== "all" || showAllProducts) {
      return filteredGridProducts;
    }
    return filteredGridProducts.slice(0, 8);
  }, [filteredGridProducts, activeCategory, showAllProducts]);

  const comboCards = useMemo(() => {
    return heroLooks
      .map((combo) => {
        const products = combo.pins
          .map((pin) => productById.get(pin.product_id))
          .filter((p): p is ProductWithDetails => Boolean(p));
        const rawTotalCents = products.reduce(
          (sum, p) => sum + p.price_cents,
          0
        );
        const finalTotalCents = Math.round(
          rawTotalCents * (1 - combo.bundle_discount_percent / 100)
        );
        return {
          combo,
          products,
          rawTotalCents,
          finalTotalCents,
        };
      })
      .filter((entry) => entry.products.length > 0);
  }, [heroLooks, productById]);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    router.push(q ? `/catalogo?q=${encodeURIComponent(q)}` : "/catalogo");
  };

  const handleJumpToStore = () => {
    const el = document.getElementById("tienda");
    el?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  const handleHeroQuickAdd = (product: ProductWithDetails) => {
    const chosen = resolveDefaultVariant(product);
    const res = addItem(product, chosen, false);
    if (!res.added) return;
    setHeroAddedId(product.id);
    if (addTimerRef.current !== null) {
      window.clearTimeout(addTimerRef.current);
    }
    addTimerRef.current = window.setTimeout(() => {
      setHeroAddedId((curr) => (curr === product.id ? null : curr));
    }, 1500);
  };

  const handleAddCombo = (
    comboId: string,
    comboProducts: ProductWithDetails[]
  ) => {
    const { addedCount, skippedCount } = addBundle(comboProducts);
    if (addedCount === 0) {
      setComboFeedback((prev) => ({
        ...prev,
        [comboId]: "Todas las piezas del combo ya están en tu bolsa al máximo.",
      }));
    } else if (skippedCount > 0) {
      setComboFeedback((prev) => ({
        ...prev,
        [comboId]: `Agregados ${addedCount} productos (${skippedCount} al límite).`,
      }));
    } else {
      setComboFeedback((prev) => ({
        ...prev,
        [comboId]: "Combo agregado con 10% de descuento.",
      }));
    }
  };

  return (
    <div className="min-h-dvh bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar />

      <main>
        {/* E-commerce Obsidian Hero */}
        <section
          data-surface="obsidian"
          className="relative overflow-hidden bg-[var(--surface-obsidian)] pt-22 pb-12 text-[var(--text-on-dark)] sm:pb-14 md:pt-26 lg:pb-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 72% 36%, rgba(200, 122, 75, 0.16) 0%, rgba(17, 17, 19, 0) 56%)",
            }}
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Column: Store Headline, Inline Search & CTAs */}
              <div className="flex flex-col gap-5 sm:gap-6 lg:col-span-6">
                <div>
                  <h1 className="font-display text-4xl leading-[0.96] font-bold tracking-[-0.04em] text-[var(--text-on-dark)] sm:text-5xl xl:text-6xl">
                    Accesorios, regalos y tech en un solo lugar.
                  </h1>
                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--text-secondary-on-dark)] sm:mt-5 sm:text-base">
                    Joyería en acero 316L, sets para pareja, peluches virales,
                    juegos y tecnología en stock real. Envíos a todo el Perú por
                    Shalom desde S/ 8.00.
                  </p>
                </div>

                <form
                  onSubmit={handleHeroSearchSubmit}
                  className="flex max-w-lg items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] p-1.5 pl-4 focus-within:border-[var(--color-cta-primary)]"
                >
                  <Search
                    className="h-4 w-4 shrink-0 text-[var(--text-muted-on-dark)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    data-hotkey-ignore="true"
                    placeholder="Buscar pulsera, koala, auriculares, regalo..."
                    aria-label="Buscar productos en la tienda"
                    className="search-input-clean min-h-11 w-full bg-transparent text-base text-[var(--text-on-dark)] placeholder:text-[var(--text-muted-on-dark)] sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-[var(--color-cta-primary)] px-5 text-xs font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)]"
                  >
                    Buscar
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleJumpToStore}
                    className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-full bg-[var(--text-on-dark)] px-6 py-3 text-sm font-semibold text-[var(--surface-obsidian)] transition-transform duration-200 hover:scale-[1.02] lg:min-h-11"
                  >
                    <span>Explorar productos</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <Link
                    href="/catalogo?oferta=1"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-[var(--text-on-dark)] transition-colors hover:border-[var(--color-cta-primary)] hover:bg-white/10 lg:min-h-11"
                  >
                    <span>Ver ofertas (−%)</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: Destacado de la tienda (4-Product Interactive Spotlight) */}
              {activeHeroProduct ? (
                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-3xl border border-white/12 bg-[var(--surface-obsidian-elevated)] p-4 sm:p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold tracking-wider text-[var(--text-accent-on-dark)] uppercase">
                        Destacado de la tienda
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted-on-dark)] tabular-nums">
                        {String(heroIndex + 1).padStart(2, "0")} /{" "}
                        {String(heroProducts.length).padStart(2, "0")}
                      </span>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeHeroProduct.id}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 8 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -6 }
                        }
                        transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                        className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            openSpotlight(activeHeroProduct, null, false)
                          }
                          aria-label={`Ver detalles de ${activeHeroProduct.name}`}
                          className="group relative aspect-square w-full cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[var(--surface-card)] sm:col-span-6"
                        >
                          <Image
                            src={activeHeroProduct.image_url}
                            alt={activeHeroProduct.image_alt}
                            fill
                            preload={heroIndex === 0}
                            decoding="async"
                            quality={85}
                            sizes="(max-width: 640px) 90vw, 280px"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                          {activeHeroProduct.badge ? (
                            <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-[var(--badge-editorial-bg)] px-2.5 py-1 text-xs font-medium text-[var(--badge-editorial-text)]">
                              {activeHeroProduct.badge}
                            </span>
                          ) : null}
                        </button>

                        <div className="flex flex-col justify-between gap-4 sm:col-span-6">
                          <div>
                            <p className="text-xs font-semibold text-[var(--text-accent-on-dark)]">
                              {activeHeroProduct.category.name}
                            </p>
                            <h2 className="mt-1 font-display text-2xl leading-tight font-bold tracking-tight text-[var(--text-on-dark)]">
                              <Link
                                href={`/producto/${activeHeroProduct.slug}`}
                                className="hover:underline"
                              >
                                {activeHeroProduct.name}
                              </Link>
                            </h2>
                            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary-on-dark)]">
                              {activeHeroProduct.subtitle}
                            </p>

                            <div className="mt-4">
                              <PriceTag
                                priceCents={activeHeroProduct.price_cents}
                                compareAtCents={
                                  activeHeroProduct.compare_at_cents
                                }
                                size="lg"
                                tone="dark"
                              />
                            </div>
                          </div>

                          <div className="flex flex-col gap-2">
                            <button
                              type="button"
                              disabled={activeHeroAtLimit}
                              onClick={() =>
                                handleHeroQuickAdd(activeHeroProduct)
                              }
                              className={`inline-flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold transition-colors lg:min-h-11 ${
                                activeHeroAtLimit
                                  ? "cursor-not-allowed bg-white/15 text-[var(--text-muted-on-dark)]"
                                  : heroAddedId === activeHeroProduct.id
                                    ? "cursor-pointer bg-[var(--text-on-dark)] text-[var(--surface-obsidian)]"
                                    : "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] hover:bg-[var(--color-cta-primary-hover)]"
                              }`}
                            >
                              {activeHeroAtLimit ? (
                                <span>En stock máximo</span>
                              ) : heroAddedId === activeHeroProduct.id ? (
                                <>
                                  <Check className="h-4 w-4" aria-hidden="true" />
                                  <span>Listo en bolsa</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="h-4 w-4" aria-hidden="true" />
                                  <span>
                                    Agregar ·{" "}
                                    {formatPEN(activeHeroProduct.price_cents)}
                                  </span>
                                </>
                              )}
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  openSpotlight(activeHeroProduct, null, false)
                                }
                                className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-[var(--text-on-dark)] hover:bg-white/10"
                              >
                                Vista rápida
                              </button>
                              {activeHeroInBag > 0 ? (
                                <button
                                  type="button"
                                  onClick={openDrawer}
                                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[var(--color-cta-primary)]/50 bg-[var(--color-cta-primary)]/15 px-3.5 text-xs font-semibold text-[var(--text-accent-on-dark)] tabular-nums"
                                >
                                  Bolsa ({activeHeroInBag})
                                </button>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* 4-Item Thumbnail Switcher */}
                    <div
                      role="tablist"
                      aria-label="Productos destacados de portada"
                      className="mt-4 grid grid-cols-4 gap-2 border-t border-white/10 pt-3.5"
                    >
                      {heroProducts.map((prod, idx) => {
                        const isSelected = idx === heroIndex;
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setHeroIndex(idx)}
                            className={`flex min-h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-xl border p-1.5 text-left transition-colors ${
                              isSelected
                                ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)]/15"
                                : "border-white/10 bg-white/[0.03] hover:border-white/25"
                            }`}
                          >
                            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[var(--surface-card)]">
                              <Image
                                src={prod.image_url}
                                alt={prod.image_alt}
                                fill
                                sizes="36px"
                                className="object-cover"
                              />
                            </div>
                            <span className="hidden min-w-0 truncate text-xs font-medium text-[var(--text-on-dark)] sm:block">
                              {prod.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* Semantic Trust Strip */}
        <section
          aria-label="Pagos, envíos y garantías"
          data-surface="obsidian"
          className="border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian-soft)] px-4 py-3.5 text-xs text-[var(--text-secondary-on-dark)] sm:px-8"
        >
          <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2">
            <li>Yape · Plin · Tarjeta · Transferencia</li>
            <li>Envío Shalom desde S/ 8.00</li>
            <li>Cambios en 7 días</li>
            <li>Pedido rápido por WhatsApp</li>
          </ul>
        </section>

        {/* Category Discovery Cards */}
        <section
          aria-labelledby="home-categories-heading"
          className="border-b border-[var(--border-subtle)] bg-[var(--surface-page)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="home-categories-heading"
                  className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl"
                >
                  Explora por categoría.
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
                  Cuatro líneas esenciales pensadas para regalar, usar a diario y
                  equipar tu espacio.
                </p>
              </div>
              <Link
                href="/catalogo"
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-[var(--text-accent-accessible)] underline"
              >
                <span>Ver los {allProducts.length} productos del catálogo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {categoryCards.map(({ category, count, imageUrl, imageAlt }) => (
                <Link
                  key={category.id}
                  href={`/catalogo?categoria=${encodeURIComponent(category.slug)}`}
                  className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-card)]/65 transition-colors hover:border-[var(--color-cta-primary)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-card)]">
                    <Image
                      src={imageUrl}
                      alt={imageAlt}
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 640px) 46vw, 25vw"
                      className="studio-photo-adapt object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-2 p-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                          {category.name}
                        </h3>
                        <span className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                          {count}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                        {category.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[var(--text-accent-accessible)]">
                      <span>Explorar</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Shoppable Store Grid directly on Homepage */}
        <section
          id="tienda"
          aria-labelledby="home-store-heading"
          className="scroll-mt-24 border-b border-[var(--border-subtle)] bg-[var(--surface-page)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="home-store-heading"
                  className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl"
                >
                  Nuestros productos.
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
                  Compra directo con envío automático Shalom o abre la vista
                  rápida para revisar variantes y medidas.
                </p>
              </div>
              <Link
                href="/catalogo"
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-[var(--text-accent-accessible)] underline"
              >
                <span>Ir al catálogo con filtros</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {/* Category Filter Pills + Sort */}
            <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div
                role="group"
                aria-label="Filtrar productos en tienda"
                className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
              >
                <button
                  type="button"
                  aria-pressed={activeCategory === "all"}
                  onClick={() => setActiveCategory("all")}
                  className={`min-h-11 shrink-0 cursor-pointer touch-manipulation rounded-full px-4 text-xs font-semibold transition-colors ${
                    activeCategory === "all"
                      ? "bg-[var(--color-cta-dark)] text-[var(--color-cta-dark-ink)]"
                      : "border border-[var(--border-subtle)] bg-[var(--surface-card)]/75 text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  Todos ({countsBySlug.all ?? 0})
                </button>
                {categories.map((cat) => {
                  const isActive = activeCategory === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveCategory(cat.slug)}
                      className={`min-h-11 shrink-0 cursor-pointer touch-manipulation rounded-full px-4 text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-[var(--color-cta-dark)] text-[var(--color-cta-dark-ink)]"
                          : "border border-[var(--border-subtle)] bg-[var(--surface-card)]/75 text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      {cat.name} ({countsBySlug[cat.slug] ?? 0})
                    </button>
                  );
                })}
              </div>

              <label
                htmlFor="home-store-sort"
                className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)]/75 px-4 text-xs font-medium text-[var(--text-primary)] md:self-auto"
              >
                <ArrowUpDown
                  className="h-3.5 w-3.5 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <span className="sr-only">Ordenar productos</span>
                <select
                  id="home-store-sort"
                  name="home_store_sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="cursor-pointer bg-transparent text-xs font-semibold text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="featured">Destacados</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {visibleGridProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={idx}
                  disableLayoutAnimation
                  onInspect={openSpotlight}
                />
              ))}
            </div>

            {activeCategory === "all" &&
            !showAllProducts &&
            filteredGridProducts.length > 8 ? (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllProducts(true)}
                  className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-6 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] lg:min-h-11"
                >
                  <span>
                    Ver todos los productos ({filteredGridProducts.length})
                  </span>
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {/* E-commerce Combos (−10% Automatic Bundle Discount) */}
        {comboCards.length > 0 ? (
          <section
            id="combos"
            aria-labelledby="home-combos-heading"
            className="scroll-mt-24 bg-[var(--surface-page)] py-12 sm:py-16"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id="home-combos-heading"
                    className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl"
                  >
                    Combos con 10% de ahorro.
                  </h2>
                  <p className="mt-1.5 max-w-lg text-sm text-[var(--text-secondary)]">
                    Arma combinaciones listas para regalar o usar. El descuento
                    se aplica automáticamente al reunir las 3 piezas en tu bolsa.
                  </p>
                </div>
                <Link
                  href="/vitrina"
                  className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-[var(--text-accent-accessible)] underline"
                >
                  <span>Explorar en Vitrina</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {comboCards.map(
                  ({ combo, products, rawTotalCents, finalTotalCents }) => (
                    <article
                      key={combo.id}
                      className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)]/70 p-5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                              {combo.title}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                              {combo.subcopy}
                            </p>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--color-cta-primary)] px-2.5 py-1 text-xs font-bold text-[var(--color-cta-primary-ink)] tabular-nums">
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            <span>−{combo.bundle_discount_percent}%</span>
                          </span>
                        </div>

                        <ul className="mt-4 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                          {products.map((item) => (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => openSpotlight(item, null, false)}
                                className="flex w-full cursor-pointer items-center gap-3 py-2.5 text-left transition-opacity hover:opacity-80"
                              >
                                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-page)]">
                                  <Image
                                    src={item.image_url}
                                    alt={item.image_alt}
                                    fill
                                    loading="lazy"
                                    sizes="48px"
                                    className="object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                    {item.name}
                                  </p>
                                  <p className="truncate text-xs text-[var(--text-secondary)]">
                                    {item.subtitle}
                                  </p>
                                </div>
                                <span className="shrink-0 text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                                  {formatPEN(item.price_cents)}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 space-y-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-xs font-medium text-[var(--text-secondary)]">
                            Total combo ({products.length} piezas)
                          </span>
                          <div className="flex items-baseline gap-2 tabular-nums">
                            <span className="text-xs text-[var(--text-secondary)] line-through">
                              {formatPEN(rawTotalCents)}
                            </span>
                            <span className="font-display text-lg font-bold text-[var(--text-primary)]">
                              {formatPEN(finalTotalCents)}
                            </span>
                          </div>
                        </div>

                        {comboFeedback[combo.id] ? (
                          <p
                            role="status"
                            aria-live="polite"
                            className="text-xs font-semibold text-[var(--text-accent-accessible)]"
                          >
                            {comboFeedback[combo.id]}
                          </p>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => handleAddCombo(combo.id, products)}
                          className="inline-flex min-h-12 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-cta-dark)] px-5 text-xs font-semibold text-[var(--color-cta-dark-ink)] transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)] lg:min-h-11"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            Agregar combo (−{combo.bundle_discount_percent}%)
                          </span>
                        </button>
                      </div>
                    </article>
                  )
                )}
              </div>
            </div>
          </section>
        ) : null}

        {/* Monolith Closing Dispatch & Transparent Courier Tariffs */}
        <section
          id="envios"
          data-surface="obsidian"
          className="scroll-mt-24 bg-[var(--surface-obsidian)] py-14 text-[var(--text-on-dark)] sm:py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl leading-[0.98] font-bold tracking-[-0.035em] text-[var(--text-on-dark)] sm:text-5xl">
                Envíos a todo el Perú.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-muted-on-dark)] sm:text-base">
                Confirmamos stock y calculamos automáticamente tu tarifa Shalom
                según el peso y tamaño del carrito (desde S/ 8.00 en paquete XXS).
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="https://wa.me/51936081881"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-cta-primary-ink)] transition-transform duration-150 hover:scale-[1.02] lg:min-h-11"
                >
                  Consultar por WhatsApp
                </a>
                <Link
                  href="/cambios-y-devoluciones"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-[var(--text-on-dark)] transition-colors hover:bg-white/10 lg:min-h-11"
                >
                  Política de cambios
                </Link>
              </div>
            </div>

            <dl className="divide-y divide-white/12 border-y border-white/12 lg:col-span-6">
              <div className="flex flex-col gap-1 py-4 min-[380px]:flex-row min-[380px]:items-baseline min-[380px]:justify-between min-[380px]:gap-6">
                <dt className="text-xs font-medium tracking-wide text-[var(--text-muted-on-dark)] uppercase">
                  Modalidad de entrega
                </dt>
                <dd className="font-display text-base font-semibold text-[var(--text-on-dark)] tabular-nums min-[380px]:text-right">
                  Agencia Shalom a todo el Perú
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-4 min-[380px]:flex-row min-[380px]:items-baseline min-[380px]:justify-between min-[380px]:gap-6">
                <dt className="text-xs font-medium tracking-wide text-[var(--text-muted-on-dark)] uppercase">
                  Plazo y tarifa
                </dt>
                <dd className="font-display text-base font-semibold text-[var(--text-on-dark)] tabular-nums min-[380px]:text-right">
                  2–4 días hábiles · Desde S/ 8.00 (Paquete XXS)
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-4 min-[380px]:flex-row min-[380px]:items-baseline min-[380px]:justify-between min-[380px]:gap-6">
                <dt className="text-xs font-medium tracking-wide text-[var(--text-muted-on-dark)] uppercase">
                  Cambios y pago seguro
                </dt>
                <dd className="font-display text-base font-semibold text-[var(--text-accent-on-dark)] tabular-nums min-[380px]:text-right">
                  7 días · Yape / Plin / Tarjeta
                </dd>
              </div>
            </dl>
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
