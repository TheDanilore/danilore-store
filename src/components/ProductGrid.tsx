"use client";

import { ArrowRight } from "lucide-react";
import { AnimatePresence } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import type { ProductVariantRow, ProductWithDetails } from "@/types/database";

interface ProductGridProps {
  products: ProductWithDetails[];
  categoryTitle: string;
  activeCategorySlug: string;
  searchQuery?: string;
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
  categoryTitle,
  activeCategorySlug,
  searchQuery = "",
  onInspectProduct,
  onClearCategoryOnly,
  onResetFilter,
}: ProductGridProps) {
  const trimmedQuery = (searchQuery ?? "").trim();
  const isFilteredByCategory = activeCategorySlug !== "all";

  return (
    <section
      aria-labelledby="featured-grid-heading"
      className="bg-[#F3F1ED] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="featured-grid-heading"
            className="font-display text-3xl font-bold tracking-[-0.03em] text-[#141413] sm:text-4xl"
          >
            {trimmedQuery
              ? isFilteredByCategory
                ? `Resultados para “${trimmedQuery}” en ${categoryTitle}`
                : `Resultados para “${trimmedQuery}”`
              : categoryTitle}
          </h2>
          <p className="max-w-md text-sm text-[#5C5852]">
            Stock verificado en Lima. Toca o selecciona cualquier pieza para ver
            sus materiales y tallas disponibles.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-3xl border border-[#141413]/12 bg-[#E9E6DF]/60 p-10 text-center">
            <p className="font-display text-xl font-semibold text-[#141413]">
              {trimmedQuery
                ? isFilteredByCategory
                  ? `No hay coincidencias para “${trimmedQuery}” en ${categoryTitle}.`
                  : "No encontramos piezas con ese término."
                : "No hay piezas en esta categoría ahora mismo."}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              {trimmedQuery && isFilteredByCategory ? (
                <button
                  type="button"
                  onClick={onClearCategoryOnly}
                  className="min-h-11 cursor-pointer rounded-full bg-[#141413] px-5 py-2.5 text-sm font-semibold text-[#F3F1ED]"
                >
                  Buscar “{trimmedQuery}” en todo el catálogo
                </button>
              ) : null}
              <button
                type="button"
                onClick={onResetFilter}
                className={`min-h-11 cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold ${
                  trimmedQuery && isFilteredByCategory
                    ? "border border-[#141413]/20 bg-transparent text-[#141413]"
                    : "bg-[#141413] text-[#F3F1ED]"
                }`}
              >
                Ver todo el catálogo
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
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
              <div className="mt-12 overflow-hidden rounded-3xl border border-[#141413]/12 bg-[#E9E6DF] p-5 text-[#141413] sm:p-7">
                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl md:col-span-5 lg:col-span-4">
                    <Image
                      src="/images/hero-stand-perchero.jpg"
                      alt="Prendas y accesorios en exhibición de estudio Danilore"
                      fill
                      sizes="(max-width: 768px) 100vw, 420px"
                      quality={85}
                      className="object-cover object-center"
                    />
                  </div>
                  <div className="flex flex-col justify-between gap-5 md:col-span-7 lg:col-span-8">
                    <div>
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-[#141413] sm:text-3xl">
                        Explora en Vitrina o Lookbook.
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5C5852]">
                        Visualiza las piezas sobre repisas iluminadas en la
                        vitrina o arma conjuntos completos con 10% de ahorro en
                        el lookbook.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        href="/vitrina"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#141413] px-5 py-2.5 text-xs font-semibold text-[#F3F1ED] transition-colors hover:bg-[#C87A4B] hover:text-[#111113]"
                      >
                        Ver Vitrina
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/lookbook"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#141413]/20 px-5 py-2.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413] hover:bg-[#141413]/5"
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
