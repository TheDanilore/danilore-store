"use client";

import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { useDialogAccessibility } from "@/hooks/use-dialog-accessibility";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import type { ProductImageRow } from "@/types/database";

interface ProductGalleryLightboxProps {
  isOpen: boolean;
  gallery: ProductImageRow[];
  activeIndex: number;
  productName?: string;
  onSelectIndex: (nextIndex: number) => void;
  onClose: () => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const MIN_SCALE = 1;
const MAX_SCALE = 3;
const SCALE_STEP = 0.75;

/**
 * Fullscreen interactive lightbox with stepped GPU zoom (100%-300%),
 * pointer-captured drag panning, and silent keyboard shortcuts revealed via tooltip.
 */
export function ProductGalleryLightbox({
  isOpen,
  gallery,
  activeIndex,
  productName,
  onSelectIndex,
  onClose,
}: ProductGalleryLightboxProps) {
  const { prefersReducedMotion } = usePointerCapabilities();
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    originX: number;
    originY: number;
  } | null>(null);
  const didDragRef = useRef(false);

  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const total = gallery.length;
  const activeImage = gallery[activeIndex] ?? gallery[0];

  const resetZoom = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleClose = useCallback(() => {
    resetZoom();
    onClose();
  }, [resetZoom, onClose]);

  useDialogAccessibility(isOpen, handleClose, lightboxRef);

  const goTo = useCallback(
    (next: number) => {
      if (total <= 1) return;
      resetZoom();
      onSelectIndex(((next % total) + total) % total);
    },
    [total, resetZoom, onSelectIndex]
  );

  const handleZoomIn = useCallback(() => {
    setScale((s) => Math.min(MAX_SCALE, Number((s + SCALE_STEP).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale((s) => {
      const next = Math.max(MIN_SCALE, Number((s - SCALE_STEP).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  useHotkeys([
    {
      key: "+",
      enabled: isOpen,
      handler: handleZoomIn,
    },
    {
      key: "=",
      enabled: isOpen,
      handler: handleZoomIn,
    },
    {
      key: "-",
      enabled: isOpen,
      handler: handleZoomOut,
    },
    {
      key: "0",
      enabled: isOpen && scale > 1,
      handler: resetZoom,
    },
    {
      key: "ArrowLeft",
      enabled: isOpen && total > 1,
      handler: () => goTo(activeIndex - 1),
    },
    {
      key: "ArrowRight",
      enabled: isOpen && total > 1,
      handler: () => goTo(activeIndex + 1),
    },
  ]);

  if (typeof document === "undefined" || !activeImage) return null;

  const displayTitle =
    productName ?? activeImage.caption ?? activeImage.image_alt;

  const handleImageClick = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (scale > 1) {
      resetZoom();
    } else {
      setScale(2.25);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (scale <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    didDragRef.current = false;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      didDragRef.current = true;
    }
    const maxOffset = (scale - 1) * 260;
    setPan({
      x: Math.max(
        -maxOffset,
        Math.min(maxOffset, dragStartRef.current.originX + dx)
      ),
      y: Math.max(
        -maxOffset,
        Math.min(maxOffset, dragStartRef.current.originY + dy)
      ),
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Vista a pantalla completa: ${displayTitle}`}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-[70] flex h-dvh w-screen flex-col bg-[var(--surface-lightbox)] text-[var(--text-on-dark)] backdrop-blur-md select-none"
        >
          {/* Top Toolbar */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-on-dark)] px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-[var(--text-on-dark)] sm:text-base">
                {displayTitle}
              </p>
              <p className="text-xs text-[var(--text-muted-on-dark)] tabular-nums">
                Vista {activeIndex + 1} de {total} · Zoom{" "}
                {Math.round(scale * 100)}%
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <ShortcutTooltip label="Alejar zoom" shortcut="-">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={scale <= MIN_SCALE}
                  aria-label="Alejar zoom"
                  className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-white/10 text-[var(--text-on-dark)] transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 lg:h-11 lg:w-11"
                >
                  <ZoomOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </ShortcutTooltip>

              <ShortcutTooltip label="Acercar zoom" shortcut="+">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={scale >= MAX_SCALE}
                  aria-label="Acercar zoom"
                  className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-white/10 text-[var(--text-on-dark)] transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 lg:h-11 lg:w-11"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
              </ShortcutTooltip>

              {scale > 1 ? (
                <ShortcutTooltip label="Restablecer zoom" shortcut="0">
                  <button
                    type="button"
                    onClick={resetZoom}
                    aria-label="Restablecer zoom"
                    className="inline-flex h-12 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[var(--border-on-dark)] bg-white/10 px-3.5 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:bg-white/20 lg:h-11"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline tabular-nums">100%</span>
                  </button>
                </ShortcutTooltip>
              ) : null}

              <ShortcutTooltip label="Cerrar visor" shortcut="Esc">
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Cerrar imagen ampliada"
                  className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)] lg:h-11 lg:w-11"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </ShortcutTooltip>
            </div>
          </div>

          {/* Fullscreen Zoomable Stage */}
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
          >
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onClick={handleImageClick}
              className={`relative flex h-full w-full items-center justify-center ${
                scale > 1
                  ? isDragging
                    ? "cursor-grabbing touch-none"
                    : "cursor-grab touch-none"
                  : "cursor-zoom-in"
              }`}
            >
              <div
                className={`relative h-full w-full ${
                  isDragging || prefersReducedMotion
                    ? ""
                    : "transition-transform duration-200 ease-out"
                }`}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
                }}
              >
                <Image
                  src={activeImage.image_url}
                  alt={activeImage.image_alt}
                  fill
                  priority
                  quality={90}
                  sizes="100vw"
                  draggable={false}
                  className="object-contain"
                />
              </div>
            </div>

            {total > 1 ? (
              <>
                <ShortcutTooltip label="Imagen anterior" shortcut="←">
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex - 1)}
                    aria-label="Imagen anterior"
                    className="absolute top-1/2 left-3 z-20 inline-flex h-12 w-12 -translate-y-1/2 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-[var(--surface-lightbox-control)] text-[var(--text-on-dark)] shadow-lg transition-colors hover:bg-[var(--color-cta-primary)] sm:left-6 lg:h-11 lg:w-11"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                </ShortcutTooltip>

                <ShortcutTooltip label="Imagen siguiente" shortcut="→">
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex + 1)}
                    aria-label="Imagen siguiente"
                    className="absolute top-1/2 right-3 z-20 inline-flex h-12 w-12 -translate-y-1/2 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-[var(--surface-lightbox-control)] text-[var(--text-on-dark)] shadow-lg transition-colors hover:bg-[var(--color-cta-primary)] sm:right-6 lg:h-11 lg:w-11"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </ShortcutTooltip>
              </>
            ) : null}
          </div>

          {/* Bottom Thumbnails + Neutral Touch Guidance */}
          <div className="safe-bottom-pad flex shrink-0 flex-col items-center gap-2 border-t border-[var(--border-on-dark)] px-4 py-3">
            {total > 1 ? (
              <div className="flex max-w-full items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {gallery.map((img, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={`lb-${img.id}`}
                      type="button"
                      onClick={() => {
                        resetZoom();
                        onSelectIndex(idx);
                      }}
                      aria-current={isActive ? "true" : undefined}
                      aria-label={`Ampliar imagen ${idx + 1} de ${total}`}
                      className={`relative h-12 w-12 shrink-0 cursor-pointer touch-manipulation overflow-hidden rounded-lg border transition-all sm:h-14 sm:w-14 ${
                        isActive
                          ? "border-[var(--color-cta-primary)] ring-2 ring-[var(--color-cta-primary)]"
                          : "border-[var(--border-on-dark)] opacity-60 hover:opacity-100"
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
            <p className="text-center text-xs text-[var(--text-muted-on-dark)]">
              {scale > 1
                ? "Arrastra para explorar el detalle · Toca para volver a 100%"
                : "Toca la imagen para acercar el detalle"}
            </p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
