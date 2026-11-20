"use client";

import { Minus, Plus } from "lucide-react";

interface QuantityStepperProps {
  quantity: number;
  maxStock: number;
  itemName?: string;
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
  onDecrement,
  onIncrement,
}: QuantityStepperProps) {
  const atMax = quantity >= maxStock;

  return (
    <div className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)]/75">
      <button
        type="button"
        onClick={onDecrement}
        aria-label={
          itemName ? `Disminuir cantidad de ${itemName}` : "Disminuir cantidad"
        }
        className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-l-full text-[var(--text-primary)] transition-colors hover:bg-black/5"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <span
        aria-live="polite"
        className="min-w-6 px-1 text-center text-xs font-semibold text-[var(--text-primary)] tabular-nums"
      >
        {quantity}
      </span>

      <button
        type="button"
        disabled={atMax}
        onClick={onIncrement}
        aria-label={
          atMax
            ? `Stock máximo alcanzado (${maxStock})`
            : itemName
              ? `Aumentar cantidad de ${itemName}`
              : "Aumentar cantidad"
        }
        className={`inline-flex h-12 w-12 touch-manipulation items-center justify-center rounded-r-full transition-colors ${
          atMax
            ? "cursor-not-allowed text-[var(--text-secondary)]"
            : "cursor-pointer text-[var(--text-primary)] hover:bg-black/5"
        }`}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
