import type {
  CategoryRow,
  HeroLook,
  ProductImageRow,
  ProductRow,
  ProductVariantRow,
} from "@/types/database";

export const MOCK_CATEGORIES: CategoryRow[] = [
  {
    id: "cat-joyeria",
    slug: "joyeria",
    name: "Joyería & Acero",
    description: "Pulseras, collares y sets en acero inoxidable 316L.",
    sort_order: 1,
    created_at: "2026-10-01T10:00:00Z",
  },
  {
    id: "cat-regalos",
    slug: "regalos",
    name: "Parejas & Regalos",
    description: "Sets dúo para pareja, peluches virales y detalles especiales.",
    sort_order: 2,
    created_at: "2026-10-01T10:00:00Z",
  },
  {
    id: "cat-juegos",
    slug: "juegos",
    name: "Juegos & Colección",
    description: "Juegos de cartas, tableros Montessori y figuras armables.",
    sort_order: 3,
    created_at: "2026-10-01T10:00:00Z",
  },
  {
    id: "cat-tecnologia",
    slug: "tecnologia",
    name: "Tech & Hogar",
    description: "Audio inalámbrico Bluetooth e iluminación LED inteligente.",
    sort_order: 4,
    created_at: "2026-10-01T10:00:00Z",
  },
];

export const MOCK_PRODUCTS: ProductRow[] = [
  {
    id: "prod-pulsera-eslabon",
    slug: "pulsera-cadena-cubana-7mm",
    name: "Pulsera Cadena Cubana 7 mm",
    subtitle: "Acero inoxidable 316L · Perímetro 21 cm",
    description:
      "Pulsera de eslabones cubanos biselados de 7 mm en acero inoxidable 316L pulido a espejo, con broche tipo mosquetón reforzado resistente al agua y al uso diario.",
    material: "Acero quirúrgico 316L hipoalergénico",
    origin: "Joyería Urbana · Edición Curada",
    category_id: "cat-joyeria",
    price_cents: 8900,
    compare_at_cents: 11000,
    weight_grams: 65,
    dimensions_cm: { length: 10, width: 8, height: 3 },
    image_url: "/images/prod-pulsera-eslabon.jpg",
    image_alt:
      "Pulsera de eslabón cubano plateado de 7 mm en acero inoxidable sobre piedra travertino",
    badge: "Nuevo ingreso",
    is_featured: true,
    sort_order: 1,
    created_at: "2026-11-16T08:00:00Z",
  },
  {
    id: "prod-pulseras-furia-duo",
    slug: "set-pulseras-duo-luminosas",
    name: "Set Dúo Nocturno Luminoso",
    subtitle: "Dúo ónix · Cuentas luminosas cian",
    description:
      "Par de pulseras coordinadas inspiradas en Chimuelo y Furia Luminosa: cuentas negras pulidas con dijes esculpidos en blanco y negro, aros con microcristales y cuentas fotoluminiscentes que brillan en la oscuridad.",
    material: "Cuentas negras pulidas, resina fotoluminiscente y aleación",
    origin: "Serie Dúo · Edición Colección",
    category_id: "cat-joyeria",
    price_cents: 6900,
    compare_at_cents: 8500,
    weight_grams: 80,
    dimensions_cm: { length: 11, width: 8, height: 3 },
    image_url: "/images/prod-pulseras-furia-duo.jpg",
    image_alt:
      "Set de dos pulseras de cuentas negras con dijes blanco y negro y esferas luminosas celestes sobre piedra travertino",
    badge: "Set 2 piezas",
    is_featured: true,
    sort_order: 2,
    created_at: "2026-11-16T08:05:00Z",
  },
  {
    id: "prod-koala-respiracion-luz",
    slug: "peluche-koala-respiracion-luz-nocturna",
    name: "Peluche Koala Respiración & Luz Nocturna",
    subtitle: "Luz cálida en abdomen · Música calmante",
    description:
      "Peluche sensorial diseñado para acompañar el descanso: simula movimiento rítmico de respiración en el vientre, emite luz nocturna tenue y reproduce melodías suaves relajantes.",
    material: "Felpa ultrasuave hipoalergénica y módulo LED/audio",
    origin: "Descanso & Regalos",
    category_id: "cat-regalos",
    price_cents: 9500,
    compare_at_cents: 12000,
    weight_grams: 420,
    dimensions_cm: { length: 25, width: 18, height: 14 },
    image_url: "/images/prod-koala-respiracion-luz.jpg",
    image_alt:
      "Peluche de koala gris suave sentado con luz cálida ámbar encendida en su barriga",
    badge: "Regalo viral",
    is_featured: true,
    sort_order: 3,
    created_at: "2026-11-20T10:15:00Z",
  },
  {
    id: "prod-auriculares-bt53",
    slug: "auriculares-inalambricos-bluetooth-53",
    name: "Auriculares Inalámbricos Bluetooth 5.3",
    subtitle: "Control táctil · Estuche portátil · Graves nítidos",
    description:
      "Audífonos inalámbricos intrauditivos con conectividad Bluetooth 5.3 estable, control táctil para llamadas o música y estuche compacto recargable compatible con iOS y Android.",
    material: "Policarbonato acabado brillante y almohadillas de silicona",
    origin: "Tech & Audio · Esenciales",
    category_id: "cat-tecnologia",
    price_cents: 4900,
    compare_at_cents: 6900,
    weight_grams: 110,
    dimensions_cm: { length: 11, width: 9, height: 4 },
    image_url: "/images/prod-auriculares-bt53.jpg",
    image_alt:
      "Auriculares inalámbricos blancos con estuche de carga abierto sobre superficie clara",
    badge: "Bluetooth 5.3",
    is_featured: true,
    sort_order: 4,
    created_at: "2026-11-20T10:55:00Z",
  },
  {
    id: "prod-set-cruz-acero",
    slug: "set-joyeria-cruz-acero-inoxidable",
    name: "Set Joyería Cruz Acero Inoxidable",
    subtitle: "Collar cuerda + dije cruz + pulsera + anillo",
    description:
      "Conjunto minimalista de 4 piezas coordinadas en acero inoxidable plateado: cadena de cuerda trenzada con dije de cruz lisa, pulsera a juego y anillo pulido resistente al uso diario.",
    material: "Acero inoxidable 316L plateado hipoalergénico",
    origin: "Joyería Urbana · Set Completo",
    category_id: "cat-joyeria",
    price_cents: 4500,
    compare_at_cents: 5900,
    weight_grams: 95,
    dimensions_cm: { length: 12, width: 9, height: 3 },
    image_url: "/images/prod-set-cruz-acero.jpg",
    image_alt:
      "Set de joyería plateado con collar de cadena trenzada, dije de cruz, pulsera y anillo en acero inoxidable",
    badge: "Set 4 piezas",
    is_featured: true,
    sort_order: 5,
    created_at: "2026-11-20T10:00:00Z",
  },
  {
    id: "prod-pulseras-magneticas-corazon",
    slug: "set-pulseras-magneticas-corazon-pareja",
    name: "Set Dúo Pulseras Magnéticas Corazón",
    subtitle: "2 cadenas cubanas · Imán corazón compartido",
    description:
      "Par de pulseras para pareja o mejores amigos en cadena cubana de acero inoxidable con mitades de dije magnético que se atraen y forman un corazón completo al acercarlas.",
    material: "Acero inoxidable pulido e imán encapsulado",
    origin: "Serie Parejas · Regalo",
    category_id: "cat-regalos",
    price_cents: 3900,
    compare_at_cents: 4900,
    weight_grams: 70,
    dimensions_cm: { length: 10, width: 8, height: 3 },
    image_url: "/images/prod-pulseras-magneticas-corazon.jpg",
    image_alt:
      "Par de pulseras de cadena cubana plateada unidas en el centro por un dije de corazón magnético",
    badge: "Dúo magnético",
    is_featured: true,
    sort_order: 6,
    created_at: "2026-11-20T10:10:00Z",
  },
  {
    id: "prod-juego-cartas-conoces",
    slug: "juego-cartas-que-tan-bien-me-conoces",
    name: "Juego ¿Qué Tan Bien Me Conoces?",
    subtitle: "Edición en español · Fiestas, amigos y pareja",
    description:
      "Juego de cartas en español pensado para animar reuniones, viajes o noches de pareja con preguntas directas, retos y dinámicas de conversación rápida.",
    material: "Cartulina laminada de alta resistencia",
    origin: "Juegos de Mesa · Español",
    category_id: "cat-juegos",
    price_cents: 3800,
    compare_at_cents: 4900,
    weight_grams: 210,
    dimensions_cm: { length: 14, width: 10, height: 4 },
    image_url: "/images/prod-juego-cartas-conoces.jpg",
    image_alt:
      "Caja azul del juego de cartas en español ¿Qué Tan Bien Me Conoces?",
    badge: "En español",
    is_featured: true,
    sort_order: 7,
    created_at: "2026-11-20T10:50:00Z",
  },
  {
    id: "prod-bombilla-led-rgb",
    slug: "bombilla-led-inteligente-e27-rgb-wifi",
    name: "Bombilla LED Inteligente E27 RGB WiFi",
    subtitle: "15W · WiFi + Bluetooth · Alexa y Google Home",
    description:
      "Foco inteligente rosca estándar E27 220V con espectro RGB completo, blanco cálido y frío regulable desde celular vía Tuya / Smart Life o comandos de voz.",
    material: "Cuerpo termoplástico disipador y difusor LED opalino",
    origin: "Tech & Iluminación · Smart Home",
    category_id: "cat-tecnologia",
    price_cents: 3200,
    compare_at_cents: 4200,
    weight_grams: 130,
    dimensions_cm: { length: 12, width: 7, height: 7 },
    image_url: "/images/prod-bombilla-led-rgb.jpg",
    image_alt:
      "Bombilla LED inteligente E27 RGB iluminada junto a interfaz de control en celular",
    badge: "Smart WiFi",
    is_featured: true,
    sort_order: 8,
    created_at: "2026-11-20T11:10:00Z",
  },
  {
    id: "prod-caja-musical-madera",
    slug: "caja-musical-madera-grabada-vintage",
    name: "Caja Musical de Madera Grabada Vintage",
    subtitle: "Manivela mecánica · Grabado láser",
    description:
      "Caja musical de bolsillo tallada en madera con grabado vintage en tapa interior y mecanismo metálico a manivela que reproduce melodía clásica sin necesidad de pilas.",
    material: "Madera contrachapada grabada y mecanismo metálico",
    origin: "Detalles Vintage · Regalo",
    category_id: "cat-regalos",
    price_cents: 4200,
    compare_at_cents: 5500,
    weight_grams: 140,
    dimensions_cm: { length: 9, width: 7, height: 5 },
    image_url: "/images/prod-caja-musical-madera.jpg",
    image_alt:
      "Caja de música de madera con grabado floral vintage abierta mostrando el mecanismo metálico a manivela",
    badge: "Sin pilas",
    is_featured: true,
    sort_order: 9,
    created_at: "2026-11-20T10:20:00Z",
  },
  {
    id: "prod-bloques-bricks-heroes",
    slug: "bloques-armables-heroes-mini-bricks",
    name: "Bloques Armables Héroes (Mini Bricks)",
    subtitle: "Figuras coleccionables · Opción con o sin caja",
    description:
      "Set de microbloques de construcción tipo pixel-art para armar personajes coleccionables de escritorio y repisa. Incluye guía de armado paso a paso.",
    material: "Plástico ABS de precisión",
    origin: "Coleccionables · Escritorio",
    category_id: "cat-juegos",
    price_cents: 2800,
    compare_at_cents: 3600,
    weight_grams: 160,
    dimensions_cm: { length: 12, width: 9, height: 5 },
    image_url: "/images/prod-bloques-bricks-heroes.jpg",
    image_alt:
      "Figuras armables de microbloques estilo píxel de héroes coleccionables",
    badge: "Armable",
    is_featured: true,
    sort_order: 10,
    created_at: "2026-11-20T10:45:00Z",
  },
  {
    id: "prod-cadena-cubana-collar",
    slug: "collar-cadena-cubana-acero-inoxidable",
    name: "Collar Cadena Cubana Acero Inoxidable",
    subtitle: "Eslabón sólido 3, 5 y 7 mm · Largo 40–60 cm",
    description:
      "Gargantilla y collar de eslabones cubanos en acero inoxidable sólido. Disponible en acabado plateado, dorado y negro mate en múltiples grosores para usar solo o en capas.",
    material: "Acero inoxidable sólido pulido",
    origin: "Joyería Urbana · Esenciales",
    category_id: "cat-joyeria",
    price_cents: 3400,
    compare_at_cents: 4500,
    weight_grams: 85,
    dimensions_cm: { length: 10, width: 8, height: 3 },
    image_url: "/images/prod-cadena-cubana-collar.jpg",
    image_alt:
      "Tres collares de cadena cubana plateada en grosores de 3, 5 y 7 mm sobre fondo oscuro",
    badge: "Multi-medida",
    is_featured: false,
    sort_order: 11,
    created_at: "2026-11-20T11:00:00Z",
  },
  {
    id: "prod-peluche-ternero-highland",
    slug: "peluche-ternero-west-highland",
    name: "Peluche Ternero West Highland",
    subtitle: "Felpa mullida · Tamaños 30 y 40 cm",
    description:
      "Peluche de vaquita West Highland de tacto extra suave y relleno mullido, ideal como regalo tierno o detalle decorativo para habitación.",
    material: "Felpa sintética suave y fibra siliconada",
    origin: "Regalos & Detalles",
    category_id: "cat-regalos",
    price_cents: 4800,
    compare_at_cents: 6200,
    weight_grams: 450,
    dimensions_cm: { length: 30, width: 20, height: 16 },
    image_url: "/images/prod-peluche-ternero-highland.jpg",
    image_alt:
      "Peluche de ternero West Highland color beige sentado sobre fondo blanco",
    badge: "Nuevo ingreso",
    is_featured: false,
    sort_order: 12,
    created_at: "2026-11-20T11:05:00Z",
  },
  {
    id: "prod-cadena-cuerda-torcida",
    slug: "collar-cadena-cuerda-torcida-acero",
    name: "Collar Cadena Cuerda Torcida Acero",
    subtitle: "Acero 316L impermeable · Grosores 2 a 5 mm",
    description:
      "Cadena estilo cuerda trenzada en acero inoxidable 316L resistente al agua y sudor. Ideal para usar sola como pieza limpia o combinar con dijes ligeros.",
    material: "Acero quirúrgico 316L impermeable",
    origin: "Joyería Urbana · Esenciales",
    category_id: "cat-joyeria",
    price_cents: 2900,
    compare_at_cents: 3900,
    weight_grams: 55,
    dimensions_cm: { length: 10, width: 8, height: 2.5 },
    image_url: "/images/prod-cadena-cuerda-torcida.jpg",
    image_alt:
      "Cadenas de cuerda torcida plateadas en varios grosores sobre fondo oscuro",
    badge: "Resistente al agua",
    is_featured: false,
    sort_order: 13,
    created_at: "2026-11-20T10:40:00Z",
  },
  {
    id: "prod-collar-mariposa-luminosa",
    slug: "collar-mariposa-luminosa-azul",
    name: "Collar Mariposa Luminosa Azul",
    subtitle: "Cadena clavícula · Dije fotoluminiscente",
    description:
      "Collar delicado a la clavícula con dije de mariposa esculpida que absorbe luz durante el día o con linterna para emitir un resplandor azul cian en la oscuridad.",
    material: "Aleación metálica pulida y resina fotoluminiscente",
    origin: "Joyería Regalo · Edición Nocturna",
    category_id: "cat-joyeria",
    price_cents: 2500,
    compare_at_cents: 3500,
    weight_grams: 40,
    dimensions_cm: { length: 9, width: 8, height: 2.5 },
    image_url: "/images/prod-collar-mariposa-luminosa.jpg",
    image_alt:
      "Collar fino plateado con dije de mariposa luminosa brillando en azul cian",
    badge: "Brilla en oscuridad",
    is_featured: false,
    sort_order: 14,
    created_at: "2026-11-20T10:30:00Z",
  },
  {
    id: "prod-llaveros-arana-pareja",
    slug: "set-llaveros-pareja-arana-bricks",
    name: "Set Dúo Llaveros Pareja Araña",
    subtitle: "2 minifiguras + bloques corazón acoplables",
    description:
      "Juego de 2 llaveros coordinados para pareja con figuras arácnidas y placas tipo bloque que encajan formando un corazón, listos para llaves o mochila.",
    material: "PVC/ABS de alta densidad y argolla de acero",
    origin: "Serie Parejas · Colección",
    category_id: "cat-regalos",
    price_cents: 3200,
    compare_at_cents: 4200,
    weight_grams: 60,
    dimensions_cm: { length: 10, width: 8, height: 3 },
    image_url: "/images/prod-llaveros-arana-pareja.jpg",
    image_alt:
      "Par de llaveros de figuras tipo bloque araña blanco/rosa y negro/rojo con placas corazón en argollas metálicas",
    badge: "Set 2 piezas",
    is_featured: false,
    sort_order: 15,
    created_at: "2026-11-20T10:25:00Z",
  },
  {
    id: "prod-anillos-arana-pareja",
    slug: "set-anillos-promesa-arana-ajustables",
    name: "Set Dúo Anillos Promesa Araña",
    subtitle: "Acero inoxidable · Diseño abierto ajustable",
    description:
      "Par de anillos coordinados para pareja en acero inoxidable: banda ancha con silueta calada y banda delgada con relieve arácnido, ambos de apertura ajustable para cualquier dedo.",
    material: "Acero inoxidable pulido",
    origin: "Serie Parejas · Joyería",
    category_id: "cat-regalos",
    price_cents: 2400,
    compare_at_cents: 3200,
    weight_grams: 35,
    dimensions_cm: { length: 8, width: 7, height: 2.5 },
    image_url: "/images/prod-anillos-arana-pareja.jpg",
    image_alt:
      "Par de anillos abiertos ajustables plateados con diseño calado y relieve de araña",
    badge: "Ajustable",
    is_featured: false,
    sort_order: 16,
    created_at: "2026-11-20T10:35:00Z",
  },
  {
    id: "prod-juego-michi-madera",
    slug: "juego-montessori-michi-madera",
    name: "Juego Montessori Michi de Madera",
    subtitle: "Tablero 3×3 educativo · Madera natural",
    description:
      "Clásico juego de estrategia Michi (Tic-Tac-Toe) elaborado en madera natural pulida con bordes suaves y fichas de colores para desarrollo cognitivo, viajes o mesa de centro.",
    material: "Madera natural lijada y pintura no tóxica",
    origin: "Juegos & Madera · Edición Curada",
    category_id: "cat-juegos",
    price_cents: 3500,
    compare_at_cents: 4500,
    weight_grams: 380,
    dimensions_cm: { length: 18, width: 18, height: 3 },
    image_url: "/images/prod-juego-michi-madera.jpg",
    image_alt:
      "Juego Montessori de madera natural tipo Michi con fichas X celestes y O blancas",
    badge: "Montessori",
    is_featured: false,
    sort_order: 17,
    created_at: "2026-11-20T10:05:00Z",
  },
];

export const MOCK_VARIANTS: ProductVariantRow[] = [
  // Pulsera Cadena Cubana 7mm
  { id: "var-pul-cub-19", product_id: "prod-pulsera-eslabon", sku: "DN-PUL-19", label: "19 cm · 7 mm", color_name: "Acero pulido", color_hex: "#C8CCD0", stock: 6, is_default: false },
  { id: "var-pul-cub-21", product_id: "prod-pulsera-eslabon", sku: "DN-PUL-21", label: "21 cm · 7 mm", color_name: "Acero pulido", color_hex: "#C8CCD0", stock: 9, is_default: true },

  // Set Duo Nocturno Luminoso
  { id: "var-duo-set", product_id: "prod-pulseras-furia-duo", sku: "DN-DUO-01", label: "Set completo (2 pzas)", color_name: "Ónix / Cian", color_hex: "#1BB8F0", stock: 10, is_default: true },
  { id: "var-duo-regalo", product_id: "prod-pulseras-furia-duo", sku: "DN-DUO-02", label: "Set + Estuche regalo", color_name: "Ónix / Cian", color_hex: "#18181A", stock: 4, is_default: false },

  // Set Joyeria Cruz Acero
  { id: "var-cruz-plt", product_id: "prod-set-cruz-acero", sku: "DN-CRZ-01", label: "Set 4 piezas", color_name: "Acero plateado", color_hex: "#C8CCD0", stock: 12, is_default: true },

  // Juego Montessori Michi de Madera
  { id: "var-michi-azu", product_id: "prod-juego-michi-madera", sku: "DN-MCH-AZ", label: "Azul / Blanco", color_name: "Azul cielo", color_hex: "#4A9DE0", stock: 8, is_default: true },
  { id: "var-michi-nar", product_id: "prod-juego-michi-madera", sku: "DN-MCH-NR", label: "Naranja / Blanco", color_name: "Naranja", color_hex: "#E67E22", stock: 6, is_default: false },
  { id: "var-michi-neg", product_id: "prod-juego-michi-madera", sku: "DN-MCH-NG", label: "Negro / Blanco", color_name: "Negro", color_hex: "#232326", stock: 5, is_default: false },

  // Set Duo Pulseras Magneticas Corazon
  { id: "var-pmag-plt", product_id: "prod-pulseras-magneticas-corazon", sku: "DN-PMG-PL", label: "Plateado", color_name: "Plateado", color_hex: "#CBD0D6", stock: 10, is_default: true },
  { id: "var-pmag-dor", product_id: "prod-pulseras-magneticas-corazon", sku: "DN-PMG-DR", label: "Dorado", color_name: "Dorado", color_hex: "#D4AF37", stock: 6, is_default: false },
  { id: "var-pmag-neg", product_id: "prod-pulseras-magneticas-corazon", sku: "DN-PMG-NG", label: "Negro", color_name: "Negro mate", color_hex: "#1E1E22", stock: 5, is_default: false },

  // Peluche Koala Respiracion & Luz Nocturna
  { id: "var-koala-grs", product_id: "prod-koala-respiracion-luz", sku: "DN-KOA-GR", label: "Gris clásico", color_name: "Gris perla", color_hex: "#A8AAAC", stock: 7, is_default: true },
  { id: "var-koala-ros", product_id: "prod-koala-respiracion-luz", sku: "DN-KOA-RS", label: "Rosa pastel", color_name: "Rosa", color_hex: "#E2A9B1", stock: 4, is_default: false },
  { id: "var-koala-arn", product_id: "prod-koala-respiracion-luz", sku: "DN-KOA-AR", label: "Caramelo", color_name: "Arena cálida", color_hex: "#C99F6D", stock: 4, is_default: false },

  // Caja Musical de Madera Grabada Vintage
  { id: "var-cmus-cls", product_id: "prod-caja-musical-madera", sku: "DN-CMU-01", label: "Grabado Clásico", color_name: "Madera natural", color_hex: "#C59862", stock: 9, is_default: true },
  { id: "var-cmus-osc", product_id: "prod-caja-musical-madera", sku: "DN-CMU-02", label: "Edición Nogal", color_name: "Nogal oscuro", color_hex: "#5A3E2B", stock: 5, is_default: false },

  // Set Duo Llaveros Pareja Arana
  { id: "var-llav-duo", product_id: "prod-llaveros-arana-pareja", sku: "DN-LLA-01", label: "Set 2 piezas", color_name: "Gwen & Miles", color_hex: "#D92B2B", stock: 14, is_default: true },

  // Collar Mariposa Luminosa Azul
  { id: "var-mar-plt", product_id: "prod-collar-mariposa-luminosa", sku: "DN-MAR-PL", label: "Plateado · Luz cian", color_name: "Plata / Cian", color_hex: "#19D4F5", stock: 15, is_default: true },
  { id: "var-mar-dor", product_id: "prod-collar-mariposa-luminosa", sku: "DN-MAR-DR", label: "Dorado · Luz cian", color_name: "Dorado / Cian", color_hex: "#D4AF37", stock: 8, is_default: false },

  // Set Duo Anillos Promesa Arana
  { id: "var-aran-plt", product_id: "prod-anillos-arana-pareja", sku: "DN-ARA-PL", label: "Plateado (Par)", color_name: "Plateado", color_hex: "#CFD4DA", stock: 12, is_default: true },
  { id: "var-aran-dor", product_id: "prod-anillos-arana-pareja", sku: "DN-ARA-DR", label: "Dorado (Par)", color_name: "Dorado", color_hex: "#D4AF37", stock: 7, is_default: false },

  // Collar Cadena Cuerda Torcida Acero
  { id: "var-ctor-2mm", product_id: "prod-cadena-cuerda-torcida", sku: "DN-CTR-250", label: "2 mm · 50 cm", color_name: "Acero 316L", color_hex: "#C8CCD0", stock: 10, is_default: false },
  { id: "var-ctor-3mm", product_id: "prod-cadena-cuerda-torcida", sku: "DN-CTR-350", label: "3 mm · 50 cm", color_name: "Acero 316L", color_hex: "#C8CCD0", stock: 12, is_default: true },
  { id: "var-ctor-4mm", product_id: "prod-cadena-cuerda-torcida", sku: "DN-CTR-455", label: "4 mm · 55 cm", color_name: "Acero 316L", color_hex: "#C8CCD0", stock: 7, is_default: false },
  { id: "var-ctor-5mm", product_id: "prod-cadena-cuerda-torcida", sku: "DN-CTR-560", label: "5 mm · 60 cm", color_name: "Acero 316L", color_hex: "#C8CCD0", stock: 5, is_default: false },

  // Bloques Armables Heroes Mini Bricks
  { id: "var-brk-spd", product_id: "prod-bloques-bricks-heroes", sku: "DN-BRK-SPD", label: "Arácnido", color_name: "Rojo / Azul", color_hex: "#D12626", stock: 11, is_default: true },
  { id: "var-brk-bat", product_id: "prod-bloques-bricks-heroes", sku: "DN-BRK-BAT", label: "Murciélago", color_name: "Negro / Gris", color_hex: "#222226", stock: 9, is_default: false },
  { id: "var-brk-dp", product_id: "prod-bloques-bricks-heroes", sku: "DN-BRK-DPL", label: "Mercenario", color_name: "Rojo / Negro", color_hex: "#9B1B1B", stock: 7, is_default: false },
  { id: "var-brk-irm", product_id: "prod-bloques-bricks-heroes", sku: "DN-BRK-IRM", label: "Armadura", color_name: "Rojo / Dorado", color_hex: "#C9932B", stock: 6, is_default: false },

  // Juego Que Tan Bien Me Conoces
  { id: "var-cart-esp", product_id: "prod-juego-cartas-conoces", sku: "DN-JUE-ESP", label: "Edición Español", color_name: "Azul cobalto", color_hex: "#19396B", stock: 12, is_default: true },

  // Auriculares Inalambricos Bluetooth 5.3
  { id: "var-aur-blc", product_id: "prod-auriculares-bt53", sku: "DN-AUR-BL", label: "Blanco", color_name: "Blanco estudio", color_hex: "#F2F1ED", stock: 10, is_default: true },
  { id: "var-aur-neg", product_id: "prod-auriculares-bt53", sku: "DN-AUR-NG", label: "Grafito oscuro", color_name: "Grafito", color_hex: "#303136", stock: 6, is_default: false },

  // Collar Cadena Cubana Acero Inoxidable
  { id: "var-ccub-3p", product_id: "prod-cadena-cubana-collar", sku: "DN-CUB-3P50", label: "3 mm · 50 cm", color_name: "Plateado", color_hex: "#C8CCD0", stock: 10, is_default: false },
  { id: "var-ccub-5p", product_id: "prod-cadena-cubana-collar", sku: "DN-CUB-5P50", label: "5 mm · 50 cm", color_name: "Plateado", color_hex: "#C8CCD0", stock: 12, is_default: true },
  { id: "var-ccub-5d", product_id: "prod-cadena-cubana-collar", sku: "DN-CUB-5D50", label: "5 mm · 50 cm (Dorado)", color_name: "Dorado", color_hex: "#D4AF37", stock: 7, is_default: false },
  { id: "var-ccub-7n", product_id: "prod-cadena-cubana-collar", sku: "DN-CUB-7N60", label: "7 mm · 60 cm (Negro)", color_name: "Negro", color_hex: "#1C1C20", stock: 6, is_default: false },

  // Peluche Ternero West Highland
  { id: "var-tern-mlk30", product_id: "prod-peluche-ternero-highland", sku: "DN-TER-MK30", label: "Milktea · 30 cm", color_name: "Milktea", color_hex: "#D9C3A5", stock: 8, is_default: true },
  { id: "var-tern-mar30", product_id: "prod-peluche-ternero-highland", sku: "DN-TER-MR30", label: "Canela · 30 cm", color_name: "Canela", color_hex: "#B88B5E", stock: 5, is_default: false },
  { id: "var-tern-ros30", product_id: "prod-peluche-ternero-highland", sku: "DN-TER-RS30", label: "Rosa · 30 cm", color_name: "Rosa pastel", color_hex: "#E6B4BD", stock: 4, is_default: false },
  { id: "var-tern-mlk40", product_id: "prod-peluche-ternero-highland", sku: "DN-TER-MK40", label: "Milktea · 40 cm", color_name: "Milktea", color_hex: "#D9C3A5", stock: 3, is_default: false },

  // Bombilla LED Inteligente E27 RGB WiFi
  { id: "var-led-15w", product_id: "prod-bombilla-led-rgb", sku: "DN-LED-15W", label: "WiFi + BT 15W (220V)", color_name: "RGB + Blanco", color_hex: "#7F5AF0", stock: 14, is_default: true },
  { id: "var-led-20w", product_id: "prod-bombilla-led-rgb", sku: "DN-LED-20W", label: "WiFi + BT 20W (220V)", color_name: "RGB + Blanco", color_hex: "#2CB67D", stock: 8, is_default: false },
];

export const MOCK_PRODUCT_IMAGES: ProductImageRow[] = [
  // Pulsera Cadena Cubana 7 mm
  { id: "img-pul-1", product_id: "prod-pulsera-eslabon", variant_id: null, image_url: "/images/prod-pulsera-eslabon.jpg", image_alt: "Pulsera de eslabón cubano plateado de 7 mm en acero inoxidable sobre piedra travertino", caption: "Vista estudio", sort_order: 1 },
  { id: "img-pul-2", product_id: "prod-pulsera-eslabon", variant_id: null, image_url: "/images/prod-pulsera-eslabon-muneca.jpg", image_alt: "Pulsera Cadena Cubana 7 mm puesta en muñeca con broche reforzado", caption: "En muñeca", sort_order: 2 },
  { id: "img-pul-3", product_id: "prod-pulsera-eslabon", variant_id: null, image_url: "/images/prod-pulsera-eslabon-caja.jpg", image_alt: "Pulsera Cadena Cubana 7 mm presentada dentro de su estuche rígido negro mate", caption: "En caja rígida", sort_order: 3 },

  // Set Dúo Nocturno Luminoso
  { id: "img-duo-1", product_id: "prod-pulseras-furia-duo", variant_id: "var-duo-set", image_url: "/images/prod-pulseras-furia-duo.jpg", image_alt: "Set de dos pulseras de cuentas negras con dijes blanco y negro y esferas luminosas celestes", caption: "Set 2 piezas", sort_order: 1 },
  { id: "img-duo-2", product_id: "prod-pulseras-furia-duo", variant_id: null, image_url: "/images/prod-pulseras-furia-pareja.jpg", image_alt: "Set Dúo Nocturno Luminoso puesto en las muñecas de dos personas tomadas de la mano sobre piedra travertino", caption: "En muñecas de dos personas", sort_order: 2 },
  { id: "img-duo-3", product_id: "prod-pulseras-furia-duo", variant_id: "var-duo-regalo", image_url: "/images/prod-pulseras-furia-estuche.jpg", image_alt: "Set Dúo Nocturno Luminoso presentado dentro de su estuche rígido negro mate de regalo", caption: "En estuche regalo", sort_order: 3 },
  { id: "img-duo-4", product_id: "prod-pulseras-furia-duo", variant_id: null, image_url: "/images/prod-pulseras-furia-noche.jpg", image_alt: "Cuentas fotoluminiscentes del Set Dúo Nocturno brillando en cian sobre piedra oscura", caption: "Brillo en la oscuridad", sort_order: 4 },

  // Joyería, Regalos, Juegos y Tech
  { id: "img-cruz-1", product_id: "prod-set-cruz-acero", variant_id: null, image_url: "/images/prod-set-cruz-acero.jpg", image_alt: "Set completo de collar con cruz, pulsera y anillo en acero inoxidable", caption: "Vista estudio", sort_order: 1 },
  { id: "img-michi-1", product_id: "prod-juego-michi-madera", variant_id: null, image_url: "/images/prod-juego-michi-madera.jpg", image_alt: "Juego Montessori de madera natural con fichas X y O", caption: "Vista estudio", sort_order: 1 },
  { id: "img-pmag-1", product_id: "prod-pulseras-magneticas-corazon", variant_id: null, image_url: "/images/prod-pulseras-magneticas-corazon.jpg", image_alt: "Par de pulseras cubanas magnéticas con corazón compartido", caption: "Vista estudio", sort_order: 1 },
  { id: "img-koala-1", product_id: "prod-koala-respiracion-luz", variant_id: null, image_url: "/images/prod-koala-respiracion-luz.jpg", image_alt: "Peluche koala con luz nocturna cálida y respiración simulada", caption: "Vista estudio", sort_order: 1 },
  { id: "img-cmus-1", product_id: "prod-caja-musical-madera", variant_id: null, image_url: "/images/prod-caja-musical-madera.jpg", image_alt: "Caja musical vintage grabada en madera con manivela metálica", caption: "Vista estudio", sort_order: 1 },
  { id: "img-llav-1", product_id: "prod-llaveros-arana-pareja", variant_id: null, image_url: "/images/prod-llaveros-arana-pareja.jpg", image_alt: "Par de llaveros de pareja estilo bloque araña con placa corazón", caption: "Vista estudio", sort_order: 1 },
  { id: "img-mar-1", product_id: "prod-collar-mariposa-luminosa", variant_id: null, image_url: "/images/prod-collar-mariposa-luminosa.jpg", image_alt: "Collar plateado con dije de mariposa luminosa azul cian", caption: "Brillo nocturno", sort_order: 1 },
  { id: "img-aran-1", product_id: "prod-anillos-arana-pareja", variant_id: null, image_url: "/images/prod-anillos-arana-pareja.jpg", image_alt: "Par de anillos promesa ajustables con diseño de araña en acero", caption: "Vista estudio", sort_order: 1 },
  { id: "img-ctor-1", product_id: "prod-cadena-cuerda-torcida", variant_id: null, image_url: "/images/prod-cadena-cuerda-torcida.jpg", image_alt: "Cadenas de cuerda trenzada en acero inoxidable de varios grosores", caption: "Grosores 2 a 5 mm", sort_order: 1 },
  { id: "img-brk-1", product_id: "prod-bloques-bricks-heroes", variant_id: null, image_url: "/images/prod-bloques-bricks-heroes.jpg", image_alt: "Figuras armables de microbloques coleccionables", caption: "Vista estudio", sort_order: 1 },
  { id: "img-cart-1", product_id: "prod-juego-cartas-conoces", variant_id: null, image_url: "/images/prod-juego-cartas-conoces.jpg", image_alt: "Caja del juego de cartas ¿Qué Tan Bien Me Conoces? en español", caption: "Edición Español", sort_order: 1 },
  { id: "img-aur-1", product_id: "prod-auriculares-bt53", variant_id: null, image_url: "/images/prod-auriculares-bt53.jpg", image_alt: "Auriculares inalámbricos Bluetooth 5.3 blancos con estuche de carga", caption: "Vista estudio", sort_order: 1 },
  { id: "img-ccub-1", product_id: "prod-cadena-cubana-collar", variant_id: null, image_url: "/images/prod-cadena-cubana-collar.jpg", image_alt: "Collares de eslabones cubanos en acero inoxidable 3, 5 y 7 mm", caption: "Capas 3 / 5 / 7 mm", sort_order: 1 },
  { id: "img-tern-1", product_id: "prod-peluche-ternero-highland", variant_id: null, image_url: "/images/prod-peluche-ternero-highland.jpg", image_alt: "Peluche ternero West Highland color Milktea suave", caption: "Vista estudio", sort_order: 1 },
  { id: "img-led-1", product_id: "prod-bombilla-led-rgb", variant_id: null, image_url: "/images/prod-bombilla-led-rgb.jpg", image_alt: "Bombilla LED inteligente E27 RGB WiFi con control por app", caption: "Vista estudio", sort_order: 1 },
];

export const MOCK_HERO_LOOKS: HeroLook[] = [
  {
    id: "combo-joyeria",
    index_label: "01",
    title: "Combo Acero Urbano",
    headline: "Capas en acero 316L.",
    subcopy:
      "Pulsera Cadena Cubana 7 mm, Collar Cadena Cubana y Set Joyería Cruz coordinados con 10% de ahorro automático.",
    image_url: "/images/prod-pulsera-eslabon-caja.jpg",
    image_alt:
      "Pulsera Cadena Cubana 7 mm en estuche rígido negro mate junto a joyería en acero inoxidable",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "pin-combo-pulsera",
        number: 1,
        x_percent: 32,
        y_percent: 45,
        product_id: "prod-pulsera-eslabon",
        spot_label: "Pulsera 7 mm",
      },
      {
        id: "pin-combo-collar",
        number: 2,
        x_percent: 55,
        y_percent: 48,
        product_id: "prod-cadena-cubana-collar",
        spot_label: "Collar cubano",
      },
      {
        id: "pin-combo-cruz",
        number: 3,
        x_percent: 74,
        y_percent: 62,
        product_id: "prod-set-cruz-acero",
        spot_label: "Set 4 piezas",
      },
    ],
  },
  {
    id: "combo-pareja",
    index_label: "02",
    title: "Combo Pareja Luminosa",
    headline: "Detalles que brillan juntos.",
    subcopy:
      "Set Dúo Nocturno Luminoso, Pulseras Magnéticas Corazón y Collar Mariposa Luminosa listos para regalar con 10% dto.",
    image_url: "/images/prod-pulseras-furia-pareja.jpg",
    image_alt:
      "Set Dúo Nocturno Luminoso puesto en muñecas de pareja sobre piedra travertino",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "pin-combo-furia",
        number: 1,
        x_percent: 38,
        y_percent: 52,
        product_id: "prod-pulseras-furia-duo",
        spot_label: "Set Dúo Nocturno",
      },
      {
        id: "pin-combo-iman",
        number: 2,
        x_percent: 56,
        y_percent: 58,
        product_id: "prod-pulseras-magneticas-corazon",
        spot_label: "Dúo magnético",
      },
      {
        id: "pin-combo-mariposa",
        number: 3,
        x_percent: 72,
        y_percent: 40,
        product_id: "prod-collar-mariposa-luminosa",
        spot_label: "Collar luminoso",
      },
    ],
  },
  {
    id: "combo-regalo",
    index_label: "03",
    title: "Combo Regalo & Noche",
    headline: "Regalo completo listo para entregar.",
    subcopy:
      "Peluche Koala Respiración & Luz, Caja Musical Vintage y Juego ¿Qué Tan Bien Me Conoces? con 10% de descuento.",
    image_url: "/images/prod-koala-respiracion-luz.jpg",
    image_alt:
      "Peluche Koala Respiración & Luz Nocturna con luz cálida encendida",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "pin-combo-koala",
        number: 1,
        x_percent: 48,
        y_percent: 48,
        product_id: "prod-koala-respiracion-luz",
        spot_label: "Peluche sensorial",
      },
      {
        id: "pin-combo-caja",
        number: 2,
        x_percent: 28,
        y_percent: 68,
        product_id: "prod-caja-musical-madera",
        spot_label: "Caja musical",
      },
      {
        id: "pin-combo-cartas",
        number: 3,
        x_percent: 74,
        y_percent: 68,
        product_id: "prod-juego-cartas-conoces",
        spot_label: "Juego de cartas",
      },
    ],
  },
];

export const MOCK_RUNWAY_LOOKS: HeroLook[] = [];
