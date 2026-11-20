import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description:
    "Respuestas sobre envíos por pedido a todo el Perú, medios de pago en Soles, descuentos de conjunto y reservas en Danilore Store.",
};

const FAQS = [
  {
    q: "¿Cómo funcionan los envíos y cuánto tardan?",
    a: "Todos los productos se atienden por pedido 100 % con envío a nivel nacional vía Olva Courier, Shalom o agencia de tu preferencia en embalaje rígido, con entrega estimada de 2 a 4 días hábiles según destino. Al escribirnos por WhatsApp cotizamos la tarifa exacta y evaluamos envío gratis según tu pedido.",
  },
  {
    q: "¿Cómo funciona el 10% de descuento por conjunto?",
    a: "Cuando reúnes todas las piezas de un Look (por ejemplo, Look Monolito, Stand Perchero o Mesa Basalto), la bolsa aplica automáticamente el 10% de descuento sobre ese conjunto sin necesidad de cupones.",
  },
  {
    q: "¿Qué medios de pago aceptan?",
    a: "Al coordinar por WhatsApp (+51 936 081 881) aceptamos Yape, Plin, transferencia bancaria (BCP, Interbank, BBVA) y enlaces de pago con tarjeta en Soles peruanos (S/).",
  },
  {
    q: "¿Cómo sé si mi talla o variante sigue disponible?",
    a: "Cada ficha muestra el stock real disponible por variante y SKU. Cuando quedan 3 unidades o menos verás el aviso de últimas unidades directamente en la tarjeta y en la ficha.",
  },
];

export default function FaqPage() {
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
              Preguntas frecuentes.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary-on-dark)] sm:text-base">
              Todo lo que necesitas saber sobre envíos, descuentos automáticos de
              conjunto, medios de pago y cambios en Danilore Store.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-8 sm:py-16">
          <dl className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {FAQS.map((item) => (
              <div key={item.q} className="py-7">
                <dt className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  {item.q}
                </dt>
                <dd className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/catalogo"
              className="inline-flex min-h-12 items-center rounded-full bg-[var(--color-cta-dark)] px-6 text-xs font-semibold text-[var(--color-cta-dark-ink)] transition-colors hover:bg-[var(--color-cta-primary)] hover:text-[var(--color-cta-primary-ink)] lg:min-h-11"
            >
              Explorar catálogo
            </Link>
            <Link
              href="/cambios-y-devoluciones"
              className="inline-flex min-h-12 items-center rounded-full border border-[var(--border-strong)] px-6 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-current/5 lg:min-h-11"
            >
              Ver cambios y devoluciones
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
