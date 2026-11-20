"use client";

import { Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PriceTag } from "@/components/ui/PriceTag";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN } from "@/lib/format";
import type { ProductWithDetails } from "@/types/database";

interface VitrineShelfCardProps {
  product: ProductWithDetails;
  index: number;
  qtyInBag: number;
  onInspect: (productId: string) => void;
  onOpenBag: () => void;
}

/**
 * Semantic illuminated shelf tile (`<article>`) for `/vitrina`.
 * Avoids headings inside interactive buttons, keeps clickable bag badge separate,
 * and optimizes image loading (`preload` for first 2 above-the-fold pieces only).
 */
export function VitrineShelfCard({
  product,
  index,
  qtyInBag,
  onInspect,
  onOpenBag,
}: VitrineShelfCardProps) {
  const { canHoverFine } = usePointerCapabilities();
  const slotCode = String(index + 1).padStart(2, "0");

  const allSoldOut =
    product.variants.length === 0 ||
    product.variants.every((variant) => variant.stock <= 0);

  return (
    <li className="flex min-w-0 flex-col">
      <article className="group flex h-full min-w-0 flex-col">
        <div className="relative">
          <button
            type="button"
            onClick={() => onInspect(product.id)}
            aria-label={`Inspeccionar ${product.name}, ${formatPEN(
              product.price_cents
            )}`}
            className="block w-full cursor-pointer touch-manipulation text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cta-primary)]"
          >
            {/* Recessed Lit Vitrine Alcove */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-on-dark)] bg-[var(--surface-obsidian-elevated)] transition-transform duration-300 group-hover:border-[var(--color-cta-primary)]/65">
              <Image
                src={product.image_url}
                alt={product.image_alt}
                fill
                preload={index < 2}
                loading={index < 2 ? undefined : "lazy"}
                decoding="async"
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 19vw"
                quality={85}
                className={`object-cover object-center ${
                  allSoldOut ? "opacity-60" : ""
                } ${
                  canHoverFine
                    ? "transition-transform duration-300 group-hover:scale-[1.04]"
                    : ""
                }`}
              />

              {/* Subtle alcove edge shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(0,0,0,0.34)]"
              />

              {/* Slot Code Pill */}
              <span className="pointer-events-none absolute top-2 left-2 rounded-full border border-white/15 bg-[var(--surface-pill-dark)] px-2 py-0.5 font-mono text-xs font-medium text-[var(--text-on-dark)] tabular-nums">
                {slotCode}
              </span>

              {/* Status Badge (Sold Out only; discount lives cleanly on PriceTag below) */}
              {allSoldOut ? (
                <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-[var(--badge-oos-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--badge-oos-text)]">
                  Agotado
                </span>
              ) : null}

              {/* Desktop-only hover preview cue */}
              {canHoverFine && !allSoldOut ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 bottom-2 inline-flex translate-y-1 items-center gap-1 rounded-full border border-white/20 bg-[var(--surface-pill-dark)] px-2.5 py-1 text-xs font-semibold text-[var(--text-on-dark)] opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Vista rápida</span>
                </span>
              ) : null}
            </div>

            {/* Floating Acrylic Shelf Ledge + Warm Amber Underglow */}
            <div aria-hidden="true" className="relative mt-1.5 w-full">
              <div className="h-2 w-full rounded-sm border border-white/25 bg-gradient-to-b from-white/25 via-white/10 to-white/5" />
              <div
                className={`vitrine-shelf-glow mx-auto h-3.5 w-[88%] rounded-b-full transition-opacity duration-300 ${
                  canHoverFine
                    ? "opacity-45 group-hover:opacity-100 group-focus-within:opacity-100"
                    : "opacity-65"
                }`}
              />
            </div>
          </button>

          {/* Interactive Sibling Bag Counter (never nested button) */}
          {qtyInBag > 0 ? (
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Abrir bolsa: ${qtyInBag} ${
                qtyInBag === 1 ? "unidad" : "unidades"
              } de ${product.name}`}
              className="absolute top-2 right-2 z-20 inline-flex min-h-7 cursor-pointer touch-manipulation items-center rounded-full bg-[var(--color-cta-primary)] px-2.5 text-xs font-semibold text-[var(--color-cta-primary-ink)] tabular-nums shadow-sm transition-transform before:absolute before:-inset-2 before:content-[''] hover:scale-105"
            >
              ×{qtyInBag}
            </button>
          ) : null}
        </div>

        {/* Gallery Plate Beneath Shelf (clean wrapping, never truncates names on mobile) */}
        <div className="mt-1.5 flex flex-1 flex-col justify-between gap-1.5 px-0.5">
          <div>
            <h2 className="font-display text-sm leading-snug font-semibold text-[var(--text-on-dark)]">
              <Link
                href={`/producto/${product.slug}`}
                className="line-clamp-2 inline-block py-0.5 transition-colors hover:text-[var(--text-accent-on-dark)] hover:underline"
              >
                {product.name}
              </Link>
            </h2>
            <p className="mt-0.5 truncate text-xs text-[var(--text-muted-on-dark)]">
              {product.subtitle}
            </p>
          </div>

          <PriceTag
            priceCents={product.price_cents}
            compareAtCents={product.compare_at_cents}
            size="sm"
            tone="dark"
            align="left"
          />
        </div>
      </article>
    </li>
  );
}
