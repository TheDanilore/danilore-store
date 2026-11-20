import type { ProductWithDetails } from "@/types/database";

export interface SizeGuideRow {
  label: string;
  measure: string;
}

export interface ProductSizeGuide {
  title: string;
  summary: string;
  rows: SizeGuideRow[];
  note: string;
}

const UPPER_GARMENTS_GUIDE: ProductSizeGuide = {
  title: "Guía de tallas y medidas",
  summary:
    "Corte boxy / relajado de estudio. Elige tu talla habitual para caída amplia o una menos para fit clásico.",
  rows: [
    { label: "Talla S", measure: "Pecho 106–110 cm · Hombro 50 cm · Largo 66 cm" },
    { label: "Talla M", measure: "Pecho 112–116 cm · Hombro 52 cm · Largo 69 cm" },
    { label: "Talla L", measure: "Pecho 118–122 cm · Hombro 54 cm · Largo 72 cm" },
    { label: "Talla XL", measure: "Pecho 124–128 cm · Hombro 56 cm · Largo 74 cm" },
  ],
  note: "Cambios de talla sin costo en Lima dentro de los 7 días calendario.",
};

const LOWER_GARMENTS_GUIDE: ProductSizeGuide = {
  title: "Guía de tallas y medidas",
  summary:
    "Tiro medio-alto con pierna recta amplia. Mide el contorno de tu cintura o compáralo con tu talla de pantalón.",
  rows: [
    { label: "Talla S (28–30)", measure: "Cintura 76–80 cm · Cadera 102 cm · Largo 102 cm" },
    { label: "Talla M (31–32)", measure: "Cintura 82–86 cm · Cadera 107 cm · Largo 104 cm" },
    { label: "Talla L (33–34)", measure: "Cintura 88–92 cm · Cadera 112 cm · Largo 106 cm" },
    { label: "Talla XL (36)", measure: "Cintura 94–98 cm · Cadera 117 cm · Largo 108 cm" },
  ],
  note: "Cambios de talla sin costo en Lima dentro de los 7 días calendario.",
};

const FOOTWEAR_GUIDE: ProductSizeGuide = {
  title: "Guía de tallas (Calzado EU)",
  summary:
    "Horma europea estándar. Mide tu pie descalzo del talón a la punta del dedo mayor y suma 0.5 cm.",
  rows: [
    { label: "EU 40", measure: "Plantilla interior 25.5 cm" },
    { label: "EU 41", measure: "Plantilla interior 26.3 cm" },
    { label: "EU 42", measure: "Plantilla interior 27.0 cm" },
    { label: "EU 43", measure: "Plantilla interior 27.8 cm" },
  ],
  note: "Si estás entre dos tallas, elige la superior. Cambios en 7 días calendario.",
};

const SPECIFIC_GUIDES: Record<string, ProductSizeGuide> = {
  "prod-pulsera-eslabon": {
    title: "Guía de medida de muñeca",
    summary:
      "Cadena rígida de eslabones cubanos (7 mm de ancho) con broche mosquetón sin elástico. Mide tu muñeca ajustada y suma 1.5 cm de holgura.",
    rows: [
      { label: "19 cm · 7 mm", measure: "Ideal para muñecas de 15.5 a 17.5 cm de perímetro" },
      { label: "21 cm · 7 mm", measure: "Ideal para muñecas de 17.6 a 19.5 cm de perímetro" },
    ],
    note: "Acero quirúrgico 316L resistente al agua. Cambios dentro de los 7 días calendario.",
  },
  "prod-pulseras-furia-duo": {
    title: "Guía de medida (Set elástico)",
    summary:
      "El set incluye 2 pulseras armadas con hilo elástico doble de alta tenacidad y cuentas de 8 mm, adaptables sin necesidad de talla fija.",
    rows: [
      { label: "Perímetro adaptable", measure: "Muñecas de 15.0 a 20.5 cm (ajuste cómodo)" },
      { label: "Cuentas / Dijes", measure: "Esferas de 8 mm · Dijes esmaltados 14 mm" },
      { label: "Estuche regalo (opc.)", measure: "Caja rígida negro mate de 9.5 × 9.5 × 3.5 cm" },
    ],
    note: "Recarga las cuentas luminosas 20 s bajo luz natural o linterna. Cambios en 7 días.",
  },
  "prod-bolso-lino": {
    title: "Dimensiones y capacidad",
    summary:
      "Formato tote diario estructurado con base rígida y compartimento interno acolchado.",
    rows: [
      { label: "Cuerpo exterior", measure: "38 cm ancho × 32 cm alto × 13 cm profundidad" },
      { label: "Capacidad tecnológica", measure: "Laptop de hasta 14\" + cuaderno A4 / cargador" },
      { label: "Caída de asas", measure: "26 cm libre para llevar cómodamente al hombro" },
    ],
    note: "Incluye bolsa guardapolvo de algodón. Cambios en Lima dentro de 7 días.",
  },
  "prod-gafas-onix": {
    title: "Medidas de montura (Óptica)",
    summary:
      "Talla única de puente anatómico y frente escultórico en acetato vegetal fresado de 8 mm.",
    rows: [
      { label: "Calibre / Puente", measure: "Lente 50 mm ancho · Puente nasal 21 mm" },
      { label: "Varillas / Frente", measure: "Largo varilla 145 mm · Ancho frontal 142 mm" },
    ],
    note: "Ajuste medio a amplio compatible con rostro ovalado o cuadrado. Cambios en 7 días.",
  },
  "prod-lampara-basalto": {
    title: "Dimensiones y especificaciones",
    summary:
      "Luminaria inalámbrica portátil con regulador táctil de 3 niveles de brillo en base superior.",
    rows: [
      { label: "Dimensiones", measure: "Altura 28 cm · Pantalla Ø 12 cm · Base Ø 9 cm" },
      { label: "Luz y autonomía", measure: "LED cálido 2700K · Hasta 24 h (USB-C incluido)" },
      { label: "Peso", measure: "780 g en aluminio anodizado balanceado" },
    ],
    note: "Garantía local de estudio por 6 meses y cambios en 7 días calendario.",
  },
  "prod-vaso-ceramica": {
    title: "Dimensiones y capacidad",
    summary:
      "Set artesanal de 2 piezas torneado a mano en gres de alta temperatura; medidas aproximadas.",
    rows: [
      { label: "Garrafa / Jarra", measure: "22 cm alto × Ø 9 cm · Capacidad 750 ml" },
      { label: "Vaso", measure: "9.5 cm alto × Ø 8 cm · Capacidad 280 ml" },
    ],
    note: "Interior vitrificado apto para consumo diario. Cambios por daño en tránsito inmediatos.",
  },
};

export function getProductSizeGuide(
  product: Pick<ProductWithDetails, "id" | "slug" | "variants" | "category">
): ProductSizeGuide {
  const exact = SPECIFIC_GUIDES[product.id];
  if (exact) return exact;

  if (product.category.slug === "calzado") {
    return FOOTWEAR_GUIDE;
  }

  if (
    product.id.includes("pantalon") ||
    product.id.includes("denim") ||
    product.slug.includes("pantalon") ||
    product.slug.includes("denim")
  ) {
    return LOWER_GARMENTS_GUIDE;
  }

  // Filter rows to match actual available upper sizes (e.g. if no XL, keep S/M/L cleanly)
  const labels = new Set(product.variants.map((v) => v.label.toUpperCase()));
  const filteredRows = UPPER_GARMENTS_GUIDE.rows.filter((r) => {
    const sizeCode = r.label.replace("Talla ", "").trim().toUpperCase();
    return labels.size === 0 || labels.has(sizeCode);
  });

  return {
    ...UPPER_GARMENTS_GUIDE,
    rows: filteredRows.length > 0 ? filteredRows : UPPER_GARMENTS_GUIDE.rows,
  };
}
