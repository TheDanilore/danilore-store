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

const DEFAULT_PRODUCT_GUIDE: ProductSizeGuide = {
  title: "Medidas y especificaciones",
  summary:
    "Dimensiones verificadas de empaque y producto para despacho seguro por agencia Shalom.",
  rows: [
    { label: "Presentación", measure: "Producto revisado y sellado antes de enviar" },
    { label: "Empaque", measure: "Protección rígida / acolchada para tránsito nacional" },
  ],
  note: "Cambios y devoluciones dentro de los 7 días calendario desde la recepción.",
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
  "prod-llaveros-arana-pareja": {
    title: "Medidas del set (Dúo)",
    summary:
      "Par de llaveros con minifiguras tipo bloque y placas corazón acoplables entre sí.",
    rows: [
      { label: "Minifiguras", measure: "4.5 cm de altura aprox. en PVC/ABS de alta densidad" },
      { label: "Bloques corazón", measure: "2 piezas acoplables de 3.2 × 2.8 cm con argolla metálica" },
    ],
    note: "Listos para llaves, mochila o detalle de pareja. Cambios dentro de los 7 días.",
  },
  "prod-cadena-cuerda-torcida": {
    title: "Guía de grosores y largos",
    summary:
      "Acero quirúrgico 316L impermeable que no oxida ni oscurece la piel.",
    rows: [
      { label: "2 mm / 3 mm (50 cm)", measure: "Caída sutil a la clavícula, ideal con o sin dije" },
      { label: "4 mm (55 cm)", measure: "Presencia media con caída equilibrada al pecho" },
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
  "prod-bloques-bricks-heroes": {
    title: "Dimensiones y contenido",
    summary:
      "Microbloques de construcción tipo pixel-art con guía ilustrada paso a paso para armar.",
    rows: [
      { label: "Figura armada", measure: "7 a 9 cm de altura aprox. según personaje" },
      { label: "Material / Piezas", measure: "Bloques ABS de precisión + manual ilustrado" },
    ],
    note: "Recomendado para mayores de 8 años o coleccionistas de escritorio.",
  },
  "prod-juego-cartas-conoces": {
    title: "Contenido y formato",
    summary:
      "Juego de cartas en español diseñado para reuniones, viajes o noches en pareja.",
    rows: [
      { label: "Dimensiones de caja", measure: "14 × 10 × 4 cm en cartulina laminada" },
      { label: "Jugadores / Idioma", measure: "2 o más jugadores · Edición 100% en español" },
    ],
    note: "Empaque sellado. Cambios dentro de los 7 días calendario.",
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
};

export function getProductSizeGuide(
  product: Pick<ProductWithDetails, "id" | "slug" | "variants" | "category">
): ProductSizeGuide {
  return SPECIFIC_GUIDES[product.id] ?? DEFAULT_PRODUCT_GUIDE;
}
