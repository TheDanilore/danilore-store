"use client";

import {
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Check,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import type { CategoryFilter, SortOption } from "@/components/CategoryBar";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { SiteFooter } from "@/components/SiteFooter";
import { PriceTag } from "@/components/ui/PriceTag";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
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

const SHORT_HERO_LABELS: Record<string, string> = {
  "prod-pulsera-eslabon": "Cadena 7 mm",
  "prod-pulseras-furia-duo": "Dúo Nocturno",
  "prod-koala-respiracion-luz": "Koala Luz",
  "prod-auriculares-bt53": "Audífonos BT",
};

const PURCHASE_STEPS = [
  {
    step: "1",
    title: "Elige tus productos o combos",
    description:
      "Explora joyería en acero 316L, regalos para pareja, juegos y tecnología en stock real con precios claros en Soles.",
  },
  {
    step: "2",
    title: "Calculamos tu envío Shalom al instante",
    description:
      "Tu bolsa evalúa automáticamente peso y medidas para aplicar Paquete XXS desde S/ 8.00 o el tramo exacto a tu agencia.",
  },
  {
    step: "3",
    title: "Paga fácil y recibe en todo el Perú",
    description:
      "Confirma tu pedido por WhatsApp con Yape, Plin, transferencia o tarjeta, con cambios garantizados dentro de 7 días.",
  },
] as const;

export function HomeShowcaseClient({
  categories,
  allProducts,
  heroLooks,
}: HomeShowcaseClientProps) {
  const { items, addItem, addBundle, openDrawer } = useCart();
  const { prefersReducedMotion } = usePointerCapabilities();

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroAddedId, setHeroAddedId] = useState<string | null>(null);
  const [comboFeedback, setComboFeedback] = useState<Record<string, string>>(
    {}
  );
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [storeSearch, setStoreSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [isPending, startTransition] = useTransition();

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
    const q = storeSearch.trim().toLowerCase();
    const matched = q
      ? allProducts.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.subtitle.toLowerCase().includes(q) ||
            p.material.toLowerCase().includes(q) ||
            p.category.name.toLowerCase().includes(q)
        )
      : allProducts;

    const counts: Record<string, number> = { all: matched.length };
    for (const c of categories) counts[c.slug] = 0;
    for (const p of matched) {
      counts[p.category.slug] = (counts[p.category.slug] ?? 0) + 1;
    }
    return counts as Record<CategoryFilter, number>;
  }, [categories, allProducts, storeSearch]);

  const filteredGridProducts = useMemo(() => {
    const q = storeSearch.trim().toLowerCase();
    const list = allProducts.filter((p) => {
      if (activeCategory !== "all" && p.category.slug !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price_cents - b.price_cents);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price_cents - a.price_cents);
    } else {
      list.sort((a, b) => a.sort_order - b.sort_order);
    }
    return list;
  }, [allProducts, activeCategory, sortBy, storeSearch]);

  const visibleGridProducts = useMemo(() => {
    if (activeCategory !== "all" || storeSearch.trim() || showAllProducts) {
      return filteredGridProducts;
    }
    return filteredGridProducts.slice(0, 8);
  }, [filteredGridProducts, activeCategory, storeSearch, showAllProducts]);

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

  const handleJumpToStore = () => {
    const el = document.getElementById("tienda");
    el?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  const handleSelectCategory = (nextCat: CategoryFilter) => {
    startTransition(() => {
      setActiveCategory(nextCat);
    });
  };

  const handleChangeSort = (nextSort: SortOption) => {
    startTransition(() => {
      setSortBy(nextSort);
    });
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

  const heroWhatsappHref = `https://wa.me/51936081881?text=${encodeURIComponent(
    "Hola Danilore Store, quiero consultar o hacer un pedido."
  )}`;

  return (
    <div className="min-h-dvh bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar />

      <main>
        {/* Luminous Cobalt-Tinted Hero Stage */}
        <section
          aria-labelledby="home-hero-heading"
          className="hero-tint-glow relative overflow-hidden bg-[var(--surface-tint)] pt-24 pb-12 text-[var(--text-primary)] sm:pb-14 md:pt-28 md:pb-16"
        >
          <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Column: Direct Value Prop + 2-CTA Hierarchy + Trust Signals */}
              <div className="flex flex-col justify-center gap-5 lg:col-span-5">
                <div className="space-y-3">
                  <h1
                    id="home-hero-heading"
                    className="font-display text-4xl leading-[0.98] font-bold tracking-[-0.035em] text-balance text-[var(--text-primary)] sm:text-5xl xl:text-[3.5rem]"
                  >
                    Accesorios, regalos y tech listos para enviar.
                  </h1>
                  <p className="max-w-lg text-sm leading-relaxed text-pretty text-[var(--text-secondary)] sm:text-base lg:text-lg">
                    Joyería en acero 316L, sets para pareja, peluches virales,
                    juegos y tecnología en stock real con envío a todo el Perú.
                  </p>
                </div>

                {/* Clear 2-Action Hierarchy */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                  <button
                    type="button"
                    onClick={handleJumpToStore}
                    className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-6 text-sm font-semibold text-[var(--color-cta-primary-ink)] shadow-sm transition-colors hover:bg-[var(--color-cta-primary-hover)]"
                  >
                    <span>Explorar productos</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>

                  <ShortcutTooltip label="Consultar directo por WhatsApp">
                    <a
                      href={heroWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition-colors hover:border-[var(--color-whatsapp)] hover:text-[var(--text-whatsapp-accessible)]"
                    >
                      <MessageCircle
                        className="h-4 w-4 shrink-0 text-[var(--text-whatsapp-accessible)]"
                        aria-hidden="true"
                      />
                      <span>Pedir por WhatsApp</span>
                    </a>
                  </ShortcutTooltip>
                </div>

                <ul
                  aria-label="Beneficios y envíos"
                  className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs font-medium text-[var(--text-secondary)]"
                >
                  <li className="flex items-center gap-1.5 whitespace-nowrap">
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 text-[var(--text-accent-accessible)]"
                      aria-hidden="true"
                    />
                    <span>Yape · Plin · Tarjeta</span>
                  </li>
                  <li className="flex items-center gap-1.5 whitespace-nowrap">
                    <Truck
                      className="h-4 w-4 shrink-0 text-[var(--text-accent-accessible)]"
                      aria-hidden="true"
                    />
                    <span>Shalom desde S/ 8.00</span>
                  </li>
                  <li className="flex items-center gap-1.5 whitespace-nowrap">
                    <RefreshCw
                      className="h-4 w-4 shrink-0 text-[var(--text-accent-accessible)]"
                      aria-hidden="true"
                    />
                    <span>Cambios en 7 días</span>
                  </li>
                </ul>
              </div>

              {/* Right Column: Elevated White Spotlight Stage */}
              {activeHeroProduct ? (
                <div className="lg:col-span-7">
                  <div className="overflow-hidden rounded-[var(--radius-stage)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4 shadow-[var(--shadow-stage)] sm:p-5">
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
                        className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            openSpotlight(activeHeroProduct, null, false)
                          }
                          aria-label={`Ver detalles de ${activeHeroProduct.name}`}
                          className="group relative aspect-square w-full cursor-pointer overflow-hidden rounded-[calc(var(--radius-stage)-0.35rem)] border border-[var(--border-subtle)] bg-[var(--surface-tint)] sm:col-span-6"
                        >
                          <Image
                            src={activeHeroProduct.image_url}
                            alt={activeHeroProduct.image_alt}
                            fill
                            preload={heroIndex === 0}
                            decoding="async"
                            quality={85}
                            sizes="(max-width: 640px) 90vw, 320px"
                            className="studio-photo-adapt object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                          {activeHeroProduct.badge ? (
                            <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-[var(--badge-editorial-bg)] px-2.5 py-1 text-xs font-medium text-[var(--badge-editorial-text)]">
                              {activeHeroProduct.badge}
                            </span>
                          ) : null}
                        </button>

                        <div className="flex flex-col justify-between gap-4 sm:col-span-6">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[var(--text-accent-accessible)]">
                                {activeHeroProduct.category.name}
                              </span>
                              <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                                {String(heroIndex + 1).padStart(2, "0")} /{" "}
                                {String(heroProducts.length).padStart(2, "0")}
                              </span>
                            </div>

                            <h2 className="mt-1.5 font-display text-2xl leading-tight font-bold tracking-tight text-[var(--text-primary)]">
                              <Link
                                href={`/producto/${activeHeroProduct.slug}`}
                                className="hover:underline"
                              >
                                {activeHeroProduct.name}
                              </Link>
                            </h2>
                            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                              {activeHeroProduct.subtitle}
                            </p>

                            <div className="mt-4">
                              <PriceTag
                                priceCents={activeHeroProduct.price_cents}
                                compareAtCents={
                                  activeHeroProduct.compare_at_cents
                                }
                                size="lg"
                                tone="light"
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
                                  ? "cursor-not-allowed border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)]"
                                  : heroAddedId === activeHeroProduct.id
                                    ? "cursor-pointer bg-[var(--color-whatsapp)] text-[var(--color-whatsapp-ink)]"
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
                                className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-page)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] hover:text-[var(--text-accent-accessible)]"
                              >
                                Vista rápida
                              </button>
                              {activeHeroInBag > 0 ? (
                                <button
                                  type="button"
                                  onClick={openDrawer}
                                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[var(--color-cta-primary)] bg-[var(--surface-tint)] px-3.5 text-xs font-semibold text-[var(--text-accent-accessible)] tabular-nums"
                                >
                                  Bolsa ({activeHeroInBag})
                                </button>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Clean 4-Item Product Switcher with crisp short labels */}
                    <div
                      role="tablist"
                      aria-label="Productos destacados de portada"
                      className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3.5 sm:grid-cols-4"
                    >
                      {heroProducts.map((prod, idx) => {
                        const isSelected = idx === heroIndex;
                        const shortLabel =
                          SHORT_HERO_LABELS[prod.id] ?? prod.name;
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setHeroIndex(idx)}
                            className={`flex min-h-12 cursor-pointer touch-manipulation items-center gap-2.5 rounded-xl border p-2 text-left transition-colors ${
                              isSelected
                                ? "border-[var(--color-cta-primary)] bg-[var(--surface-tint)]"
                                : "border-[var(--border-subtle)] bg-[var(--surface-page)] hover:border-[var(--border-strong)]"
                            }`}
                          >
                            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[var(--surface-elevated)]">
                              <Image
                                src={prod.image_url}
                                alt=""
                                fill
                                sizes="36px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">
                                {shortLabel}
                              </span>
                              <span className="block text-xs font-medium text-[var(--text-accent-accessible)] tabular-nums">
                                {formatPEN(prod.price_cents)}
                              </span>
                            </div>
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

        {/* Category Discovery Cards */}
        <section
          aria-labelledby="home-categories-heading"
          className="border-y border-[var(--border-subtle)] bg-[var(--surface-page)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="home-categories-heading"
                  className="font-display text-3xl font-bold tracking-[-0.03em] text-balance text-[var(--text-primary)] sm:text-4xl"
                >
                  Explora por categoría.
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)] sm:text-base">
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
                  className="group flex flex-col rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-2.5 shadow-[var(--shadow-card)] transition-all hover:border-[var(--color-cta-primary)] sm:p-3"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[calc(var(--radius-card)-0.3rem)] bg-[var(--surface-tint)]">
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
                  <div className="mt-3 flex flex-1 items-center justify-between gap-2 px-1 pb-1">
                    <div className="min-w-0">
                      <h3 className="font-display text-base leading-tight font-bold text-[var(--text-primary)] sm:text-lg">
                        {category.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {count} {count === 1 ? "producto" : "productos"} ·{" "}
                        {category.description}
                      </p>
                    </div>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-tint)] text-[var(--text-accent-accessible)] transition-colors group-hover:bg-[var(--color-cta-primary)] group-hover:text-[var(--color-cta-primary-ink)]">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Shoppable Store Grid on Tinted Canvas */}
        <section
          id="tienda"
          aria-labelledby="home-store-heading"
          aria-busy={isPending}
          className="scroll-mt-24 bg-[var(--surface-tint)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="home-store-heading"
                  className="font-display text-3xl font-bold tracking-[-0.03em] text-balance text-[var(--text-primary)] sm:text-4xl"
                >
                  Nuestros productos.
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)] sm:text-base">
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

            {/* Category Pills + Quick Filter Search + Sort */}
            <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="group"
                aria-label="Filtrar productos en tienda"
                className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
              >
                <button
                  type="button"
                  aria-pressed={activeCategory === "all"}
                  onClick={() => handleSelectCategory("all")}
                  className={`min-h-11 shrink-0 cursor-pointer touch-manipulation rounded-full px-4 text-xs font-semibold transition-colors ${
                    activeCategory === "all"
                      ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                      : "border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--color-cta-primary)]"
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
                      onClick={() => handleSelectCategory(cat.slug)}
                      className={`min-h-11 shrink-0 cursor-pointer touch-manipulation rounded-full px-4 text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                          : "border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--color-cta-primary)]"
                      }`}
                    >
                      {cat.name} ({countsBySlug[cat.slug] ?? 0})
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3.5 focus-within:border-[var(--color-cta-primary)] sm:w-56 sm:flex-none">
                  <Search
                    className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={storeSearch}
                    onChange={(e) => {
                      const val = e.target.value;
                      startTransition(() => setStoreSearch(val));
                    }}
                    data-hotkey-ignore="true"
                    placeholder="Filtrar por nombre..."
                    aria-label="Filtrar productos por texto"
                    className="search-input-clean min-h-11 w-full bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] sm:text-xs"
                  />
                  {storeSearch ? (
                    <button
                      type="button"
                      onClick={() => startTransition(() => setStoreSearch(""))}
                      aria-label="Limpiar filtro"
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                <label
                  htmlFor="home-store-sort"
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 text-xs font-medium text-[var(--text-primary)]"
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
                    onChange={(e) =>
                      handleChangeSort(e.target.value as SortOption)
                    }
                    className="cursor-pointer bg-transparent text-xs font-semibold text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="featured">Destacados</option>
                    <option value="price-asc">Menor precio</option>
                    <option value="price-desc">Mayor precio</option>
                  </select>
                </label>
              </div>
            </div>

            {visibleGridProducts.length === 0 ? (
              <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-8 text-center shadow-[var(--shadow-card)] sm:p-10">
                <p className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  No encontramos productos para esa búsqueda.
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                  Restablece el filtro para ver los {allProducts.length}{" "}
                  productos disponibles en stock.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    startTransition(() => {
                      setActiveCategory("all");
                      setStoreSearch("");
                      setSortBy("featured");
                    })
                  }
                  className="mt-5 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-[var(--color-cta-primary)] px-6 text-xs font-semibold text-[var(--color-cta-primary-ink)] hover:bg-[var(--color-cta-primary-hover)] lg:min-h-11"
                >
                  Ver todos los productos
                </button>
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 gap-5 transition-opacity duration-200 sm:grid-cols-2 lg:grid-cols-4 ${
                  isPending ? "opacity-70" : "opacity-100"
                }`}
              >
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
            )}

            {activeCategory === "all" &&
            !storeSearch.trim() &&
            !showAllProducts &&
            filteredGridProducts.length > 8 ? (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllProducts(true)}
                  className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-7 text-xs font-semibold text-[var(--text-primary)] shadow-sm transition-colors hover:border-[var(--color-cta-primary)] hover:text-[var(--text-accent-accessible)] lg:min-h-11"
                >
                  <span>
                    Ver todos los productos ({filteredGridProducts.length})
                  </span>
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {/* E-commerce Combos (−10% Automatic Bundle Discount) on Warm Solar Surface */}
        {comboCards.length > 0 ? (
          <section
            id="combos"
            aria-labelledby="home-combos-heading"
            className="scroll-mt-24 border-y border-[var(--border-subtle)] bg-[var(--surface-warm)] py-12 sm:py-16"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id="home-combos-heading"
                    className="font-display text-3xl font-bold tracking-[-0.03em] text-balance text-[var(--text-primary)] sm:text-4xl"
                  >
                    Combos con 10% de ahorro.
                  </h2>
                  <p className="mt-1.5 max-w-lg text-sm text-[var(--text-secondary)] sm:text-base">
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
                      className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 shadow-[var(--shadow-card)]"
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
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--badge-discount-bg)] px-2.5 py-1 text-xs font-bold text-[var(--badge-discount-text)] tabular-nums">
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
                                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-tint)]">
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
                          className="inline-flex min-h-12 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 text-xs font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)] lg:min-h-11"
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

        {/* 3-Step Purchase Confidence Section */}
        <section
          aria-labelledby="home-steps-heading"
          className="bg-[var(--surface-page)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2
                id="home-steps-heading"
                className="font-display text-3xl font-bold tracking-[-0.03em] text-balance text-[var(--text-primary)] sm:text-4xl"
              >
                Compra fácil y segura en 3 pasos.
              </h2>
              <p className="mt-2 text-sm text-pretty text-[var(--text-secondary)] sm:text-base">
                Sin procesos complicados ni costos ocultos al momento de enviar.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3 md:gap-6">
              {PURCHASE_STEPS.map((item) => (
                <article
                  key={item.step}
                  className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-6 shadow-[var(--shadow-card)]"
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-tint)] font-display text-base font-bold text-[var(--text-accent-accessible)] tabular-nums">
                      {item.step}
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-balance text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-pretty text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Deep Pacific Navy Closing Dispatch & Transparent Courier Tariffs */}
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
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-whatsapp)] px-5 py-3 text-sm font-semibold text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)] lg:min-h-11"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Consultar por WhatsApp</span>
                </a>
                <Link
                  href="/cambios-y-devoluciones"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-medium text-[var(--text-on-dark)] transition-colors hover:bg-white/10 lg:min-h-11"
                >
                  Política de cambios
                </Link>
              </div>
            </div>

            <dl className="divide-y divide-white/15 border-y border-white/15 lg:col-span-6">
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
