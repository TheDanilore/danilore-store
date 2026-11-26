"use client";

import { ArrowRight, Check, Plus, Search, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { AdaptiveSheet } from "@/components/ui/AdaptiveSheet";
import { PriceTag } from "@/components/ui/PriceTag";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { resolveDefaultVariant, useCart } from "@/context/cart-context";
import { useCatalog } from "@/context/catalog-context";
import type { ProductWithDetails } from "@/types/database";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  query: string;
  onChangeQuery: (value: string) => void;
  onJumpToCatalog?: () => void;
}

const SUGGESTED_TERMS = [
  "Pulsera",
  "Collar",
  "Pareja",
  "Peluche",
  "Bluetooth",
  "Acero",
];

export function SearchOverlay({
  isOpen,
  onClose,
  query,
  onChangeQuery,
  onJumpToCatalog,
}: SearchOverlayProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { categories, products } = useCatalog();
  const { addItem } = useCart();

  const inputRef = useRef<HTMLInputElement>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const deferredQuery = useDeferredValue(query);
  const trimmed = deferredQuery.trim().toLowerCase();

  useEffect(() => {
    if (!isOpen) return;
    const focusId = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 45);
    return () => window.clearTimeout(focusId);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const matches = useMemo(() => {
    if (!trimmed) return [];
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        p.subtitle.toLowerCase().includes(trimmed) ||
        p.material.toLowerCase().includes(trimmed) ||
        p.category.name.toLowerCase().includes(trimmed)
    );
  }, [products, trimmed]);

  const featuredRecovery = useMemo(
    () =>
      products
        .filter((p) => p.is_featured && p.variants.some((v) => v.stock > 0))
        .slice(0, 3),
    [products]
  );

  const handleQuickAdd = (product: ProductWithDetails) => {
    const variant = resolveDefaultVariant(product);
    const res = addItem(product, variant, false);
    if (!res.added) return;
    setJustAddedId(product.id);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  const handleApplyToCatalog = () => {
    const q = query.trim();
    onClose();
    if (pathname === "/catalogo" && onJumpToCatalog) {
      window.setTimeout(onJumpToCatalog, 160);
      return;
    }
    router.push(q ? `/catalogo?q=${encodeURIComponent(q)}` : "/catalogo");
  };

  return (
    <AdaptiveSheet
      isOpen={isOpen}
      onClose={onClose}
      desktopMode="modal"
      maxWidthClass="max-w-2xl"
      ariaLabel="Buscador de productos"
      surfaceClassName="bg-[var(--surface-page)] text-[var(--text-primary)]"
      zIndexClass="z-50"
    >
      <div className="flex max-h-[84dvh] flex-col overflow-hidden md:max-h-[78dvh]">
        {/* Search Input Header (Single focus ring, zero native duplicate X) */}
        <div className="shrink-0 border-b border-[var(--border-subtle)] px-4 pt-3 pb-3.5 sm:px-6 sm:pt-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleApplyToCatalog();
            }}
            className="flex items-center gap-2"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card)]/75 px-3.5 focus-within:ring-2 focus-within:ring-[var(--color-cta-primary)]">
              <Search
                className="h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => onChangeQuery(e.target.value)}
                placeholder="Buscar producto, material o categoría..."
                aria-label="Buscar productos en Danilore Store"
                className="search-input-clean min-h-12 w-full bg-transparent text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] sm:text-sm"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    onChangeQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Limpiar búsqueda"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <ShortcutTooltip label="Cerrar buscador" shortcut="Esc">
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar buscador"
                className="inline-flex h-12 w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] transition-colors hover:bg-[var(--color-cta-dark)] hover:text-[var(--color-cta-dark-ink)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </ShortcutTooltip>
          </form>
        </div>

        {/* Predictive Results Body */}
        <div className="safe-bottom-pad flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <div aria-live="polite" className="sr-only">
            {trimmed
              ? `${matches.length} ${
                  matches.length === 1 ? "resultado" : "resultados"
                } para ${deferredQuery}.`
              : ""}
          </div>

          {!trimmed ? (
            <div className="space-y-6">
              {/* Quick Search Suggestions */}
              <div>
                <p className="mb-2.5 text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                  Búsquedas sugeridas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_TERMS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => onChangeQuery(term)}
                      className="min-h-11 cursor-pointer touch-manipulation rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)]/75 px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Shortcuts */}
              {categories.length > 0 ? (
                <div>
                  <p className="mb-2.5 text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                    Categorías
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/catalogo?categoria=${cat.slug}`}
                        onClick={onClose}
                        className="flex min-h-12 items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)]/65 px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                      >
                        <span>{cat.name}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Highlighted Pieces */}
              {featuredRecovery.length > 0 ? (
                <div>
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                    <Sparkles
                      className="h-3.5 w-3.5 text-[var(--text-accent-accessible)]"
                      aria-hidden="true"
                    />
                    <span>Productos destacados</span>
                  </p>
                  <ul className="divide-y divide-[var(--border-subtle)]">
                    {featuredRecovery.map((product) => (
                      <SearchResultRow
                        key={product.id}
                        product={product}
                        isAdded={justAddedId === product.id}
                        onNavigate={onClose}
                        onQuickAdd={() => handleQuickAdd(product)}
                      />
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : matches.length === 0 ? (
            <div className="space-y-6 py-2">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]/60 p-5 text-center">
                <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  No encontramos productos para “{deferredQuery.trim()}”.
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Prueba otro término (material, categoría) o explora nuestros
                  productos destacados:
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/catalogo?categoria=${cat.slug}`}
                      onClick={onClose}
                      className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-page)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--color-cta-primary)]"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              {featuredRecovery.length > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                    Recomendados disponibles
                  </p>
                  <ul className="divide-y divide-[var(--border-subtle)]">
                    {featuredRecovery.map((product) => (
                      <SearchResultRow
                        key={`empty-${product.id}`}
                        product={product}
                        isAdded={justAddedId === product.id}
                        onNavigate={onClose}
                        onQuickAdd={() => handleQuickAdd(product)}
                      />
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                  {matches.length === 1
                    ? "1 producto encontrado"
                    : `${matches.length} productos encontrados`}
                </p>
                <button
                  type="button"
                  onClick={handleApplyToCatalog}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--text-accent-accessible)] underline"
                >
                  <span>Ver en catálogo</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <ul className="divide-y divide-[var(--border-subtle)]">
                {matches.map((product) => (
                  <SearchResultRow
                    key={product.id}
                    product={product}
                    isAdded={justAddedId === product.id}
                    onNavigate={onClose}
                    onQuickAdd={() => handleQuickAdd(product)}
                  />
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </AdaptiveSheet>
  );
}

function SearchResultRow({
  product,
  isAdded,
  onNavigate,
  onQuickAdd,
}: {
  product: ProductWithDetails;
  isAdded: boolean;
  onNavigate: () => void;
  onQuickAdd: () => void;
}) {
  const defaultVariant = resolveDefaultVariant(product);
  const soldOut = !defaultVariant || defaultVariant.stock <= 0;

  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <Link
        href={`/producto/${product.slug}`}
        onClick={onNavigate}
        className="group flex min-w-0 flex-1 items-center gap-3"
      >
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-card)]">
          <Image
            src={product.image_url}
            alt={product.image_alt}
            fill
            loading="lazy"
            decoding="async"
            sizes="64px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-sm font-semibold text-[var(--text-primary)] group-hover:underline">
            {product.name}
          </p>
          <p className="truncate text-xs text-[var(--text-secondary)]">
            {product.category.name} · {product.subtitle}
          </p>
          <div className="mt-1">
            <PriceTag
              priceCents={product.price_cents}
              compareAtCents={product.compare_at_cents}
              size="sm"
            />
          </div>
        </div>
      </Link>

      <button
        type="button"
        disabled={soldOut}
        onClick={onQuickAdd}
        aria-label={
          soldOut
            ? `${product.name} agotado`
            : `Agregar ${product.name} a la bolsa`
        }
        className={`inline-flex h-12 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors lg:h-10 ${
          soldOut
            ? "cursor-not-allowed bg-[var(--surface-card)] text-[var(--text-secondary)]"
            : isAdded
              ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
              : "bg-[var(--color-cta-dark)] text-[var(--color-cta-dark-ink)] hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)]"
        }`}
      >
        {soldOut ? (
          <span>Agotado</span>
        ) : isAdded ? (
          <>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Listo</span>
          </>
        ) : (
          <>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Agregar</span>
          </>
        )}
      </button>
    </li>
  );
}
