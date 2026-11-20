"use client";

import { ChevronDown, Ruler } from "lucide-react";
import { getProductSizeGuide } from "@/lib/size-guides";
import type { ProductWithDetails } from "@/types/database";

interface SizeGuideBoxProps {
  product: ProductWithDetails;
  tone?: "dark" | "light";
}

/**
 * Product-aware measurement & fit disclosure.
 * Automatically renders wrist perimeter for bracelets, dimensions for bags/objects,
 * frame millimeters for eyewear, EU insole cm for footwear, and chest/waist for garments.
 */
export function SizeGuideBox({ product, tone = "dark" }: SizeGuideBoxProps) {
  const guide = getProductSizeGuide(product);

  const wrapperClass =
    tone === "dark"
      ? "border-white/12 bg-white/[0.03] text-[var(--text-secondary-on-dark)]"
      : "border-[var(--border-subtle)] bg-[var(--surface-card)]/60 text-[var(--text-secondary)]";

  const titleClass =
    tone === "dark" ? "text-[var(--text-on-dark)]" : "text-[var(--text-primary)]";

  const borderRowClass =
    tone === "dark" ? "border-white/8" : "border-[var(--border-subtle)]";

  return (
    <details className={`group mt-3 rounded-xl border px-3.5 py-1.5 text-xs ${wrapperClass}`}>
      <summary
        className={`flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-semibold ${titleClass} [&::-webkit-details-marker]:hidden`}
      >
        <span className="inline-flex items-center gap-2">
          <Ruler
            className="h-3.5 w-3.5 text-[var(--color-cta-primary)]"
            aria-hidden="true"
          />
          <span>{guide.title}</span>
        </span>
        <ChevronDown
          className="h-3.5 w-3.5 transition-transform duration-200 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="mt-2.5 space-y-2.5 pt-2">
        <p className="leading-relaxed">{guide.summary}</p>

        <dl className={`divide-y ${borderRowClass} rounded-lg border ${borderRowClass} px-2.5`}>
          {guide.rows.map((row) => (
            <div
              key={row.label}
              className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5 tabular-nums"
            >
              <dt className={`font-semibold ${titleClass}`}>{row.label}</dt>
              <dd className="text-right">{row.measure}</dd>
            </div>
          ))}
        </dl>

        <p className="text-xs opacity-85">{guide.note}</p>
      </div>
    </details>
  );
}
