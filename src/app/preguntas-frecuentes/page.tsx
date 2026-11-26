import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { SupportPageLayout } from "@/components/SupportPageLayout";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description:
    "Respuestas sobre envíos a todo el Perú, medios de pago en Soles, descuentos de conjunto y reservas en Danilore Store.",
};

const FAQS = [
  {
    q: "¿Cómo funcionan los envíos por Shalom y cuánto cuestan?",
    a: "Enviamos a todo el Perú vía Shalom con entrega estimada de 2 a 4 días hábiles. Tu bolsa evalúa automáticamente el peso y medidas del pedido: si entra en Paquete XXS (15 × 10 × 10 cm, máx. 250 g), el envío es S/ 8.00. Si supera ese límite, escala automáticamente a XS (S/ 10), S (S/ 12), M (S/ 15) o L (S/ 18) en modalidad agencia a agencia; entregas a domicilio se coordinan por WhatsApp.",
  },
  {
    q: "¿Cómo funciona el 10% de descuento por combo?",
    a: "Cuando reúnes los 3 productos de un combo (Combo Acero Urbano, Combo Pareja Luminosa o Combo Regalo & Noche), la bolsa aplica automáticamente el 10% de descuento sobre una unidad de cada producto incluido, sin necesidad de cupones.",
  },
  {
    q: "¿Qué medios de pago aceptan?",
    a: "Al coordinar por WhatsApp (+51 936 081 881) aceptamos Yape, Plin, transferencia bancaria (BCP, Interbank) y enlaces de pago con tarjeta en Soles peruanos (S/).",
  },
  {
    q: "¿Cómo sé si mi medida o variante sigue disponible?",
    a: "Cada ficha muestra el stock real disponible por variante y SKU. Cuando quedan 3 unidades o menos verás el aviso de últimas unidades directamente en la tarjeta y en la ficha.",
  },
  {
    q: "¿Puedo cambiar de variante o medida si no era lo que esperaba?",
    a: "Sí. Tienes 7 días calendario desde que recibes tu encomienda para gestionar un cambio por otra medida o variante en stock enviando el producto en su empaque original.",
  },
];

const SUMMARY_ITEMS = [
  { label: "Envío Shalom", value: "Desde S/ 8.00 (XXS)" },
  { label: "Despacho", value: "2–4 días hábiles" },
  { label: "Descuento Combo", value: "10% automático" },
  { label: "Pagos", value: "Yape · Plin · Tarjeta" },
  { label: "Cambios", value: "Hasta 7 días" },
];

export default function FaqPage() {
  return (
    <SupportPageLayout
      breadcrumbLabel="Preguntas frecuentes"
      title="Preguntas frecuentes."
      subtitle="Todo lo que necesitas saber sobre envíos Shalom, descuentos automáticos de combo, medios de pago y cambios en Danilore Store."
      summaryHeading="Datos clave de compra"
      summaryItems={SUMMARY_ITEMS}
      whatsappMessage="Hola Danilore Store, tengo una consulta antes de confirmar mi pedido."
      secondaryHref="/cambios-y-devoluciones"
      secondaryLabel="Ver cambios y devoluciones"
    >
      <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
        {FAQS.map((item, idx) => (
          <details key={item.q} open={idx === 0} className="group py-2">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-lg font-bold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--text-accent-accessible)] sm:text-xl [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </SupportPageLayout>
  );
}
