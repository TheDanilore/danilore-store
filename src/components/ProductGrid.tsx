"use client";

import { ArrowRight } from "lucide-react";
import { AnimatePresence } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import type { CategoryFilter } from "@/components/CategoryBar";
import type {
  CategoryRow,
  ProductVariantRow,
  ProductWithDetails,
} from "@/types/database";

interface ProductGridProps {
  products: ProductWithDetails[];
  allProducts: ProductWithDetails[];
  categories: CategoryRow[];
  categoryTitle: string;
  activeCategorySlug: string;
  searchQuery?: string;
  isPending?: boolean;
  onSelectCategory: (slug: CategoryFilter) => void;
  onInspectProduct: (
    product: ProductWithDetails,
    selectedVariant: ProductVariantRow | null,
    fromCard: boolean
  ) => void;
  onClearCategoryOnly: () => void;
  onResetFilter: () => void;
}

export function ProductGrid({
  products,
  allProducts,
  categories,
  categoryTitle,
  activeCategorySlug,
  searchQuery = "",
  isPending = false,
  onSelectCategory,
  onInspectProduct,
  onClearCategoryOnly,
  onResetFilter,
}: ProductGridProps) {
  const trimmedQuery = (searchQuery ?? "").trim();
  const isFilteredByCategory = activeCategorySlug !== "all";

  const recoveryBestsellers = allProducts
    .filter((p) => p.is_featured && p.variants.some((v) => v.stock > 0))
    .slice(0, 3);

  return (
    <section
      aria-labelledby="featured-grid-heading"
      aria-busy={isPending}
      className="bg-[var(--surface-page)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="featured-grid-heading"
            className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl"
          >
            {trimmedQuery
              ? isFilteredByCategory
                ? `Resultados para “${trimmedQuery}” en ${categoryTitle}`
                : `Resultados para “${trimmedQuery}”`
              : categoryTitle}
          </h2>
          <p className="max-w-md text-sm text-[var(--text-secondary)]">
            Stock verificado por pedido. Toca o selecciona cualquier pieza para
            ver sus materiales y tallas disponibles.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="space-y-8">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)]/65 p-8 text-center sm:p-10">
              <p className="font-display text-xl font-semibold text-[var(--text-primary)]">
                {trimmedQuery
                  ? isFilteredByCategory
                    ? `No hay coincidencias para “${trimmedQuery}” en ${categoryTitle}.`
                    : "No encontramos piezas con ese término."
                  : "No hay piezas en esta categoría ahora mismo."}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                Explora una categoría destacada o descubre nuestras piezas más
                solicitadas en estudio.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                {trimmedQuery && isFilteredByCategory ? (
                  <button
                    type="button"
                    onClick={onClearCategoryOnly}
                    className="min-h-12 cursor-pointer rounded-full bg-[var(--color-cta-dark)] px-5 py-2.5 text-sm font-semibold text-[var(--color-cta-dark-ink)]"
                  >
                    Buscar “{trimmedQuery}” en todo el catálogo
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onResetFilter}
                  className={`min-h-12 cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold ${
                    trimmedQuery && isFilteredByCategory
                      ? "border border-[var(--border-strong)] bg-transparent text-[var(--text-primary)]"
                      : "bg-[var(--color-cta-dark)] text-[var(--color-cta-dark-ink)]"
                  }`}
                >
                  Ver todo el catálogo
                </button>
              </div>

              {categories.length > 0 ? (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        onResetFilter();
                        onSelectCategory(cat.slug);
                      }}
                      className="min-h-11 cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--surface-page)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {recoveryBestsellers.length > 0 ? (
              <div>
                <h3 className="mb-5 font-display text-lg font-semibold text-[var(--text-primary)]">
                  Piezas más buscadas
                </h3>
                <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 md:grid-cols-3">
                  {recoveryBestsellers.map((product, idx) => (
                    <ProductCard
                      key={`rec-${product.id}`}
                      product={product}
                      index={idx}
                      onInspect={onInspectProduct}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div
              className={`grid grid-cols-1 gap-x-5 gap-y-10 transition-opacity duration-200 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 ${
                isPending ? "opacity-70" : "opacity-100"
              }`}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {products.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    onInspect={onInspectProduct}
                  />
                ))}
              </AnimatePresence>
            </div>

            {!isFilteredByCategory && !trimmedQuery && (
              <div className="mt-12 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 text-[var(--text-primary)] sm:p-7">
                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-card)] md:col-span-5 lg:col-span-4">
                    <Image
                      src="/images/hero-stand-perchero.jpg"
                      alt="Prendas y accesorios en exhibición de estudio Danilore"
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 768px) 100vw, 420px"
                      quality={85}
                      className="object-cover object-center"
                    />
                  </div>
                  <div className="flex flex-col justify-between gap-5 md:col-span-7 lg:col-span-8">
                    <div>
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                        Explora en Vitrina o Lookbook.
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                        Visualiza las piezas sobre repisas iluminadas en la
                        vitrina o arma conjuntos completos con 10% de ahorro en
                        el lookbook.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        href="/vitrina"
                        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-cta-dark)] px-5 py-2.5 text-xs font-semibold text-[var(--color-cta-dark-ink)] transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)] lg:min-h-11"
                      >
                        Ver Vitrina
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/lookbook"
                        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-card)] lg:min-h-11"
                      >
                        Ver Lookbook
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
