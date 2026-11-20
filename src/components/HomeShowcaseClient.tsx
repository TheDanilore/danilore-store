"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { lazy, Suspense, useMemo, useState } from "react";
import { HeroStage } from "@/components/HeroStage";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { SiteFooter } from "@/components/SiteFooter";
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

export function HomeShowcaseClient({
  categories,
  allProducts,
  heroLooks,
  initialStandId,
}: HomeShowcaseClientProps) {
  const router = useRouter();
  const [activeStandId, setActiveStandId] = useState(
    () =>
      (initialStandId && heroLooks.some((l) => l.id === initialStandId)
        ? initialStandId
        : heroLooks[0]?.id) ?? ""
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

  // 4 Category Editorial Cards with real counts & lead photography
  const categoryCards = useMemo(() => {
    return categories.map((cat) => {
      const catProducts = allProducts.filter((p) => p.category_id === cat.id);
      const lead = catProducts[0];
      return {
        category: cat,
        count: catProducts.length,
        imageUrl: lead?.image_url ?? "/images/hero-stand-perchero.jpg",
        imageAlt: lead?.image_alt ?? cat.name,
      };
    });
  }, [categories, allProducts]);

  // Curated 4 signature pieces for the Home showcase row
  const signaturePieces = useMemo(
    () => allProducts.filter((p) => p.is_featured).slice(0, 4),
    [allProducts]
  );

  return (
    <div className="min-h-dvh bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar onJumpToCatalog={() => router.push("/catalogo")} />

      <main>
        <HeroStage
          looks={heroLooks}
          products={allProducts}
          activeStandId={activeStandId}
          onChangeStand={setActiveStandId}
          onExploreCatalog={() => router.push("/catalogo")}
          onInspectProduct={(product) => openSpotlight(product, null, false)}
        />

        {/* Semantic Trust Strip */}
        <section
          aria-label="Pagos, garantías y atención"
          data-surface="obsidian"
          className="border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian-soft)] px-4 py-3.5 text-xs text-[var(--text-secondary-on-dark)] sm:px-8"
        >
          <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2">
            <li>Yape · Plin · tarjeta · transferencia</li>
            <li>Stock verificado en Lima</li>
            <li>Cambios en 7 días</li>
            <li>Pedido directo por WhatsApp</li>
          </ul>
        </section>

        {/* Editorial Category Discovery Cards (links to /catalogo?categoria=...) */}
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
                  Curaduría organizada en cuatro líneas esenciales para vestir y
                  equipar el estudio.
                </p>
              </div>
              <Link
                href="/catalogo"
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-[var(--text-accent-accessible)] underline"
              >
                <span>Ver las {allProducts.length} piezas del catálogo</span>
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
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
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

        {/* Curated Signature Pieces (4-item row) + Direct CTA to /catalogo */}
        <section
          aria-labelledby="home-featured-heading"
          className="bg-[var(--surface-page)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="home-featured-heading"
                  className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl"
                >
                  Selección destacada.
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
                  Cuatro piezas clave disponibles ahora para compra inmediata o
                  vista rápida.
                </p>
              </div>
              <Link
                href="/catalogo"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-cta-dark)] px-5 text-xs font-semibold text-[var(--color-cta-dark-ink)] transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)] lg:min-h-11"
              >
                <span>Ir al catálogo ({allProducts.length})</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {signaturePieces.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={idx}
                  onInspect={openSpotlight}
                />
              ))}
            </div>

            {/* Editorial Vitrina & Lookbook Showcase Banner */}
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
                      Visualiza las piezas sobre repisas iluminadas en la vitrina
                      o arma conjuntos completos con 10% de ahorro en el
                      lookbook.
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
                      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-current/5 lg:min-h-11"
                    >
                      Ver Lookbook
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Monolith Closing Dispatch & Studio Guarantees Band */}
        <section
          id="envios"
          data-surface="obsidian"
          className="scroll-mt-24 bg-[var(--surface-obsidian)] py-14 text-[var(--text-on-dark)] sm:py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl leading-[0.98] font-bold tracking-[-0.035em] text-[var(--text-on-dark)] sm:text-5xl">
                Despacho real desde Lima.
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
                <Link
                  href="/catalogo"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-[var(--text-on-dark)] transition-colors hover:bg-white/10 lg:min-h-11"
                >
                  Explorar catálogo
                </Link>
              </div>
            </div>

            <dl className="divide-y divide-white/12 border-y border-white/12 lg:col-span-6">
              <div className="flex flex-col gap-1 py-4 min-[380px]:flex-row min-[380px]:items-baseline min-[380px]:justify-between min-[380px]:gap-6">
                <dt className="text-xs font-medium tracking-wide text-[var(--text-muted-on-dark)] uppercase">
                  Lima Metropolitana
                </dt>
                <dd className="font-display text-base font-semibold text-[var(--text-on-dark)] tabular-nums min-[380px]:text-right">
                  Entrega 24–48 h
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-4 min-[380px]:flex-row min-[380px]:items-baseline min-[380px]:justify-between min-[380px]:gap-6">
                <dt className="text-xs font-medium tracking-wide text-[var(--text-muted-on-dark)] uppercase">
                  Todo el Perú
                </dt>
                <dd className="font-display text-base font-semibold text-[var(--text-on-dark)] tabular-nums min-[380px]:text-right">
                  Embalaje rígido · 2–4 días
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
