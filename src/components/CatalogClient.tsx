"use client";

import {
  ArrowLeft,
  ArrowUpDown,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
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
import { AdaptiveSheet } from "@/components/ui/AdaptiveSheet";
import type {
  CategoryRow,
  ProductVariantRow,
  ProductWithDetails,
} from "@/types/database";

const ProductSpotlightModal = lazy(() =>
  import("@/components/ProductSpotlightModal").then((mod) => ({
    default: mod.ProductSpotlightModal,
  }))
);

export interface CatalogInitialFilters {
  categoria?: string;
  q?: string;
  orden?: string;
  stock?: string;
  oferta?: string;
  precio?: string;
}

type PriceRange = "all" | "under-35" | "35-60" | "over-60";

const PRICE_RANGE_OPTIONS: readonly { id: PriceRange; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "under-35", label: "Menos de S/ 35" },
  { id: "35-60", label: "S/ 35 – S/ 60" },
  { id: "over-60", label: "Más de S/ 60" },
];

function matchesPriceRange(priceCents: number, range: PriceRange): boolean {
  if (range === "under-35") return priceCents < 3500;
  if (range === "35-60") return priceCents >= 3500 && priceCents <= 6000;
  if (range === "over-60") return priceCents > 6000;
  return true;
}

interface CatalogClientProps {
  categories: CategoryRow[];
  products: ProductWithDetails[];
  initialFilters?: CatalogInitialFilters;
}

const VALID_SORTS: SortOption[] = ["featured", "price-asc", "price-desc"];
const VALID_PRICE_RANGES: PriceRange[] = ["all", "under-35", "35-60", "over-60"];

export function CatalogClient({
  categories,
  products,
  initialFilters,
}: CatalogClientProps) {
  const validCategorySlugs = useMemo(
    () => new Set<string>(categories.map((c) => c.slug)),
    [categories]
  );

  const resolveCategory = (raw?: string): CategoryFilter =>
    raw && validCategorySlugs.has(raw) ? (raw as CategoryFilter) : "all";

  const resolveSort = (raw?: string): SortOption =>
    raw && VALID_SORTS.includes(raw as SortOption)
      ? (raw as SortOption)
      : "featured";

  const resolvePriceRange = (raw?: string): PriceRange =>
    raw && VALID_PRICE_RANGES.includes(raw as PriceRange)
      ? (raw as PriceRange)
      : "all";

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(() =>
    resolveCategory(initialFilters?.categoria)
  );
  const [sortBy, setSortBy] = useState<SortOption>(() =>
    resolveSort(initialFilters?.orden)
  );
  const [searchQuery, setSearchQuery] = useState(() => initialFilters?.q ?? "");
  const [onlyInStock, setOnlyInStock] = useState(
    () => initialFilters?.stock === "1"
  );
  const [onlyDiscounted, setOnlyDiscounted] = useState(
    () => initialFilters?.oferta === "1"
  );
  const [priceRange, setPriceRange] = useState<PriceRange>(() =>
    resolvePriceRange(initialFilters?.precio)
  );
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);

  const [inspected, setInspected] = useState<{
    product: ProductWithDetails;
    variant: ProductVariantRow | null;
    fromCard: boolean;
  } | null>(null);
  const [hasOpenedSpotlight, setHasOpenedSpotlight] = useState(false);

  const [isPending, startTransition] = useTransition();
  const hasMountedRef = useRef(false);

  const openSpotlight = (
    product: ProductWithDetails,
    variant: ProductVariantRow | null,
    fromCard: boolean
  ) => {
    setHasOpenedSpotlight(true);
    setInspected({ product, variant, fromCard });
  };

  // Sync URL query params
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const params = new URLSearchParams();
    if (activeCategory !== "all") params.set("categoria", activeCategory);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (sortBy !== "featured") params.set("orden", sortBy);
    if (onlyInStock) params.set("stock", "1");
    if (onlyDiscounted) params.set("oferta", "1");
    if (priceRange !== "all") params.set("precio", priceRange);

    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${
      nextSearch ? `?${nextSearch}` : ""
    }`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [activeCategory, searchQuery, sortBy, onlyInStock, onlyDiscounted, priceRange]);

  const countsBySlug = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const matched = products.filter((p) => {
      if (onlyInStock && !p.variants.some((v) => v.stock > 0)) return false;
      if (
        onlyDiscounted &&
        !(p.compare_at_cents && p.compare_at_cents > p.price_cents)
      ) {
        return false;
      }
      if (!matchesPriceRange(p.price_cents, priceRange)) return false;
      if (!normalizedQuery) return true;
      return (
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.subtitle.toLowerCase().includes(normalizedQuery) ||
        p.material.toLowerCase().includes(normalizedQuery) ||
        p.category.name.toLowerCase().includes(normalizedQuery)
      );
    });

    const counts: Record<string, number> = { all: matched.length };
    for (const c of categories) counts[c.slug] = 0;
    for (const p of matched) {
      counts[p.category.slug] = (counts[p.category.slug] ?? 0) + 1;
    }
    return counts as Record<CategoryFilter, number>;
  }, [
    categories,
    products,
    searchQuery,
    onlyInStock,
    onlyDiscounted,
    priceRange,
  ]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (activeCategory !== "all" && p.category.slug !== activeCategory) {
        return false;
      }
      if (onlyInStock && !p.variants.some((v) => v.stock > 0)) {
        return false;
      }
      if (
        onlyDiscounted &&
        !(p.compare_at_cents && p.compare_at_cents > p.price_cents)
      ) {
        return false;
      }
      if (!matchesPriceRange(p.price_cents, priceRange)) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.subtitle.toLowerCase().includes(normalizedQuery) ||
        p.material.toLowerCase().includes(normalizedQuery) ||
        p.category.name.toLowerCase().includes(normalizedQuery)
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
  }, [
    products,
    activeCategory,
    sortBy,
    searchQuery,
    onlyInStock,
    onlyDiscounted,
    priceRange,
  ]);

  const activeCategoryName = useMemo(() => {
    if (activeCategory === "all") return "Catálogo completo";
    return (
      categories.find((c) => c.slug === activeCategory)?.name ??
      "Catálogo completo"
    );
  }, [activeCategory, categories]);

  const activeFiltersCount =
    (activeCategory !== "all" ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (onlyDiscounted ? 1 : 0) +
    (priceRange !== "all" ? 1 : 0) +
    (sortBy !== "featured" ? 1 : 0);

  const handleSelectCategory = (cat: CategoryFilter) => {
    startTransition(() => {
      setActiveCategory(cat);
    });
  };

  const handleResetFilters = () => {
    startTransition(() => {
      setActiveCategory("all");
      setSortBy("featured");
      setOnlyInStock(false);
      setOnlyDiscounted(false);
      setPriceRange("all");
      setSearchQuery("");
    });
  };

  const recoveryBestsellers = useMemo(
    () =>
      products
        .filter((p) => p.is_featured && p.variants.some((v) => v.stock > 0))
        .slice(0, 3),
    [products]
  );

  return (
    <div className="min-h-dvh bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar searchQuery={searchQuery} onChangeSearch={setSearchQuery} />

      <main>
        {/* Light-first Catalog Header */}
        <section className="border-b border-[var(--border-subtle)] bg-[var(--surface-tint)] pt-22 pb-6 text-[var(--text-primary)] sm:pb-8 md:pt-24 lg:pb-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <nav
              aria-label="Ruta de navegación"
              className="mb-2.5 flex items-center gap-2 text-xs text-[var(--text-muted)]"
            >
              <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-1.5 text-[var(--text-primary)] hover:text-[var(--text-accent)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inicio</span>
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-[var(--text-accent)]">
                {activeCategoryName}
              </span>
            </nav>

            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="font-display text-3xl leading-[0.96] font-bold tracking-[-0.04em] text-[var(--text-primary)] sm:text-5xl">
                  {activeCategoryName}.
                </h1>
                <p className="mt-2.5 max-w-xl text-sm text-[var(--text-secondary)]">
                  Joyería en acero, regalos para pareja, juegos y tecnología en
                  stock real con envío Shalom a todo el Perú.
                </p>
              </div>

              {/* Inline Catalog Search Filter */}
              <div className="w-full md:max-w-xs">
                <div className="flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 focus-within:ring-2 focus-within:ring-[var(--color-cta-primary)]">
                  <Search
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar en catálogo..."
                    aria-label="Buscar productos en catálogo"
                    className="search-input-clean min-h-12 w-full bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] sm:text-sm lg:min-h-11"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Limpiar filtro de texto"
                      className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile/Tablet Quick Category Strip + Filter Sheet Trigger */}
        <section
          aria-label="Controles de filtrado"
          className="border-b border-[var(--border-subtle)] bg-[var(--surface-page)] py-4 lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-8">
            <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:px-0">
              <button
                type="button"
                aria-pressed={activeCategory === "all"}
                onClick={() => handleSelectCategory("all")}
                className={`min-h-12 shrink-0 cursor-pointer touch-manipulation rounded-xl px-4 text-xs font-semibold transition-colors ${
                  activeCategory === "all"
                    ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                    : "border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)]"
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
                    className={`min-h-12 shrink-0 cursor-pointer touch-manipulation rounded-xl px-4 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                        : "border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)]"
                    }`}
                  >
                    {cat.name} ({countsBySlug[cat.slug] ?? 0})
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsFilterSheetOpen(true)}
                className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)]/80 px-4 text-xs font-semibold text-[var(--text-primary)]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Filtros</span>
                {activeFiltersCount > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-cta-primary)] px-1.5 text-xs font-bold text-[var(--color-cta-primary-ink)] tabular-nums">
                    {activeFiltersCount}
                  </span>
                ) : null}
              </button>

              <span
                aria-live="polite"
                className="text-xs font-medium text-[var(--text-secondary)] tabular-nums"
              >
                {filteredProducts.length === 1
                  ? "1 producto"
                  : `${filteredProducts.length} productos`}
              </span>
            </div>
          </div>
        </section>

        {/* Chameleon Split Catalog: Sticky Facet Sidebar on Desktop + Product Grid */}
        <section
          aria-label="Listado de productos del catálogo"
          aria-busy={isPending}
          className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-8 sm:py-12 lg:grid-cols-12"
        >
          <aside
            aria-label="Panel de filtros"
            className="hidden lg:sticky lg:top-24 lg:col-span-3 lg:block lg:self-start"
          >
            <CatalogFiltersPanel
              categories={categories}
              activeCategory={activeCategory}
              countsBySlug={countsBySlug}
              onlyInStock={onlyInStock}
              onlyDiscounted={onlyDiscounted}
              priceRange={priceRange}
              sortBy={sortBy}
              activeFiltersCount={activeFiltersCount}
              onSelectCategory={handleSelectCategory}
              onToggleInStock={() =>
                startTransition(() => setOnlyInStock((v) => !v))
              }
              onToggleDiscounted={() =>
                startTransition(() => setOnlyDiscounted((v) => !v))
              }
              onSelectPriceRange={(range) =>
                startTransition(() => setPriceRange(range))
              }
              onChangeSort={(s) => startTransition(() => setSortBy(s))}
              onReset={handleResetFilters}
            />
          </aside>

          <div className="lg:col-span-9">
            <div className="mb-6 hidden items-center justify-between gap-4 lg:flex">
              <p
                aria-live="polite"
                className="text-sm font-medium text-[var(--text-secondary)] tabular-nums"
              >
                Mostrando{" "}
                <strong className="text-[var(--text-primary)]">
                  {filteredProducts.length}
                </strong>{" "}
                {filteredProducts.length === 1 ? "producto" : "productos"}
                {searchQuery.trim() ? ` para “${searchQuery.trim()}”` : ""}
              </p>

              <label
                htmlFor="desktop-catalog-sort"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] focus-within:ring-2 focus-within:ring-[var(--color-cta-primary)]"
              >
                <ArrowUpDown
                  className="h-3.5 w-3.5 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <span className="sr-only">Ordenar catálogo</span>
                <select
                  id="desktop-catalog-sort"
                  name="desktop_catalog_sort"
                  value={sortBy}
                  onChange={(e) =>
                    startTransition(() =>
                      setSortBy(e.target.value as SortOption)
                    )
                  }
                  className="cursor-pointer bg-transparent text-xs font-semibold text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="featured">Destacados</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                </select>
              </label>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="space-y-8">
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)]/65 p-8 text-center sm:p-10">
                  <p className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    No encontramos productos con los filtros actuales.
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                    Restablece los filtros o explora nuestros productos más
                    solicitados de la tienda.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-5 min-h-12 cursor-pointer rounded-full bg-[var(--color-cta-dark)] px-6 text-xs font-semibold text-[var(--color-cta-dark-ink)]"
                  >
                    Limpiar filtros y ver todo
                  </button>
                </div>

                {recoveryBestsellers.length > 0 ? (
                  <div>
                    <h2 className="mb-5 font-display text-lg font-semibold text-[var(--text-primary)]">
                      Productos destacados disponibles
                    </h2>
                    <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 md:grid-cols-3">
                      {recoveryBestsellers.map((product, idx) => (
                        <ProductCard
                          key={`cat-rec-${product.id}`}
                          product={product}
                          index={idx}
                          onInspect={openSpotlight}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 gap-x-5 gap-y-10 transition-opacity duration-200 sm:grid-cols-2 md:grid-cols-3 ${
                  isPending ? "opacity-70" : "opacity-100"
                }`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredProducts.map((product, idx) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={idx}
                      onInspect={openSpotlight}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* Mobile/Tablet Bottom Sheet for Filters */}
      <AdaptiveSheet
        isOpen={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        desktopMode="drawer"
        maxWidthClass="max-w-sm"
        ariaLabel="Filtrar y ordenar catálogo"
        surfaceClassName="bg-[var(--surface-page)] text-[var(--text-primary)]"
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Filtros y orden
            </h2>
            <button
              type="button"
              onClick={() => setIsFilterSheetOpen(false)}
              aria-label="Cerrar filtros"
              className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-subtle)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
            <CatalogFiltersPanel
              categories={categories}
              activeCategory={activeCategory}
              countsBySlug={countsBySlug}
              onlyInStock={onlyInStock}
              onlyDiscounted={onlyDiscounted}
              priceRange={priceRange}
              sortBy={sortBy}
              activeFiltersCount={activeFiltersCount}
              onSelectCategory={handleSelectCategory}
              onToggleInStock={() =>
                startTransition(() => setOnlyInStock((v) => !v))
              }
              onToggleDiscounted={() =>
                startTransition(() => setOnlyDiscounted((v) => !v))
              }
              onSelectPriceRange={(range) =>
                startTransition(() => setPriceRange(range))
              }
              onChangeSort={(s) => startTransition(() => setSortBy(s))}
              onReset={handleResetFilters}
              showSortInPanel
            />
          </div>

          <div className="safe-bottom-pad shrink-0 border-t border-[var(--border-subtle)] bg-[var(--surface-page)] px-5 pt-3">
            <button
              type="button"
              onClick={() => setIsFilterSheetOpen(false)}
              className="inline-flex min-h-12 w-full cursor-pointer touch-manipulation items-center justify-center rounded-full bg-[var(--color-cta-primary)] px-5 text-sm font-semibold text-[var(--color-cta-primary-ink)]"
            >
              Ver {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "producto" : "productos"}
            </button>
          </div>
        </div>
      </AdaptiveSheet>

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

interface CatalogFiltersPanelProps {
  categories: CategoryRow[];
  activeCategory: CategoryFilter;
  countsBySlug: Record<CategoryFilter, number>;
  onlyInStock: boolean;
  onlyDiscounted: boolean;
  priceRange: PriceRange;
  sortBy: SortOption;
  activeFiltersCount: number;
  onSelectCategory: (cat: CategoryFilter) => void;
  onToggleInStock: () => void;
  onToggleDiscounted: () => void;
  onSelectPriceRange: (range: PriceRange) => void;
  onChangeSort: (sort: SortOption) => void;
  onReset: () => void;
  showSortInPanel?: boolean;
}

function CatalogFiltersPanel({
  categories,
  activeCategory,
  countsBySlug,
  onlyInStock,
  onlyDiscounted,
  priceRange,
  sortBy,
  activeFiltersCount,
  onSelectCategory,
  onToggleInStock,
  onToggleDiscounted,
  onSelectPriceRange,
  onChangeSort,
  onReset,
  showSortInPanel = false,
}: CatalogFiltersPanelProps) {
  const categoryItems: { slug: CategoryFilter; label: string }[] = [
    { slug: "all", label: "Todos" },
    ...categories.map((c) => ({ slug: c.slug, label: c.name })),
  ];

  return (
    <div className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]/55 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
          Categoría
        </span>
        {activeFiltersCount > 0 ? (
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer text-xs font-semibold text-[var(--text-accent-accessible)] underline"
          >
            Limpiar
          </button>
        ) : null}
      </div>

      <div className="space-y-1.5">
        {categoryItems.map((item) => {
          const isActive = activeCategory === item.slug;
          return (
            <button
              key={item.slug}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectCategory(item.slug)}
              className={`flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-between rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                  : "text-[var(--text-primary)] hover:bg-current/5"
              }`}
            >
              <span>{item.label}</span>
              <span className="opacity-75 tabular-nums">
                {countsBySlug[item.slug] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <span className="block text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
          Disponibilidad y ofertas
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={onlyInStock}
          onClick={onToggleInStock}
          className={`flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-between rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
            onlyInStock
              ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)]/15 text-[var(--text-primary)]"
              : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          <span>Solo con stock</span>
          <span>{onlyInStock ? "Activo" : "Off"}</span>
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={onlyDiscounted}
          onClick={onToggleDiscounted}
          className={`flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-between rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
            onlyDiscounted
              ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)]/15 text-[var(--text-primary)]"
              : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          <span>En oferta (−%)</span>
          <span>{onlyDiscounted ? "Activo" : "Off"}</span>
        </button>
      </div>

      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <span className="block text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
          Rango de precio
        </span>

        <div className="grid grid-cols-2 gap-1.5">
          {PRICE_RANGE_OPTIONS.map((option) => {
            const isSelected = priceRange === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectPriceRange(option.id)}
                className={`min-h-11 cursor-pointer touch-manipulation rounded-xl border px-2.5 text-center text-xs font-semibold transition-colors ${
                  isSelected
                    ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                    : "border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {showSortInPanel ? (
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <label
            htmlFor="sheet-catalog-sort"
            className="block text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase"
          >
            Ordenar por
          </label>
          <select
            id="sheet-catalog-sort"
            name="sheet_catalog_sort"
            value={sortBy}
            onChange={(e) => onChangeSort(e.target.value as SortOption)}
            className="min-h-12 w-full cursor-pointer rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] px-3.5 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="featured">Destacados</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
          </select>
        </div>
      ) : null}
    </div>
  );
}
