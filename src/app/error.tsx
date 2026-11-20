"use client";

import Link from "next/link";
import { useEffect } from "react";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function StorefrontError({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error("Danilore Store route error:", error);
  }, [error]);

  return (
    <main
      role="alert"
      className="flex min-h-screen flex-col items-start justify-center bg-[var(--surface-obsidian)] px-4 py-20 text-[var(--text-on-dark)] sm:px-8"
    >
      <div className="mx-auto w-full max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-[var(--text-accent-on-dark)] uppercase">
          Error temporal
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          No pudimos cargar el escaparate.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-muted-on-dark)]">
          Ocurrió un inconveniente al consultar el catálogo. Puedes reintentar
          ahora mismo o volver al inicio.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="min-h-12 cursor-pointer rounded-full bg-[var(--color-cta-primary)] px-6 text-xs font-semibold text-[var(--color-cta-primary-ink)] lg:min-h-11"
          >
            Reintentar
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center rounded-full border border-white/20 px-6 text-xs font-semibold text-[var(--text-on-dark)] lg:min-h-11"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
