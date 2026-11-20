"use client";

import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { lazy, Suspense, useRef, useState } from "react";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import type { ProductImageRow } from "@/types/database";

const ProductGalleryLightbox = lazy(() =>
  import("@/components/ProductGalleryLightbox").then((mod) => ({
    default: mod.ProductGalleryLightbox,
  }))
);

interface ProductGalleryProps {
  gallery: ProductImageRow[];
  selectedVariantId?: string | null;
  badge?: string | null;
  layoutId?: string;
  sizes?: string;
  /** True only when rendered above the fold as the primary LCP visual (e.g. PDP). */
  isPrimaryAboveFold?: boolean;
  /** Renders decorative amber hairline below main gallery container. */
  showShelfLine?: boolean;
  /** Enables silent global ArrowLeft/ArrowRight navigation when no modal/input is active. */
  enableGlobalHotkeys?: boolean;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function ProductGallery({
  gallery,
  selectedVariantId = null,
  badge = null,
  layoutId,
  sizes = "(max-width: 1024px) 100vw, 560px",
  isPrimaryAboveFold = false,
  showShelfLine = true,
  enableGlobalHotkeys = false,
}: ProductGalleryProps) {
  const { prefersReducedMotion } = usePointerCapabilities();
  const normalizedVariantId = selectedVariantId ?? null;
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [manualSelection, setManualSelection] = useState<{
    variantId: string | null;
    index: number;
  } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [hasOpenedLightbox, setHasOpenedLightbox] = useState(false);

  const variantMatchIndex = normalizedVariantId
    ? gallery.findIndex((img) => img.variant_id === normalizedVariantId)
    : -1;
  const derivedIndex =
    manualSelection && manualSelection.variantId === normalizedVariantId
      ? manualSelection.index
      : variantMatchIndex >= 0
        ? variantMatchIndex
        : 0;

  const safeIndex =
    derivedIndex >= 0 && derivedIndex < gallery.length ? derivedIndex : 0;
  const activeImage = gallery[safeIndex] ?? gallery[0];
  const total = gallery.length;

  const selectIndex = (next: number) => {
    if (total === 0) return;
    setManualSelection({
      variantId: normalizedVariantId,
      index: ((next % total) + total) % total,
    });
  };

  const goTo = (next: number) => {
    if (total <= 1) return;
    selectIndex(next);
  };

  const openLightbox = () => {
    setHasOpenedLightbox(true);
    setLightboxOpen(true);
  };

  useHotkeys([
    {
      key: "ArrowLeft",
      enabled: enableGlobalHotkeys && !lightboxOpen && total > 1,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        goTo(safeIndex - 1);
      },
    },
    {
      key: "ArrowRight",
      enabled: enableGlobalHotkeys && !lightboxOpen && total > 1,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        goTo(safeIndex + 1);
      },
    },
  ]);

  if (!activeImage) return null;

  const shouldPreloadMain = isPrimaryAboveFold && safeIndex === 0;

  return (
    <div
      role="region"
      data-gallery-region="true"
      aria-label="Galería de imágenes del producto"
      onKeyDown={(e) => {
        if (lightboxOpen || total <= 1) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          e.stopPropagation();
          goTo(safeIndex - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          e.stopPropagation();
          goTo(safeIndex + 1);
        }
      }}
      onTouchStart={(e) => {
        if (total <= 1 || e.touches.length !== 1) return;
        touchStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }}
      onTouchEnd={(e) => {
        const start = touchStartRef.current;
        touchStartRef.current = null;
        if (!start || total <= 1 || e.changedTouches.length !== 1) return;
        const deltaX = e.changedTouches[0].clientX - start.x;
        const deltaY = e.changedTouches[0].clientY - start.y;
        if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
          goTo(deltaX < 0 ? safeIndex + 1 : safeIndex - 1);
        }
      }}
      className="min-w-0 w-full"
    >
      <motion.div
        layoutId={prefersReducedMotion ? undefined : layoutId}
        transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
        className="relative aspect-square w-full overflow-hidden rounded-3xl border border-white/10 bg-[var(--surface-card)] shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeImage.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="absolute inset-0"
          >
            <Image
              src={activeImage.image_url}
              alt={activeImage.image_alt}
              fill
              preload={shouldPreloadMain}
              decoding="async"
              quality={90}
              sizes={sizes}
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Pointer/touch click target to open Lightbox Zoom (keyboard uses top-right button cleanly once) */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={openLightbox}
          className="absolute inset-0 z-10 cursor-zoom-in"
        />

        {badge ? (
          <span className="pointer-events-none absolute top-4 left-4 z-20 rounded-md bg-[var(--badge-discount-bg)] px-3 py-1 text-xs font-medium text-[var(--badge-discount-text)]">
            {badge}
          </span>
        ) : null}

        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
          {total > 1 ? (
            <span
              aria-live="polite"
              className="pointer-events-none rounded-md bg-[var(--surface-pill-dark)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-on-dark)] tabular-nums"
            >
              {safeIndex + 1} / {total}
            </span>
          ) : null}
          <ShortcutTooltip label="Ampliar imagen">
            <button
              type="button"
              onClick={openLightbox}
              aria-label="Agrandar imagen en pantalla completa"
              className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[var(--surface-pill-dark)] text-[var(--text-on-dark)] transition-colors hover:bg-[var(--surface-obsidian)] lg:h-11 lg:w-11"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </ShortcutTooltip>
        </div>

        {activeImage.caption ? (
          <span className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-md bg-[var(--surface-pill-dark)] px-2.5 py-1 text-xs font-medium text-[var(--text-on-dark)]">
            {activeImage.caption}
          </span>
        ) : null}

        {total > 1 ? (
          <div className="absolute right-3 bottom-3 z-20 flex items-center gap-1.5">
            <ShortcutTooltip label="Imagen anterior" shortcut="←" placement="top">
              <button
                type="button"
                onClick={() => goTo(safeIndex - 1)}
                aria-label="Imagen anterior"
                className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[var(--surface-pill-dark)] text-[var(--text-on-dark)] transition-colors hover:bg-[var(--surface-obsidian)] lg:h-11 lg:w-11"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </ShortcutTooltip>
            <ShortcutTooltip label="Siguiente imagen" shortcut="→" placement="top">
              <button
                type="button"
                onClick={() => goTo(safeIndex + 1)}
                aria-label="Siguiente imagen"
                className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[var(--surface-pill-dark)] text-[var(--text-on-dark)] transition-colors hover:bg-[var(--surface-obsidian)] lg:h-11 lg:w-11"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </ShortcutTooltip>
          </div>
        ) : null}
      </motion.div>

      {showShelfLine ? (
        <div
          aria-hidden="true"
          className="mx-10 mt-2 h-0.5 rounded-full bg-[var(--color-cta-primary)]/80"
        />
      ) : null}

      {total > 1 ? (
        <div className="mt-3 flex items-center gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {gallery.map((img, idx) => {
            const isActive = idx === safeIndex;
            const matchesVariant =
              Boolean(normalizedVariantId) &&
              img.variant_id === normalizedVariantId;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => selectIndex(idx)}
                aria-current={isActive ? "true" : undefined}
                aria-label={`Ver imagen ${idx + 1} de ${total}${
                  img.caption ? `: ${img.caption}` : ""
                }`}
                className={`relative h-14 w-14 shrink-0 cursor-pointer touch-manipulation overflow-hidden rounded-xl border-2 bg-[var(--surface-card)] transition-all sm:h-16 sm:w-16 ${
                  isActive
                    ? "border-[var(--color-cta-primary)] opacity-100"
                    : matchesVariant
                      ? "border-white/45 opacity-90 hover:opacity-100"
                      : "border-white/15 opacity-70 hover:border-white/40 hover:opacity-100"
                }`}
              >
                <Image
                  src={img.image_url}
                  alt=""
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="64px"
                  className="object-cover"
                />
                {matchesVariant ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 h-2 w-2 rounded-full border border-[var(--surface-obsidian)] bg-[var(--color-cta-primary)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {hasOpenedLightbox ? (
        <Suspense fallback={null}>
          <ProductGalleryLightbox
            isOpen={lightboxOpen}
            gallery={gallery}
            activeIndex={safeIndex}
            onSelectIndex={selectIndex}
            onClose={() => setLightboxOpen(false)}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
