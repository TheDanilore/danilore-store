"use client";

import { useEffect, useId, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const dialogStack: string[] = [];
let lockedPrevOverflow: string | null = null;

/**
 * Manages modal focus trap, body scroll lock, and top-most Escape dismissal
 * safely across stacked dialogs (e.g., Spotlight Modal -> Lightbox -> CartDrawer).
 */
export function useDialogAccessibility(
  isOpen: boolean,
  onClose: () => void,
  containerRef: RefObject<HTMLElement | null>
) {
  const dialogId = useId();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    if (dialogStack.length === 0) {
      lockedPrevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    dialogStack.push(dialogId);

    const focusFirst = window.setTimeout(() => {
      const container = containerRef.current;
      if (!container) return;
      const focusables =
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      focusables[0]?.focus({ preventScroll: true });
    }, 15);

    const handleKeyDown = (e: KeyboardEvent) => {
      const isTopMost = dialogStack[dialogStack.length - 1] === dialogId;
      if (!isTopMost) return;

      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        onCloseRef.current();
        return;
      }

      if (e.key !== "Tab") return;
      const container = containerRef.current;
      if (!container) return;

      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => {
      window.clearTimeout(focusFirst);
      window.removeEventListener("keydown", handleKeyDown, { capture: true });

      const idx = dialogStack.lastIndexOf(dialogId);
      if (idx >= 0) dialogStack.splice(idx, 1);

      if (dialogStack.length === 0) {
        document.body.style.overflow = lockedPrevOverflow ?? "";
        lockedPrevOverflow = null;
      }

      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [isOpen, containerRef, dialogId]);
}
