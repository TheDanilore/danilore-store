import type { Metadata } from "next";
import { SupportPageLayout } from "@/components/SupportPageLayout";

export const metadata: Metadata = {
  title: "Cambios y devoluciones",
  description:
    "Condiciones transparentes para cambios de talla, envíos a todo el Perú y garantía de piezas en Danilore Store.",
};

const SUMMARY_ITEMS = [
  { label: "Plazo de cambio", value: "7 días calendario" },
  { label: "Cobertura", value: "Todo el Perú" },
  { label: "Fallas de origen", value: "Reposición o reembolso 100%" },
];

export default function ReturnsPolicyPage() {
  return (
    <SupportPageLayout
      breadcrumbLabel="Cambios y devoluciones"
      title="Cambios en 7 días sin fricción."
      subtitle="Si la talla no ajusta como esperabas o prefieres otra variante en stock, coordinamos el cambio mediante envío directo a todo el Perú."
      summaryHeading="Condiciones en resumen"
      summaryItems={SUMMARY_ITEMS}
      whatsappMessage="Hola Danilore Store, deseo consultar sobre un cambio de talla o devolución."
      secondaryHref="/preguntas-frecuentes"
      secondaryLabel="Ver preguntas frecuentes"
    >
      <div className="space-y-8">
        <div className="space-y-3 border-b border-[var(--border-subtle)] pb-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            1. Plazos y condiciones
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Tienes hasta{" "}
            <strong className="text-[var(--text-primary)]">
              7 días calendario
            </strong>{" "}
            desde la recepción de tu encomienda en agencia o dirección de
            destino. La prenda, calzado u objeto debe conservar su empaque
            rígido, etiquetas originales y no presentar señales de uso o lavado.
          </p>
        </div>

        <div className="space-y-3 border-b border-[var(--border-subtle)] pb-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            2. Cómo solicitar un cambio de talla
          </h2>
          <ol className="list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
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
              agencia hacia tu ciudad.
            </li>
          </ol>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            3. Fallas de origen
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Cada pieza se revisa antes de embalar. Si un objeto llega con algún
            defecto de fábrica o daño en tránsito, asumimos el 100% del costo de
            reposición o reembolso íntegro en Soles (S/).
          </p>
        </div>
      </div>
    </SupportPageLayout>
  );
}
