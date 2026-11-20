"use client";

import {
  AnimatePresence,
  motion,
  useDragControls,
  type PanInfo,
} from "motion/react";
import { createContext, useContext, useRef, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDialogAccessibility } from "@/hooks/use-dialog-accessibility";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";

interface AdaptiveSheetProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabelledBy?: string;
  ariaLabel?: string;
  desktopMode?: "drawer" | "modal";
  maxWidthClass?: string;
  surfaceClassName?: string;
  zIndexClass?: string;
  children: ReactNode;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const SheetDragContext = createContext<((e: PointerEvent<HTMLElement>) => void) | null>(
  null
);

/**
 * Allows sheet headers on mobile bottom sheets to initiate swipe-to-dismiss cleanly
 * without interfering with inner scrollable lists or interactive controls.
 */
export function useSheetHeaderDrag() {
  return useContext(SheetDragContext);
}

/**
 * Chameleon overlay primitive:
 * - Mobile (< 768px): Thumb-zone Bottom Sheet with swipe-to-dismiss handle & safe-area support.
 * - Tablet/Desktop (>= 768px): Slide-over right Drawer or centered Editorial Modal.
 */
export function AdaptiveSheet({
  isOpen,
  onClose,
  ariaLabelledBy,
  ariaLabel,
  desktopMode = "drawer",
  maxWidthClass = "max-w-md",
  surfaceClassName = "bg-[var(--surface-page)] text-[var(--text-primary)]",
  zIndexClass = "z-50",
  children,
}: AdaptiveSheetProps) {
  const isTabletOrDesktop = useMediaQuery("(min-width: 768px)", true);
  const { prefersReducedMotion } = usePointerCapabilities();
  const containerRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();

  useDialogAccessibility(isOpen, onClose, containerRef);

  if (typeof document === "undefined") return null;

  const isBottomSheet = !isTabletOrDesktop;

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 420) {
      onClose();
    }
  };

  const panelAnimation = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : isBottomSheet
      ? {
          initial: { y: "100%" },
          animate: { y: 0 },
          exit: { y: "100%" },
        }
      : desktopMode === "drawer"
        ? {
            initial: { x: "100%" },
            animate: { x: 0 },
            exit: { x: "100%" },
          }
        : {
            initial: { opacity: 0, scale: 0.97, y: 12 },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: { opacity: 0, scale: 0.97, y: 8 },
          };

  const wrapperLayoutClass = isBottomSheet
    ? "items-end justify-center"
    : desktopMode === "drawer"
      ? "items-stretch justify-end"
      : "items-center justify-center p-4 lg:p-8";

  const panelLayoutClass = isBottomSheet
    ? "w-full max-h-[90dvh] rounded-t-2xl border-t border-[var(--border-subtle)] shadow-[0_-18px_50px_rgba(0,0,0,0.28)]"
    : desktopMode === "drawer"
      ? `h-dvh w-full ${maxWidthClass} shadow-[-20px_0_60px_rgba(0,0,0,0.28)]`
      : `w-full ${maxWidthClass} max-h-[90dvh] rounded-3xl border border-[var(--border-on-dark)] shadow-[0_32px_90px_rgba(0,0,0,0.55)]`;

  const startBottomSheetDrag =
    isBottomSheet && !prefersReducedMotion
      ? (e: PointerEvent<HTMLElement>) => dragControls.start(e)
      : null;

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={ariaLabelledBy}
          aria-label={ariaLabel}
          className={`fixed inset-0 ${zIndexClass} flex ${wrapperLayoutClass}`}
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-[var(--surface-scrim)] backdrop-blur-[2px]"
          />

          {/* Adaptive Panel */}
          <motion.div
            ref={containerRef}
            initial={panelAnimation.initial}
            animate={panelAnimation.animate}
            exit={panelAnimation.exit}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.3,
              ease: EASE_OUT_EXPO,
            }}
            drag={isBottomSheet && !prefersReducedMotion ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={isBottomSheet ? handleDragEnd : undefined}
            className={`relative z-10 flex flex-col overflow-hidden ${panelLayoutClass} ${surfaceClassName}`}
          >
            {isBottomSheet ? (
              <div
                aria-hidden="true"
                onPointerDown={(e) => {
                  startBottomSheetDrag?.(e);
                }}
                className="flex shrink-0 touch-none cursor-grab justify-center pt-2.5 pb-1.5 active:cursor-grabbing"
              >
                <span className="h-1.5 w-11 rounded-full bg-current/25" />
              </div>
            ) : null}

            <SheetDragContext.Provider value={startBottomSheetDrag}>
              {children}
            </SheetDragContext.Provider>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
