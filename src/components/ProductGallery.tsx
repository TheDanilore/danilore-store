"use client";

import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { useDialogAccessibility } from "@/hooks/use-dialog-accessibility";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import type { ProductImageRow } from "@/types/database";

interface ProductGalleryProps {
  gallery: ProductImageRow[];
  selectedVariantId?: string | null;
  badge?: string | null;
  layoutId?: string;
  sizes?: string;
  /** True only when rendered above the fold as the primary LCP visual (e.g. PDP). */
  isPrimaryAboveFold?: boolean;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function ProductGallery({
  gallery,
  selectedVariantId = null,
  badge = null,
  layoutId,
  sizes = "(max-width: 1024px) 100vw, 560px",
  isPrimaryAboveFold = false,
}: ProductGalleryProps) {
  const { prefersReducedMotion } = usePointerCapabilities();
  const normalizedVariantId = selectedVariantId ?? null;

  const [manualSelection, setManualSelection] = useState<{
    variantId: string | null;
    index: number;
  } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const lightboxRef = useRef<HTMLDivElement | null>(null);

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

  const closeLightbox = () => {
    setLightboxOpen(false);
    setIsZoomed(false);
  };

  // Stack-aware dialog trap & Escape handler
  useDialogAccessibility(lightboxOpen, closeLightbox, lightboxRef);

  const selectIndex = (next: number) => {
    if (total === 0) return;
    setIsZoomed(false);
    setManualSelection({
      variantId: normalizedVariantId,
      index: ((next % total) + total) % total,
    });
  };

  const goTo = (next: number) => {
    if (total <= 1) return;
    selectIndex(next);
  };

  // Silent arrow navigation when lightbox is open (silenced automatically in inputs)
  useHotkeys([
    {
      key: "ArrowLeft",
      enabled: lightboxOpen && total > 1,
      handler: () => goTo(safeIndex - 1),
    },
    {
      key: "ArrowRight",
      enabled: lightboxOpen && total > 1,
      handler: () => goTo(safeIndex + 1),
    },
  ]);

  if (!activeImage) return null;

  const shouldPreloadMain = isPrimaryAboveFold && safeIndex === 0;

  return (
    <div
      role="region"
      aria-label="Galería de imágenes del producto"
      onKeyDown={(e) => {
        if (lightboxOpen || total <= 1) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goTo(safeIndex - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goTo(safeIndex + 1);
        }
      }}
      className="w-full"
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
              loading={shouldPreloadMain ? undefined : "lazy"}
              decoding="async"
              quality={90}
              sizes={sizes}
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Full-image click target to open Lightbox Zoom */}
        <button
          type="button"
          onClick={() => {
            setIsZoomed(false);
            setLightboxOpen(true);
          }}
          aria-label={`Ampliar imagen${
            activeImage.caption ? `: ${activeImage.caption}` : ""
          }`}
          className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--color-cta-primary)]"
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
              className="pointer-events-none rounded-md bg-[#111113]/82 px-2.5 py-1.5 text-xs font-medium text-[#F5F3EE] tabular-nums"
            >
              {safeIndex + 1} / {total}
            </span>
          ) : null}
          <ShortcutTooltip label="Ampliar imagen">
            <button
              type="button"
              onClick={() => {
                setIsZoomed(false);
                setLightboxOpen(true);
              }}
              aria-label="Agrandar imagen en pantalla completa"
              className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[#111113]/82 text-[#F5F3EE] transition-colors hover:bg-[#111113] lg:h-11 lg:w-11"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </ShortcutTooltip>
        </div>

        {activeImage.caption ? (
          <span className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-md bg-[#111113]/82 px-2.5 py-1 text-xs font-medium text-[#F5F3EE]">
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
                className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[#111113]/82 text-[#F5F3EE] transition-colors hover:bg-[#111113] lg:h-11 lg:w-11"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </ShortcutTooltip>
            <ShortcutTooltip label="Siguiente imagen" shortcut="→" placement="top">
              <button
                type="button"
                onClick={() => goTo(safeIndex + 1)}
                aria-label="Siguiente imagen"
                className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[#111113]/82 text-[#F5F3EE] transition-colors hover:bg-[#111113] lg:h-11 lg:w-11"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </ShortcutTooltip>
          </div>
        ) : null}
      </motion.div>

      <div
        aria-hidden="true"
        className="mx-10 mt-2 h-0.5 rounded-full bg-[var(--color-cta-primary)]/80"
      />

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
                    className="absolute top-1 right-1 h-2 w-2 rounded-full border border-[#111113] bg-[var(--color-cta-primary)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Full-Screen Zoom Lightbox (portaled to body with stack-safe Escape & focus trap) */}
      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {lightboxOpen ? (
                <motion.div
                  ref={lightboxRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Vista ampliada: ${activeImage.image_alt}`}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  className="fixed inset-0 z-[70] flex flex-col bg-[#0B0B0D]/96 text-[#F5F3EE] backdrop-blur-md"
                >
                  <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-8">
                    <div className="flex min-w-0 items-center gap-3 text-xs">
                      {total > 1 ? (
                        <span className="shrink-0 rounded-md bg-white/10 px-2.5 py-1 font-medium tabular-nums">
                          {safeIndex + 1} / {total}
                        </span>
                      ) : null}
                      <span className="truncate text-[#C2BDB4]">
                        {activeImage.caption ?? activeImage.image_alt}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsZoomed((z) => !z)}
                        aria-pressed={isZoomed}
                        aria-label={isZoomed ? "Alejar imagen" : "Acercar imagen"}
                        className="inline-flex h-12 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/12 lg:h-11"
                      >
                        {isZoomed ? (
                          <>
                            <ZoomOut className="h-4 w-4" aria-hidden="true" />
                            <span>1×</span>
                          </>
                        ) : (
                          <>
                            <ZoomIn className="h-4 w-4" aria-hidden="true" />
                            <span>2×</span>
                          </>
                        )}
                      </button>

                      <ShortcutTooltip label="Cerrar vista ampliada" shortcut="Esc">
                        <button
                          type="button"
                          onClick={closeLightbox}
                          aria-label="Cerrar imagen ampliada"
                          className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#F5F3EE] transition-colors hover:bg-[#F5F3EE] hover:text-[#111113] lg:h-11 lg:w-11"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </ShortcutTooltip>
                    </div>
                  </div>

                  <div className="relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8">
                    {total > 1 && !isZoomed ? (
                      <ShortcutTooltip label="Imagen anterior" shortcut="←">
                        <button
                          type="button"
                          onClick={() => goTo(safeIndex - 1)}
                          aria-label="Imagen anterior"
                          className="absolute left-3 z-10 inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[#111113]/85 text-[#F5F3EE] transition-colors hover:bg-[#111113] sm:left-6 lg:h-11 lg:w-11"
                        >
                          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </ShortcutTooltip>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => setIsZoomed((z) => !z)}
                      aria-label={
                        isZoomed
                          ? "Volver a tamaño completo"
                          : "Acercar detalle 2×"
                      }
                      className={`relative shrink-0 overflow-hidden rounded-2xl bg-[var(--surface-card)] transition-all duration-200 ${
                        isZoomed
                          ? "h-[min(150dvh,1120px)] w-[min(150vw,1120px)] cursor-zoom-out"
                          : "h-[min(74dvh,760px)] w-[min(90vw,760px)] cursor-zoom-in"
                      }`}
                    >
                      <Image
                        src={activeImage.image_url}
                        alt={activeImage.image_alt}
                        fill
                        loading="lazy"
                        decoding="async"
                        quality={90}
                        sizes={isZoomed ? "1120px" : "760px"}
                        className="object-contain"
                      />
                    </button>

                    {total > 1 && !isZoomed ? (
                      <ShortcutTooltip label="Siguiente imagen" shortcut="→">
                        <button
                          type="button"
                          onClick={() => goTo(safeIndex + 1)}
                          aria-label="Siguiente imagen"
                          className="absolute right-3 z-10 inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[#111113]/85 text-[#F5F3EE] transition-colors hover:bg-[#111113] sm:right-6 lg:h-11 lg:w-11"
                        >
                          <ChevronRight className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </ShortcutTooltip>
                    ) : null}
                  </div>

                  {total > 1 ? (
                    <div className="safe-bottom-pad flex shrink-0 items-center justify-center gap-2.5 overflow-x-auto border-t border-white/10 px-4 py-3">
                      {gallery.map((img, idx) => {
                        const isActive = idx === safeIndex;
                        return (
                          <button
                            key={`lb-${img.id}`}
                            type="button"
                            onClick={() => selectIndex(idx)}
                            aria-current={isActive ? "true" : undefined}
                            aria-label={`Ampliar imagen ${idx + 1} de ${total}`}
                            className={`relative h-14 w-14 shrink-0 cursor-pointer touch-manipulation overflow-hidden rounded-xl border-2 bg-[var(--surface-card)] transition-all ${
                              isActive
                                ? "border-[var(--color-cta-primary)] opacity-100"
                                : "border-white/15 opacity-65 hover:opacity-100"
                            }`}
                          >
                            <Image
                              src={img.image_url}
                              alt=""
                              fill
                              loading="lazy"
                              decoding="async"
                              sizes="56px"
                              className="object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body
          )
        : null}
    </div>
  );
}
