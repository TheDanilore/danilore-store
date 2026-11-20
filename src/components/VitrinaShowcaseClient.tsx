"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { VitrineShelfCard } from "@/components/vitrina/VitrineShelfCard";
import { useCart } from "@/context/cart-context";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import type { CategorySlug, StorefrontBootstrap } from "@/types/database";

const VitrineInspectSheet = lazy(() =>
  import("@/components/vitrina/VitrineInspectSheet").then((mod) => ({
    default: mod.VitrineInspectSheet,
  }))
);

interface VitrinaShowcaseClientProps {
  initialData: StorefrontBootstrap;
  initialCategory?: string;
  initialPiece?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export function VitrinaShowcaseClient({
  initialData,
  initialCategory,
  initialPiece,
}: VitrinaShowcaseClientProps) {
  const { categories, products } = initialData;
  const { prefersReducedMotion } = usePointerCapabilities();
  const { items, openDrawer } = useCart();
  const categoryTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const validInitialCategory = useMemo<CategorySlug | "all">(() => {
    if (!initialCategory) return "all";
    const match = categories.find((cat) => cat.slug === initialCategory);
    return match ? match.slug : "all";
  }, [categories, initialCategory]);

  const validInitialPieceId = useMemo<string | null>(() => {
    if (!initialPiece) return null;
    const match = products.find(
      (p) => p.slug === initialPiece || p.id === initialPiece
    );
    return match ? match.id : null;
  }, [initialPiece, products]);

  const [activeCategory, setActiveCategory] = useState<CategorySlug | "all">(
    validInitialCategory
  );
  const [zoomedProductId, setZoomedProductId] = useState<string | null>(
    validInitialPieceId
  );
  const [hasOpenedInspect, setHasOpenedInspect] = useState(
    Boolean(validInitialPieceId)
  );
  const [isPending, startTransition] = useTransition();

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return products;
    return products.filter((p) => p.category.slug === activeCategory);
  }, [activeCategory, products]);

  const getProductQtyInBag = (productId: string) =>
    items
      .filter((line) => line.product.id === productId)
      .reduce((acc, line) => acc + line.quantity, 0);

  const syncUrlParams = useCallback(
    (
      nextCat: CategorySlug | "all",
      nextProductId: string | null,
      historyMode: "push" | "replace"
    ) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (nextCat === "all") url.searchParams.delete("categoria");
      else url.searchParams.set("categoria", nextCat);

      const matched = nextProductId
        ? products.find((p) => p.id === nextProductId)
        : null;
      if (matched) url.searchParams.set("pieza", matched.slug);
      else url.searchParams.delete("pieza");

      const target = `${url.pathname}${url.search}${url.hash}`;
      const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (target !== current) {
        if (historyMode === "push") {
          window.history.pushState(null, "", target);
        } else {
          window.history.replaceState(null, "", target);
        }
      }
    },
    [products]
  );

  // Sync browser Back/Forward gestures cleanly so mobile Back closes open sheet
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const rawCat = params.get("categoria");
      const matchedCat = categories.find((c) => c.slug === rawCat);
      setActiveCategory(matchedCat ? matchedCat.slug : "all");

      const rawPiece = params.get("pieza");
      if (rawPiece) {
        const matchedProduct = products.find(
          (p) => p.slug === rawPiece || p.id === rawPiece
        );
        if (matchedProduct) {
          setHasOpenedInspect(true);
          setZoomedProductId(matchedProduct.id);
          return;
        }
      }
      setZoomedProductId(null);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [categories, products]);

  // Keep active category chip centered in horizontal mobile tablist
  useEffect(() => {
    const activeTab = categoryTabRefs.current[activeCategory];
    if (!activeTab) return;
    activeTab.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeCategory, prefersReducedMotion]);

  const handleSelectCategory = (nextCat: CategorySlug | "all") => {
    startTransition(() => {
      setActiveCategory(nextCat);
      setZoomedProductId(null);
    });
    syncUrlParams(nextCat, null, "push");
  };

  const handleInspectProduct = (productId: string) => {
    setHasOpenedInspect(true);
    setZoomedProductId(productId);
    syncUrlParams(activeCategory, productId, "push");
  };

  const handleSelectSheetProductId = useCallback(
    (nextId: string | null) => {
      setZoomedProductId(nextId);
      syncUrlParams(activeCategory, nextId, "replace");
    },
    [activeCategory, syncUrlParams]
  );

  return (
    <div
      data-surface="obsidian"
      className="relative min-h-dvh bg-[var(--surface-obsidian)] text-[var(--text-on-dark)]"
    >
      {/* Subtle studio overhead radial spill */}
      <div
        aria-hidden="true"
        className="vitrine-ambient-spill pointer-events-none fixed inset-0"
      />

      <Navbar />

      <main className="relative mx-auto max-w-[1440px] px-4 pt-24 pb-16 sm:px-6 md:pt-28 lg:px-8">
        {/* Compact Architectural Header */}
        <header className="mb-6 flex flex-col gap-3 border-b border-[var(--border-on-dark)] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-display text-3xl font-bold tracking-[-0.04em] text-[var(--text-on-dark)] sm:text-4xl">
              Vitrina de piezas.
            </h1>
            <p
              aria-live="polite"
              className="font-mono text-xs text-[var(--text-muted-on-dark)] tabular-nums"
            >
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1
                ? "pieza en repisa"
                : "piezas en repisas iluminadas"}
            </p>
          </div>

          <div className="flex max-w-full flex-col gap-2.5 sm:flex-row sm:items-center">
            {/* Scrollable Category Tabs with Mobile Fade Cue and 48px Touch Targets */}
            <div className="relative max-w-full sm:static">
              <div
                role="tablist"
                aria-label="Filtrar vitrina por categoría"
                className="flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto overflow-y-hidden rounded-full border border-[var(--border-on-dark)] bg-[var(--surface-obsidian-elevated)] p-1 pr-8 sm:pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                <button
                  ref={(el) => {
                    categoryTabRefs.current.all = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === "all"}
                  onClick={() => handleSelectCategory("all")}
                  className={`relative min-h-12 shrink-0 cursor-pointer touch-manipulation rounded-full px-4 text-xs font-medium whitespace-nowrap transition-colors lg:min-h-10 ${
                    activeCategory === "all"
                      ? "text-[var(--surface-obsidian)]"
                      : "text-[var(--text-muted-on-dark)] hover:text-[var(--text-on-dark)]"
                  }`}
                >
                  {activeCategory === "all" ? (
                    <motion.span
                      layoutId={
                        prefersReducedMotion ? undefined : "vitrina-cat-pill"
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.28,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="absolute inset-0 rounded-full bg-[var(--text-on-dark)]"
                    />
                  ) : null}
                  <span className="relative z-10">Todos</span>
                </button>

                {categories.map((cat) => {
                  const isActive = activeCategory === cat.slug;
                  return (
                    <button
                      ref={(el) => {
                        categoryTabRefs.current[cat.slug] = el;
                      }}
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectCategory(cat.slug)}
                      className={`relative min-h-12 shrink-0 cursor-pointer touch-manipulation rounded-full px-4 text-xs font-medium whitespace-nowrap transition-colors lg:min-h-10 ${
                        isActive
                          ? "text-[var(--surface-obsidian)]"
                          : "text-[var(--text-muted-on-dark)] hover:text-[var(--text-on-dark)]"
                      }`}
                    >
                      {isActive ? (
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
                          className="absolute inset-0 rounded-full bg-[var(--text-on-dark)]"
                        />
                      ) : null}
                      <span className="relative z-10">{cat.name}</span>
                    </button>
                  );
                })}
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-9 rounded-r-full bg-gradient-to-l from-[var(--surface-obsidian)] via-[var(--surface-obsidian)]/80 to-transparent sm:hidden"
              />
            </div>

            <Link
              href="/lookbook"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-[var(--border-on-dark)] px-4 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:border-[var(--color-cta-primary)] hover:text-[var(--text-accent-on-dark)] sm:self-auto lg:min-h-11"
            >
              <span>Ver Lookbook</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </header>

        {/* Illuminated Vitrine Wall or Recoverable Empty State */}
        <section
          aria-label="Vitrina de productos en repisas iluminadas"
          className={`transition-opacity duration-150 ${
            isPending ? "opacity-70" : "opacity-100"
          }`}
        >
          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-on-dark)] bg-[var(--surface-obsidian-elevated)] p-8 text-center sm:p-12">
              <p className="font-display text-xl font-semibold text-[var(--text-on-dark)]">
                No hay piezas exhibidas en esta categoría en este momento.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted-on-dark)]">
                Vuelve a toda la vitrina o explora las {products.length} piezas
                del catálogo completo.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectCategory("all")}
                  className="min-h-12 cursor-pointer rounded-full bg-[var(--color-cta-primary)] px-6 text-xs font-semibold text-[var(--color-cta-primary-ink)] lg:min-h-11"
                >
                  Ver toda la vitrina
                </button>
                <Link
                  href="/catalogo"
                  className="inline-flex min-h-12 items-center rounded-full border border-[var(--border-on-dark)] px-5 text-xs font-semibold text-[var(--text-on-dark)] lg:min-h-11"
                >
                  Ir al catálogo
                </Link>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-7 lg:grid-cols-5">
              {filteredProducts.map((product, index) => (
                <VitrineShelfCard
                  key={product.id}
                  product={product}
                  index={index}
                  qtyInBag={getProductQtyInBag(product.id)}
                  onInspect={handleInspectProduct}
                  onOpenBag={openDrawer}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      <SiteFooter />

      {hasOpenedInspect ? (
        <Suspense fallback={null}>
          <VitrineInspectSheet
            products={filteredProducts}
            zoomedProductId={zoomedProductId}
            onSelectProductId={handleSelectSheetProductId}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
