import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Cambios y devoluciones",
  description:
    "Condiciones transparentes para cambios de talla, envíos en Lima y provincias y garantía de piezas en Danilore Store.",
};

export default function ReturnsPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar />

      <main className="flex-1">
        <section
          data-surface="obsidian"
          className="bg-[var(--surface-obsidian)] pt-24 pb-14 text-[var(--text-on-dark)] sm:pb-16 md:pt-32"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-8">
            <h1 className="font-display text-4xl leading-[0.95] font-bold tracking-[-0.04em] sm:text-6xl">
              Cambios en 7 días sin fricción.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary-on-dark)] sm:text-base">
              Si la talla no ajusta como esperabas o prefieres otra variante en
              stock, coordinamos el cambio mediante envío directo a todo el Perú.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-8 sm:py-16">
          <div className="max-w-2xl space-y-3 border-b border-[var(--border-subtle)] pb-8">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              1. Plazos y condiciones
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Tienes hasta <strong className="text-[var(--text-primary)]">7 días calendario</strong> desde la recepción
              de tu encomienda en agencia o dirección de destino. La prenda,
              calzado u objeto debe conservar su empaque rígido, etiquetas
              originales y no presentar señales de uso o lavado.
            </p>
          </div>

          <div className="max-w-2xl space-y-3 border-b border-[var(--border-subtle)] pb-8">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              2. Cómo solicitar un cambio de talla
            </h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
              <li>
                Escríbenos por WhatsApp (
                <a
                  href="https://wa.me/51936081881"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[var(--text-primary)] underline underline-offset-2 hover:text-[var(--text-accent-accessible)]"
                >
                  +51 936 081 881
                </a>
                ) indicando el nombre de la pieza o su SKU y la nueva talla que
                necesitas.
              </li>
              <li>
                Verificamos disponibilidad en almacén y reservamos tu talla al
                instante.
              </li>
              <li>
                Programamos el intercambio cruzado mediante envío por courier o
                agencia (Olva / Shalom) hacia tu ciudad.
              </li>
            </ol>
          </div>

          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              3. Fallas de origen
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Cada pieza se revisa antes de embalar. Si un objeto llega con
              algún defecto de fábrica o daño en tránsito, asumimos el 100% del
              costo de reposición o reembolso íntegro en Soles (S/).
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/catalogo"
              className="inline-flex min-h-12 items-center rounded-full bg-[var(--color-cta-dark)] px-6 text-xs font-semibold text-[var(--color-cta-dark-ink)] transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)] lg:min-h-11"
            >
              Volver al catálogo
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
