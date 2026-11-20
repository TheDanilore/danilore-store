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
  note: "Cambios de talla dentro de los 7 días calendario desde la recepción.",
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
  note: "Cambios de talla dentro de los 7 días calendario desde la recepción.",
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
    note: "Incluye bolsa guardapolvo de algodón. Cambios dentro de los 7 días.",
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
  "prod-set-cruz-acero": {
    title: "Medidas del set (4 piezas)",
    summary:
      "Conjunto completo en acero inoxidable 316L plateado listo para usar o regalar.",
    rows: [
      { label: "Collar + Dije", measure: "Cadena cuerda 55 cm × 3 mm · Cruz 3.2 × 1.9 cm" },
      { label: "Pulsera", measure: "Largo 20 cm × 3 mm con broche mosquetón" },
      { label: "Anillo", measure: "Banda lisa 6 mm (talla estándar 8–9)" },
    ],
    note: "Resistente al agua y al uso diario. Cambios dentro de los 7 días calendario.",
  },
  "prod-pulseras-magneticas-corazon": {
    title: "Medidas y ajuste (Dúo)",
    summary:
      "Incluye 2 pulseras en cadena cubana de acero con extensión regulable e imán central.",
    rows: [
      { label: "Largo regulable", measure: "16.5 cm base + 4.5 cm de cadena extensora (hasta 21 cm)" },
      { label: "Dije magnético", measure: "2 mitades de acero que forman 1 corazón al unirse" },
    ],
    note: "Se entregan en par. Cambios dentro de los 7 días calendario.",
  },
  "prod-collar-mariposa-luminosa": {
    title: "Medidas y recarga de brillo",
    summary:
      "Cadena ligera a la clavícula con dije fotoluminiscente recargable con luz.",
    rows: [
      { label: "Largo de cadena", measure: "45 cm + 5 cm de extensión regulable" },
      { label: "Dije mariposa", measure: "1.6 × 1.3 cm con resina luminosa azul cian" },
    ],
    note: "Expón el dije 15–20 s bajo luz solar o linterna del celular para máximo brillo nocturno.",
  },
  "prod-anillos-arana-pareja": {
    title: "Medidas ajustables (Par)",
    summary:
      "Anillos abiertos en acero inoxidable que se adaptan suavemente sin necesidad de talla fija.",
    rows: [
      { label: "Rango ajustable", measure: "Compatible con tallas US 6 a US 10 (diámetro 16.5–19.8 mm)" },
      { label: "Ancho de bandas", measure: "Anillo calado 7 mm · Anillo delgado 2.5 mm" },
    ],
    note: "Ajusta suavemente una sola vez para conservar la forma del acero.",
  },
  "prod-cadena-cuerda-torcida": {
    title: "Guía de grosores y largos",
    summary:
      "Acero quirúrgico 316L impermeable que no oxida ni oscurece la piel.",
    rows: [
      { label: "2 mm / 3 mm (50 cm)", measure: "Caída sutil a la clavícula, ideal con o sin dije" },
      { label: "4 mm (55 cm)", measure: "Presencia media sobre cuello de polera o camisa" },
      { label: "5 mm (60 cm)", measure: "Caída protagonista por debajo de la clavícula" },
    ],
    note: "Broche mosquetón reforzado. Cambios dentro de los 7 días calendario.",
  },
  "prod-cadena-cubana-collar": {
    title: "Guía de grosores y largos",
    summary:
      "Eslabones cubanos biselados en acero inoxidable sólido disponibles en distintos anchos.",
    rows: [
      { label: "3 mm · 50 cm", measure: "Perfil ligero diario, ideal para layering" },
      { label: "5 mm · 50 cm", measure: "Balance clásico unisex (plateado o dorado)" },
      { label: "7 mm · 60 cm", measure: "Eslabón robusto urbano en acabado negro mate" },
    ],
    note: "Resistente al agua y sudor. Cambios dentro de los 7 días calendario.",
  },
  "prod-koala-respiracion-luz": {
    title: "Dimensiones y funciones",
    summary:
      "Peluche de descanso con mecanismo interno silencioso de respiración, luz LED cálida y audio.",
    rows: [
      { label: "Tamaño", measure: "30 cm de altura × 22 cm de ancho aprox." },
      { label: "Modos", measure: "Respiración rítmica + luz abdominal suave + música relajante" },
      { label: "Alimentación", measure: "Funciona con 3 pilas AAA (compartimiento seguro con velcro)" },
    ],
    note: "Funda exterior suave lavable a mano retirando el módulo interno.",
  },
  "prod-peluche-ternero-highland": {
    title: "Tamaños disponibles",
    summary:
      "Peluche mullido de felpa extra suave en dos tamaños para regalo o colección.",
    rows: [
      { label: "Tamaño 30 cm", measure: "30 cm alto sentado · Compacto para escritorio o regalo" },
      { label: "Tamaño 40 cm", measure: "40 cm alto sentado · Formato grande abrazable" },
    ],
    note: "Costuras reforzadas y relleno de fibra siliconada hipoalergénica.",
  },
  "prod-caja-musical-madera": {
    title: "Dimensiones y uso",
    summary:
      "Caja mecánica en miniatura con manivela lateral: gira de forma continua para escuchar la melodía.",
    rows: [
      { label: "Medidas", measure: "6.4 cm ancho × 5.2 cm fondo × 4.2 cm alto" },
      { label: "Mecanismo", measure: "18 notas metálicas a manivela (no requiere baterías)" },
    ],
    note: "El tono resuena con mayor claridad apoyando la caja sobre una superficie de madera.",
  },
  "prod-juego-michi-madera": {
    title: "Dimensiones y contenido",
    summary:
      "Tablero compacto ligero en madera natural, listo para llevar en mochila o mesa de sala.",
    rows: [
      { label: "Tablero", measure: "14 × 14 × 1.2 cm con cuadrícula 3×3" },
      { label: "Fichas", measure: "5 fichas X y 4 fichas O en madera pintada al agua" },
    ],
    note: "Recomendado a partir de 4 años bajo supervisión para piezas pequeñas.",
  },
  "prod-auriculares-bt53": {
    title: "Especificaciones técnicas",
    summary:
      "Auriculares inalámbricos estéreo compatibles con Android, iPhone, tablet y laptop.",
    rows: [
      { label: "Conectividad", measure: "Bluetooth 5.3 · Alcance hasta 10 m · Emparejamiento automático" },
      { label: "Autonomía", measure: "4–5 h continuas + 2–3 recargas adicionales en estuche" },
      { label: "Control", measure: "Panel táctil en cada auricular (pausa, pista, llamada)" },
    ],
    note: "Incluye cable de carga y garantía local de cambios en 7 días.",
  },
  "prod-bombilla-led-rgb": {
    title: "Especificaciones eléctricas",
    summary:
      "Compatible con red eléctrica peruana 220V en cualquier socket estándar E27.",
    rows: [
      { label: "Rosca y voltaje", measure: "Base E27 estándar · AC 220V (compatible 85–265V)" },
      { label: "Conectividad", measure: "WiFi 2.4 GHz + Bluetooth · App Tuya / Smart Life / Alexa / Google" },
      { label: "Iluminación", measure: "RGB 16M colores + blanco regulable 2700K–6500K" },
    ],
    note: "Requiere red WiFi de 2.4 GHz para control remoto fuera de casa.",
  },
  "prod-conjunto-deportivo-azul": {
    title: "Guía de tallas (Set 2 piezas)",
    summary:
      "Corte holgado urbano tanto en chaqueta zip-up como en pantalón recto.",
    rows: [
      { label: "Talla S", measure: "Pecho 108 cm · Cintura elástica 74–82 cm · Largo pant. 101 cm" },
      { label: "Talla M", measure: "Pecho 114 cm · Cintura elástica 80–88 cm · Largo pant. 103 cm" },
      { label: "Talla L", measure: "Pecho 120 cm · Cintura elástica 86–94 cm · Largo pant. 105 cm" },
      { label: "Talla XL", measure: "Pecho 126 cm · Cintura elástica 92–100 cm · Largo pant. 107 cm" },
    ],
    note: "Cambios de talla dentro de los 7 días calendario desde la recepción.",
  },
  "prod-conjunto-verano-salty": {
    title: "Guía de tallas (Polo + Short)",
    summary:
      "Polo oversize de caída suelta combinado con short a la rodilla con pretina elástica.",
    rows: [
      { label: "Talla S", measure: "Polo pecho 110 cm · Short cintura 74–82 cm · Largo 46 cm" },
      { label: "Talla M", measure: "Polo pecho 116 cm · Short cintura 80–88 cm · Largo 48 cm" },
      { label: "Talla L", measure: "Polo pecho 122 cm · Short cintura 86–94 cm · Largo 50 cm" },
      { label: "Talla XL", measure: "Polo pecho 128 cm · Short cintura 92–100 cm · Largo 51 cm" },
    ],
    note: "Cambios de talla dentro de los 7 días calendario desde la recepción.",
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
    product.id.includes("jean") ||
    product.id.includes("short") ||
    product.slug.includes("pantalon") ||
    product.slug.includes("denim") ||
    product.slug.includes("jean") ||
    product.slug.includes("short")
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
