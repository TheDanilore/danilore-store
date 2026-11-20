import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center px-4 pt-24 pb-20 sm:px-8 md:pt-28">
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          No encontramos esa página.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          Error 404 · Ruta no encontrada. Vuelve a la tienda principal o explora
          las piezas curadas disponibles.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex min-h-12 items-center rounded-full bg-[var(--color-cta-dark)] px-6 text-xs font-semibold text-[var(--color-cta-dark-ink)] transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)] lg:min-h-11"
        >
          Volver a Danilore Store
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
