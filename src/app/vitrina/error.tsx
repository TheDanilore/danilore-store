"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

interface VitrinaErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function VitrinaError({ error, reset }: VitrinaErrorProps) {
  useEffect(() => {
    console.error("Error cargando /vitrina:", error);
  }, [error]);

  return (
    <div
      data-surface="obsidian"
      className="flex min-h-dvh items-center justify-center bg-[var(--surface-obsidian)] px-4 py-24 text-[var(--text-on-dark)] sm:px-6"
    >
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border-on-dark)] bg-[var(--surface-obsidian-elevated)] p-7 text-center sm:p-10">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-on-dark)] sm:text-3xl">
          No pudimos iluminar la vitrina en este momento
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted-on-dark)]">
          Ocurrió un inconveniente temporal al cargar las piezas de exhibición.
          Puedes reintentar ahora o explorar el catálogo completo.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-6 text-xs font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)] lg:min-h-11"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reintentar vitrina</span>
          </button>

          <Link
            href="/catalogo"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--border-on-dark)] px-5 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:border-[var(--color-cta-primary)] lg:min-h-11"
          >
            Ir al catálogo
          </Link>
        </div>
      </div>
    </div>
  );
}
