"use client";

import { Minus, Plus } from "lucide-react";

interface QuantityStepperProps {
  quantity: number;
  maxStock: number;
  itemName?: string;
  tone?: "light" | "dark";
  onDecrement: () => void;
  onIncrement: () => void;
}

/**
 * Thumb-friendly quantity stepper with strict 48px touch targets and stock cap.
 */
export function QuantityStepper({
  quantity,
  maxStock,
  itemName,
  tone = "light",
  onDecrement,
  onIncrement,
}: QuantityStepperProps) {
  const atMax = quantity >= maxStock;

  const wrapperClass =
    tone === "dark"
      ? "border-white/20 bg-white/8 text-[var(--text-on-dark)]"
      : "border-[var(--border-subtle)] bg-[var(--surface-card)]/75 text-[var(--text-primary)]";

  const hoverClass = tone === "dark" ? "hover:bg-white/12" : "hover:bg-current/8";
  const disabledClass =
    tone === "dark"
      ? "text-[var(--text-muted-on-dark)]"
      : "text-[var(--text-secondary)]";

  return (
    <div
      role="group"
      aria-label={
        itemName ? `Cantidad de ${itemName}` : "Control de cantidad"
      }
      className={`inline-flex items-center rounded-full border ${wrapperClass}`}
    >
      <button
        type="button"
        onClick={onDecrement}
        aria-label={
          quantity <= 1
            ? itemName
              ? `Quitar ${itemName} de la bolsa`
              : "Quitar de la bolsa"
            : itemName
              ? `Disminuir cantidad de ${itemName}`
              : "Disminuir cantidad"
        }
        className={`inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-l-full transition-colors ${hoverClass}`}
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <span className="min-w-6 px-1 text-center text-xs font-semibold tabular-nums">
        {quantity}
      </span>

      <button
        type="button"
        aria-disabled={atMax}
        onClick={() => {
          if (!atMax) onIncrement();
        }}
        aria-label={
          atMax
            ? `Stock máximo alcanzado (${maxStock})`
            : itemName
              ? `Aumentar cantidad de ${itemName}`
              : "Aumentar cantidad"
        }
        className={`inline-flex h-12 w-12 touch-manipulation items-center justify-center rounded-r-full transition-colors ${
          atMax ? `cursor-not-allowed ${disabledClass}` : `cursor-pointer ${hoverClass}`
        }`}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
