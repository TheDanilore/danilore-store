"use client";

import { useEffect, useRef } from "react";

export interface HotkeyBinding {
  key: string;
  handler: (event: KeyboardEvent) => void;
  enabled?: boolean;
  preventDefault?: boolean;
  allowInInput?: boolean;
}

function isEditableElement(target: EventTarget | null): boolean {
  const el =
    target instanceof HTMLElement
      ? target
      : typeof document !== "undefined" &&
          document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  if (!el) return false;
  if (el.isContentEditable) return true;
  if (el.closest('[data-hotkey-ignore="true"]')) return true;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/**
 * Global keyboard shortcut listener that automatically silences itself
 * when the user is typing inside form controls or customization fields.
 */
export function useHotkeys(bindings: HotkeyBinding[]) {
  const bindingsRef = useRef(bindings);

  useEffect(() => {
    bindingsRef.current = bindings;
  }, [bindings]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const pressedKey = event.key.toLowerCase();

      for (const binding of bindingsRef.current) {
        if (binding.enabled === false) continue;
        if (binding.key.toLowerCase() !== pressedKey) continue;

        if (!binding.allowInInput && isEditableElement(event.target)) {
          return;
        }

        if (binding.preventDefault !== false) {
          event.preventDefault();
        }
        binding.handler(event);
        return;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
