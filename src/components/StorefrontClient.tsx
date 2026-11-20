"use client";

import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  CategoryBar,
  type CategoryFilter,
  type SortOption,
} from "@/components/CategoryBar";
import { HeroStage } from "@/components/HeroStage";
import { Navbar } from "@/components/Navbar";
import { ProductGrid } from "@/components/ProductGrid";
import { SiteFooter } from "@/components/SiteFooter";
import type {
  ProductVariantRow,
  ProductWithDetails,
  StorefrontBootstrap,
} from "@/types/database";

const ProductSpotlightModal = lazy(() =>
  import("@/components/ProductSpotlightModal").then((mod) => ({
    default: mod.ProductSpotlightModal,
  }))
);

export interface StorefrontInitialFilters {
  categoria?: string;
  q?: string;
  orden?: string;
  stand?: string;
}

interface StorefrontClientProps {
  initialData: StorefrontBootstrap;
  initialFilters?: StorefrontInitialFilters;
}

const VALID_SORTS: SortOption[] = ["featured", "price-asc", "price-desc"];

export function StorefrontClient({
  initialData,
  initialFilters,
}: StorefrontClientProps) {
  const { categories, products, heroLooks } = initialData;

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

  const validStandIds = useMemo(
    () => new Set<string>(heroLooks.map((l) => l.id)),
    [heroLooks]
  );

  const resolveStand = (raw?: string): string =>
    raw && validStandIds.has(raw) ? raw : heroLooks[0]?.id ?? "";

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(() =>
    resolveCategory(initialFilters?.categoria)
  );
  const [sortBy, setSortBy] = useState<SortOption>(() =>
    resolveSort(initialFilters?.orden)
  );
  const [searchQuery, setSearchQuery] = useState(() => initialFilters?.q ?? "");
  const [isSearchOpen, setIsSearchOpen] = useState(() =>
    Boolean(initialFilters?.q?.trim())
  );
  const [activeStandId, setActiveStandId] = useState(() =>
    resolveStand(initialFilters?.stand)
  );
  const [inspected, setInspected] = useState<{
    product: ProductWithDetails;
    variant: ProductVariantRow | null;
    fromCard: boolean;
  } | null>(null);
  const [hasOpenedSpotlight, setHasOpenedSpotlight] = useState(false);

  const openSpotlight = (
    product: ProductWithDetails,
    variant: ProductVariantRow | null,
    fromCard: boolean
  ) => {
    setHasOpenedSpotlight(true);
    setInspected({ product, variant, fromCard });
  };

  const [isFilterPending, startTransition] = useTransition();

  const suppressedPopKeyRef = useRef<string | null>(null);
  const hasMountedRef = useRef(false);
  const prevNonSearchKeyRef = useRef(
    `${activeCategory}\0${sortBy}\0${activeStandId}`
  );

  // Sync URL query params
  useEffect(() => {
    const params = new URLSearchParams();
    if (activeCategory !== "all") params.set("categoria", activeCategory);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (sortBy !== "featured") params.set("orden", sortBy);
    if (activeStandId && activeStandId !== heroLooks[0]?.id) {
      params.set("stand", activeStandId);
    }

    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${
      nextSearch ? `?${nextSearch}` : ""
    }${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    const stateKey = `${activeCategory}\0${searchQuery}\0${sortBy}\0${activeStandId}`;
    const nonSearchKey = `${activeCategory}\0${sortBy}\0${activeStandId}`;
    const nonSearchChanged = prevNonSearchKeyRef.current !== nonSearchKey;
    prevNonSearchKeyRef.current = nonSearchKey;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (suppressedPopKeyRef.current !== null) {
      const matchedPop = suppressedPopKeyRef.current === stateKey;
      suppressedPopKeyRef.current = null;
      if (matchedPop) return;
    }

    if (nextUrl !== currentUrl) {
      if (nonSearchChanged) {
        window.history.pushState(null, "", nextUrl);
      } else {
        window.history.replaceState(null, "", nextUrl);
      }
    }
  }, [activeCategory, searchQuery, sortBy, activeStandId, heroLooks]);

  // Support browser Back/Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get("categoria");
      const q = params.get("q") ?? "";
      const ord = params.get("orden");
      const stRaw = params.get("stand");

      const nextCategory: CategoryFilter =
        cat && validCategorySlugs.has(cat) ? (cat as CategoryFilter) : "all";
      const nextSort: SortOption =
        ord && VALID_SORTS.includes(ord as SortOption)
          ? (ord as SortOption)
          : "featured";
      const nextStand =
        stRaw && validStandIds.has(stRaw) ? stRaw : heroLooks[0]?.id ?? "";

      suppressedPopKeyRef.current = `${nextCategory}\0${q}\0${nextSort}\0${nextStand}`;

      setActiveCategory(nextCategory);
      setSearchQuery(q);
      setIsSearchOpen(Boolean(q.trim()));
      setSortBy(nextSort);
      setActiveStandId(nextStand);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [validCategorySlugs, validStandIds, heroLooks]);

  const countsBySlug = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const searchMatched = normalizedQuery
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(normalizedQuery) ||
            p.subtitle.toLowerCase().includes(normalizedQuery) ||
            p.material.toLowerCase().includes(normalizedQuery) ||
            p.category.name.toLowerCase().includes(normalizedQuery)
        )
      : products;

    const counts: Record<string, number> = { all: searchMatched.length };
    for (const c of categories) {
      counts[c.slug] = 0;
    }
    for (const p of searchMatched) {
      counts[p.category.slug] = (counts[p.category.slug] ?? 0) + 1;
    }
    return counts as Record<CategoryFilter, number>;
  }, [categories, products, searchQuery]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (activeCategory !== "all" && p.category.slug !== activeCategory) {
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
  }, [products, activeCategory, sortBy, searchQuery]);

  const categoryTitle = useMemo(() => {
    if (activeCategory === "all") return "Repisas del catálogo";
    const match = categories.find((c) => c.slug === activeCategory);
    return match ? match.name : "Repisas del catálogo";
  }, [activeCategory, categories]);

  const jumpToCatalog = () => {
    const el = document.getElementById("catalogo");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  const handleSelectCategory = (cat: CategoryFilter) => {
    startTransition(() => {
      setActiveCategory(cat);
    });
  };

  const handleChangeSort = (nextSort: SortOption) => {
    startTransition(() => {
      setSortBy(nextSort);
    });
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
  };

  const isModalOpen = Boolean(inspected);

  return (
    <div className="min-h-dvh bg-[var(--surface-page)] text-[var(--text-primary)]">
      {!isModalOpen ? (
        <div aria-live="polite" className="sr-only">
          {searchQuery.trim()
            ? `${filteredProducts.length} ${
                filteredProducts.length === 1 ? "pieza" : "piezas"
              } encontradas.`
            : ""}
        </div>
      ) : null}

      <Navbar
        searchQuery={searchQuery}
        onChangeSearch={handleSearchChange}
        onJumpToCatalog={jumpToCatalog}
        isSearchOpen={isSearchOpen}
        onToggleSearch={setIsSearchOpen}
      />

      <main>
        <HeroStage
          looks={heroLooks}
          products={products}
          activeStandId={activeStandId}
          onChangeStand={setActiveStandId}
          onExploreCatalog={jumpToCatalog}
          onInspectProduct={(product) =>
            openSpotlight(product, null, false)
          }
        />

        {/* Semantic Trust Strip */}
        <section
          aria-label="Pagos, garantías y atención"
          data-surface="obsidian"
          className="border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian-soft)] px-4 py-3.5 text-xs text-[var(--text-secondary-on-dark)] sm:px-8"
        >
          <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2">
            <li>Yape · Plin · tarjeta · transferencia</li>
            <li>Envíos a todo el Perú</li>
            <li>Cambios en 7 días</li>
            <li>Pedido directo por WhatsApp</li>
          </ul>
        </section>

        <CategoryBar
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          countsBySlug={countsBySlug}
          visibleCount={filteredProducts.length}
          isSearching={Boolean(searchQuery.trim())}
          sortBy={sortBy}
          onChangeSort={handleChangeSort}
        />

        <ProductGrid
          products={filteredProducts}
          allProducts={products}
          categories={categories}
          categoryTitle={categoryTitle}
          activeCategorySlug={activeCategory}
          searchQuery={searchQuery}
          isPending={isFilterPending}
          onSelectCategory={handleSelectCategory}
          onInspectProduct={(product, variant, fromCard) =>
            openSpotlight(product, variant, fromCard)
          }
          onClearCategoryOnly={() => handleSelectCategory("all")}
          onResetFilter={() => {
            startTransition(() => {
              setActiveCategory("all");
              setSearchQuery("");
              setIsSearchOpen(false);
            });
          }}
        />

        {/* Monolith Closing Dispatch & Studio Guarantees Band */}
        <section
          id="envios"
          data-surface="obsidian"
          className="scroll-mt-32 bg-[var(--surface-obsidian)] py-14 text-[var(--text-on-dark)] sm:py-20 md:scroll-mt-24"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl leading-[0.98] font-bold tracking-[-0.035em] text-[var(--text-on-dark)] sm:text-5xl">
                Envíos a todo el Perú.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-muted-on-dark)] sm:text-base">
                Cada prenda, par o pieza de estudio sale en tiraje corto con
                empaque protector rígido y talla verificada antes del envío.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="https://wa.me/51936081881"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-cta-primary-ink)] transition-transform duration-150 hover:scale-[1.02] lg:min-h-11"
                >
                  Pedir por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={jumpToCatalog}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-[var(--text-on-dark)] transition-colors hover:bg-white/10 lg:min-h-11"
                >
                  Volver al catálogo
                </button>
              </div>
            </div>

            <dl className="divide-y divide-white/12 border-y border-white/12 lg:col-span-6">
              <div className="flex flex-col gap-1 py-4 min-[380px]:flex-row min-[380px]:items-baseline min-[380px]:justify-between min-[380px]:gap-6">
                <dt className="text-xs font-medium tracking-wide text-[var(--text-muted-on-dark)] uppercase">
                  Modalidad de entrega
                </dt>
                <dd className="font-display text-base font-semibold text-[var(--text-on-dark)] tabular-nums min-[380px]:text-right">
                  Solo por pedido con envío (Olva / Shalom)
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-4 min-[380px]:flex-row min-[380px]:items-baseline min-[380px]:justify-between min-[380px]:gap-6">
                <dt className="text-xs font-medium tracking-wide text-[var(--text-muted-on-dark)] uppercase">
                  Plazo y tarifa
                </dt>
                <dd className="font-display text-base font-semibold text-[var(--text-on-dark)] tabular-nums min-[380px]:text-right">
                  2–4 días hábiles · Evaluamos envío gratis en WhatsApp
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-4 min-[380px]:flex-row min-[380px]:items-baseline min-[380px]:justify-between min-[380px]:gap-6">
                <dt className="text-xs font-medium tracking-wide text-[var(--text-muted-on-dark)] uppercase">
                  Cambios y tallas
                </dt>
                <dd className="font-display text-base font-semibold text-[var(--text-accent-on-dark)] tabular-nums min-[380px]:text-right">
                  7 días sin fricción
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
