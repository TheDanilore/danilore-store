"use client";

import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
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
  onSelectIndex: (nextIndex: number) => void;
  onClose: () => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function ProductGalleryLightbox({
  isOpen,
  gallery,
  activeIndex,
  onSelectIndex,
  onClose,
}: ProductGalleryLightboxProps) {
  const { prefersReducedMotion } = usePointerCapabilities();
  const [isZoomed, setIsZoomed] = useState(false);
  const lightboxRef = useRef<HTMLDivElement | null>(null);

  const total = gallery.length;
  const activeImage = gallery[activeIndex] ?? gallery[0];

  const handleClose = () => {
    setIsZoomed(false);
    onClose();
  };

  useDialogAccessibility(isOpen, handleClose, lightboxRef);

  const goTo = (next: number) => {
    if (total <= 1) return;
    setIsZoomed(false);
    onSelectIndex(((next % total) + total) % total);
  };

  useHotkeys([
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

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada: ${activeImage.image_alt}`}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-[70] flex flex-col bg-[var(--surface-obsidian)]/96 text-[var(--text-on-dark)] backdrop-blur-md"
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-on-dark)] px-4 py-3 sm:px-8">
            <div className="flex min-w-0 items-center gap-3 text-xs">
              {total > 1 ? (
                <span className="shrink-0 rounded-md bg-white/10 px-2.5 py-1 font-medium tabular-nums">
                  {activeIndex + 1} / {total}
                </span>
              ) : null}
              <span className="truncate text-[var(--text-secondary-on-dark)]">
                {activeImage.caption ?? activeImage.image_alt}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                aria-pressed={isZoomed}
                aria-label={isZoomed ? "Alejar imagen" : "Acercar imagen"}
                className="inline-flex h-12 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[var(--border-on-dark)] bg-white/5 px-4 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:bg-white/12 lg:h-11"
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
                  onClick={handleClose}
                  aria-label="Cerrar imagen ampliada"
                  className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-on-dark)] bg-white/5 text-[var(--text-on-dark)] transition-colors hover:bg-[var(--text-on-dark)] hover:text-[var(--surface-obsidian)] lg:h-11 lg:w-11"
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
                  onClick={() => goTo(activeIndex - 1)}
                  aria-label="Imagen anterior"
                  className="absolute left-3 z-10 inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[var(--surface-pill-dark)] text-[var(--text-on-dark)] transition-colors hover:bg-[var(--surface-obsidian)] sm:left-6 lg:h-11 lg:w-11"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              </ShortcutTooltip>
            ) : null}

            <button
              type="button"
              onClick={() => setIsZoomed((z) => !z)}
              aria-label={
                isZoomed ? "Volver a tamaño completo" : "Acercar detalle 2×"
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
                  onClick={() => goTo(activeIndex + 1)}
                  aria-label="Siguiente imagen"
                  className="absolute right-3 z-10 inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/20 bg-[var(--surface-pill-dark)] text-[var(--text-on-dark)] transition-colors hover:bg-[var(--surface-obsidian)] sm:right-6 lg:h-11 lg:w-11"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </ShortcutTooltip>
            ) : null}
          </div>

          {total > 1 ? (
            <div className="safe-bottom-pad flex shrink-0 items-center justify-center gap-2.5 overflow-x-auto border-t border-[var(--border-on-dark)] px-4 py-3">
              {gallery.map((img, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={`lb-${img.id}`}
                    type="button"
                    onClick={() => {
                      setIsZoomed(false);
                      onSelectIndex(idx);
                    }}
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
  );
}
