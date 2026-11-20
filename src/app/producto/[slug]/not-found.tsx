import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

const RECOVERY_CATEGORIES = [
  { slug: "moda", label: "Moda" },
  { slug: "calzado", label: "Calzado" },
  { slug: "accesorios", label: "Accesorios" },
  { slug: "objetos", label: "Objetos" },
];

export default function ProductNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center px-4 pt-24 pb-20 sm:px-8 md:pt-28">
        <p className="text-xs font-semibold tracking-wider text-[var(--text-accent-accessible)] uppercase">
          Pieza no disponible · 404
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Esta pieza ya no está en repisa.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          Es posible que el enlace esté incompleto o que la edición limitada se
          haya retirado del escaparate. Explora una categoría activa o vuelve al
          catálogo principal.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {RECOVERY_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/?categoria=${cat.slug}#catalogo`}
              className="inline-flex min-h-12 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)] lg:min-h-11"
            >
              {cat.label}
            </Link>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/#catalogo"
            className="inline-flex min-h-12 items-center rounded-full bg-[var(--color-cta-dark)] px-6 text-xs font-semibold text-[var(--color-cta-dark-ink)] transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)] lg:min-h-11"
          >
            Explorar catálogo
          </Link>
          <Link
            href="/lookbook"
            className="inline-flex min-h-12 items-center rounded-full border border-[var(--border-strong)] px-6 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-black/5 lg:min-h-11"
          >
            Ver Lookbook (−10%)
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
