"use client";

import { ArrowUpDown } from "lucide-react";
import { motion } from "motion/react";
import type { CategoryRow, CategorySlug } from "@/types/database";

export type CategoryFilter = "all" | CategorySlug;
export type SortOption = "featured" | "price-asc" | "price-desc";

interface CategoryBarProps {
  categories: CategoryRow[];
  activeCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  countsBySlug: Record<CategoryFilter, number>;
  visibleCount: number;
  isSearching: boolean;
  sortBy: SortOption;
  onChangeSort: (sort: SortOption) => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function CategoryBar({
  categories,
  activeCategory,
  onSelectCategory,
  countsBySlug,
  visibleCount,
  isSearching,
  sortBy,
  onChangeSort,
}: CategoryBarProps) {
  const items: { slug: CategoryFilter; label: string }[] = [
    { slug: "all", label: "Todos" },
    ...categories.map((c) => ({ slug: c.slug, label: c.name })),
  ];

  const displayedCount = isSearching
    ? visibleCount
    : (countsBySlug[activeCategory] ?? 0);

  return (
    <div
      id="catalogo"
      className="scroll-mt-32 border-b border-[#141413]/10 bg-[#F3F1ED] py-5 sm:py-6 md:scroll-mt-24"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-8 md:flex-row md:items-center md:justify-between">
        {/* Category Filter Pills with subtle horizontal scroll cue on mobile */}
        <div className="relative sm:static">
          <div
            role="group"
            aria-label="Filtrar productos por categoría"
            className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pr-10 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0 sm:pb-0"
          >
            {items.map((item) => {
              const isActive = activeCategory === item.slug;
              const count = countsBySlug[item.slug] ?? 0;

              return (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectCategory(item.slug)}
                  className={`relative min-h-11 shrink-0 cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-[#F3F1ED]"
                      : "border border-[#141413]/12 bg-[#E9E6DF]/70 text-[#141413] hover:border-[#141413]/30"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="category-active-pill"
                      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                      className="absolute inset-0 rounded-xl bg-[#141413]"
                    />
                  ) : null}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    <span>{item.label}</span>
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? "text-[#C7C2B9]" : "text-[#5C5852]"
                      }`}
                    >
                      {count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -right-4 w-10 bg-gradient-to-l from-[#F3F1ED] via-[#F3F1ED]/85 to-transparent sm:hidden"
          />
        </div>

        {/* Sort Control */}
        <div className="flex items-center justify-between gap-3 md:justify-end">
          <span className="text-xs font-medium text-[#5C5852] tabular-nums">
            {displayedCount === 1
              ? "1 pieza disponible"
              : `${displayedCount} piezas disponibles`}
          </span>

          <label
            htmlFor="catalogo-sort"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#141413]/12 bg-[#E9E6DF]/70 px-3.5 py-2 text-xs font-medium text-[#141413] focus-within:outline-2 focus-within:outline-[#C87A4B] focus-within:outline-offset-2"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#5C5852]" aria-hidden="true" />
            <span className="sr-only">Ordenar productos</span>
            <select
              id="catalogo-sort"
              name="sort"
              value={sortBy}
              onChange={(e) => onChangeSort(e.target.value as SortOption)}
              className="cursor-pointer bg-transparent pr-1 text-xs font-medium text-[#141413] focus:outline-none"
            >
              <option value="featured">Destacados</option>
              <option value="price-asc">Menor precio</option>
              <option value="price-desc">Mayor precio</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}
