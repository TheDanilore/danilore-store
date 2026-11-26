import { MapPin, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { MOCK_CATEGORIES } from "@/data/catalog";

export function SiteFooter() {
  const whatsappUrl = `https://wa.me/51936081881?text=${encodeURIComponent(
    "Hola Danilore Store, deseo hacer una consulta o pedido."
  )}`;

  return (
    <footer
      data-surface="obsidian"
      className="safe-bottom-pad w-full border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian)] pt-12 pb-24 text-[var(--text-secondary-on-dark)] md:pb-12"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:px-8 lg:flex-row lg:justify-between">
        {/* Col 1: Brand Emblem & Peruvian Store Assurance */}
        <div className="flex max-w-sm flex-col gap-3">
          <Link href="/" className="inline-flex min-h-12 items-center gap-3">
            <BrandLogo size={38} />
            <div>
              <span className="block font-display text-xl font-bold text-[var(--text-on-dark)]">
                Danilore Store
              </span>
              <span className="block text-xs text-[var(--text-muted-on-dark)]">
                Joyería · Regalos · Juegos · Tech
              </span>
            </div>
          </Link>

          <p className="text-sm leading-relaxed text-[var(--text-secondary-on-dark)]">
            Accesorios en acero 316L, sets para pareja, peluches, juegos de
            mesa y tecnología en stock real con{" "}
            <strong className="font-semibold text-[var(--text-on-dark)]">
              envíos Shalom a todo el Perú
            </strong>
            .
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--text-accent-on-dark)] underline underline-offset-4 hover:text-[var(--text-on-dark)]"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>WhatsApp: +51 936 081 881</span>
            </a>
            <span className="inline-flex items-center gap-1 text-[var(--text-muted-on-dark)]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Despacho nacional · Perú</span>
            </span>
          </div>
        </div>

        {/* Col 2–4: Structured Directory Grid */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-10">
          <nav aria-label="Categorías de la tienda" className="flex flex-col gap-2">
            <h3 className="font-display text-base font-semibold text-[var(--text-on-dark)]">
              Categorías
            </h3>
            <ul className="space-y-1 text-sm">
              {MOCK_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/catalogo?categoria=${encodeURIComponent(category.slug)}`}
                    className="inline-flex min-h-10 items-center text-[var(--text-muted-on-dark)] transition-colors hover:text-[var(--text-on-dark)]"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Tienda y soporte" className="flex flex-col gap-2">
            <h3 className="font-display text-base font-semibold text-[var(--text-on-dark)]">
              Tienda
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/catalogo"
                  className="inline-flex min-h-10 items-center text-[var(--text-muted-on-dark)] transition-colors hover:text-[var(--text-on-dark)]"
                >
                  Catálogo completo
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogo?oferta=1"
                  className="inline-flex min-h-10 items-center text-[var(--text-muted-on-dark)] transition-colors hover:text-[var(--text-on-dark)]"
                >
                  Ofertas (−%)
                </Link>
              </li>
              <li>
                <Link
                  href="/#combos"
                  className="inline-flex min-h-10 items-center text-[var(--text-muted-on-dark)] transition-colors hover:text-[var(--text-on-dark)]"
                >
                  Combos (−10%)
                </Link>
              </li>
              <li>
                <Link
                  href="/cambios-y-devoluciones"
                  className="inline-flex min-h-10 items-center text-[var(--text-muted-on-dark)] transition-colors hover:text-[var(--text-on-dark)]"
                >
                  Cambios y devoluciones
                </Link>
              </li>
              <li>
                <Link
                  href="/preguntas-frecuentes"
                  className="inline-flex min-h-10 items-center text-[var(--text-muted-on-dark)] transition-colors hover:text-[var(--text-on-dark)]"
                >
                  Preguntas frecuentes
                </Link>
              </li>
            </ul>
          </nav>

          <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
            <h3 className="font-display text-base font-semibold text-[var(--text-on-dark)]">
              Atención y Envíos
            </h3>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 self-start rounded-full border border-[var(--border-on-dark)] bg-white/10 px-4 text-xs font-semibold text-[var(--text-on-dark)] transition-colors hover:bg-white/20"
            >
              <MessageCircle
                className="h-4 w-4 shrink-0 text-[var(--text-accent-on-dark)]"
                aria-hidden="true"
              />
              <span>Escríbenos por WhatsApp</span>
            </a>

            <ul className="space-y-1.5 text-xs text-[var(--text-muted-on-dark)]">
              <li className="flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 shrink-0 text-[var(--text-accent-on-dark)]" aria-hidden="true" />
                <span>Shalom desde S/ 8.00 (2–4 días hábiles)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--text-accent-on-dark)]" aria-hidden="true" />
                <span>Yape · Plin · BCP · Interbank · Tarjeta</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-[var(--border-on-dark)] px-4 pt-6 sm:px-8">
        <p className="text-center text-xs text-[var(--text-muted-on-dark)]">
          © {new Date().getFullYear()} Danilore Store · Envíos a todo el Perú · S/&nbsp;PEN.
        </p>
      </div>
    </footer>
  );
}
