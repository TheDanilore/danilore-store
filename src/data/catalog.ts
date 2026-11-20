import type {
  CategoryRow,
  HeroLook,
  ProductImageRow,
  ProductRow,
  ProductVariantRow,
} from "@/types/database";

export const MOCK_CATEGORIES: CategoryRow[] = [
  {
    id: "cat-moda",
    slug: "moda",
    name: "Moda",
    description: "Sastrería relajada y básicos de gramaje alto.",
    sort_order: 1,
    created_at: "2026-10-01T10:00:00Z",
  },
  {
    id: "cat-calzado",
    slug: "calzado",
    name: "Calzado",
    description: "Siluetas técnicas en cuero y gamuza natural.",
    sort_order: 2,
    created_at: "2026-10-01T10:00:00Z",
  },
  {
    id: "cat-accesorios",
    slug: "accesorios",
    name: "Accesorios",
    description: "Marroquinería ligera, joyería en acero y óptica en acetato.",
    sort_order: 3,
    created_at: "2026-10-01T10:00:00Z",
  },
  {
    id: "cat-objetos",
    slug: "objetos",
    name: "Objetos",
    description: "Iluminación portátil y cerámica de estudio.",
    sort_order: 4,
    created_at: "2026-10-01T10:00:00Z",
  },
];

export const MOCK_PRODUCTS: ProductRow[] = [
  {
    id: "prod-chaqueta-monolito",
    slug: "chaqueta-monolito-twill",
    name: "Chaqueta Monolito Twill",
    subtitle: "Corte boxy · Algodón 420 g/m²",
    description:
      "Chaqueta arquitectónica de hombro caído con tapeta oculta y bolsillo interior ribeteado. Pensada para superponer sobre poleras de alto gramaje.",
    material: "100% sarga de algodón peinado",
    origin: "Confección de Estudio · Edición 01",
    category_id: "cat-moda",
    price_cents: 42000,
    compare_at_cents: null,
    image_url: "/images/prod-chaqueta-monolito.jpg",
    image_alt: "Chaqueta Monolito Twill en tono carbón sobre fondo piedra",
    badge: "Edición 01",
    is_featured: true,
    sort_order: 1,
    created_at: "2026-10-12T12:00:00Z",
  },
  {
    id: "prod-runner-arena",
    slug: "zapatilla-runner-arena",
    name: "Zapatilla Runner Arena",
    subtitle: "Gamuza hidrofugada · Malla técnica",
    description:
      "Silueta de perfil limpio con entresuela de doble densidad, estabilizador de talón en terracota mate y suela de tracción urbana.",
    material: "Gamuza natural, malla abierta y EVA moldeada",
    origin: "Serie Calzado · Tiro corto",
    category_id: "cat-calzado",
    price_cents: 54000,
    compare_at_cents: 59000,
    image_url: "/images/prod-runner-arena.jpg",
    image_alt: "Zapatilla Runner Arena de gamuza beige y malla gris",
    badge: "Nuevo ingreso",
    is_featured: true,
    sort_order: 2,
    created_at: "2026-10-14T12:00:00Z",
  },
  {
    id: "prod-bolso-lino",
    slug: "bolso-lino-cuero",
    name: "Bolso Lino & Cuero",
    subtitle: "Lona cruda · Correas silla",
    description:
      "Tote estructurado de uso diario con base reforzada, broche metálico en grafito mate y compartimento acolchado para laptop de 14 pulgadas.",
    material: "Lino pesado 550 g y cuero curtido vegetal",
    origin: "Taller Marroquinería · Perú",
    category_id: "cat-accesorios",
    price_cents: 28000,
    compare_at_cents: null,
    image_url: "/images/prod-bolso-lino.jpg",
    image_alt: "Bolso estructurado de lino crudo con correas de cuero oscuro",
    badge: null,
    is_featured: true,
    sort_order: 3,
    created_at: "2026-10-15T12:00:00Z",
  },
  {
    id: "prod-lampara-basalto",
    slug: "lampara-basalto-portatil",
    name: "Lámpara Basalto Portátil",
    subtitle: "Aluminio cepillado · Luz cálida 2700K",
    description:
      "Luminaria inalámbrica con regulador táctil de tres intensidades y batería recargable USB-C de hasta 24 horas de autonomía.",
    material: "Aluminio anodizado cepillado y difusor acrílico",
    origin: "Objetos de Estudio",
    category_id: "cat-objetos",
    price_cents: 36000,
    compare_at_cents: null,
    image_url: "/images/prod-lampara-basalto.jpg",
    image_alt: "Lámpara portátil de aluminio cepillado con luz cálida",
    badge: "Destacado",
    is_featured: true,
    sort_order: 4,
    created_at: "2026-10-16T12:00:00Z",
  },
  {
    id: "prod-polera-crudo",
    slug: "polera-boxy-crudo",
    name: "Polera Boxy Crudo",
    subtitle: "French Terry 460 g · Caída limpia",
    description:
      "Polera de cuello redondo en algodón peruano sin teñir, con puños acanalados firmes y costuras planas reforzadas.",
    material: "100% algodón Tangüis orgánico",
    origin: "Producción local · Perú",
    category_id: "cat-moda",
    price_cents: 24000,
    compare_at_cents: null,
    image_url: "/images/prod-polera-crudo.jpg",
    image_alt: "Polera boxy fit color crudo sobre fondo piedra",
    badge: null,
    is_featured: true,
    sort_order: 5,
    created_at: "2026-10-18T12:00:00Z",
  },
  {
    id: "prod-bota-vertice",
    slug: "bota-vertice-cuero",
    name: "Bota Vértice Cuero",
    subtitle: "Becerro mate · Suela lug liviana",
    description:
      "Botín Chelsea minimalista sin costuras frontales, elásticos laterales de alta recuperación y planta dentada ligera.",
    material: "Cuero vacuno plena flor y suela microcelular",
    origin: "Serie Calzado · Edición limitada",
    category_id: "cat-calzado",
    price_cents: 69000,
    compare_at_cents: null,
    image_url: "/images/prod-bota-vertice.jpg",
    image_alt: "Botín Chelsea negro mate con suela robusta de perfil",
    badge: "Últimos pares",
    is_featured: true,
    sort_order: 6,
    created_at: "2026-10-20T12:00:00Z",
  },
  {
    id: "prod-gafas-onix",
    slug: "gafas-onix-acetato",
    name: "Gafas Ónix Acetato",
    subtitle: "Acetato fresado · Filtro UV400",
    description:
      "Montura escultórica de 8 mm tallada a mano en acetato negro mate con bisagras de cinco barriles y lunas minerales suavemente ahumadas.",
    material: "Acetato vegetal de alta densidad",
    origin: "Óptica Curada",
    category_id: "cat-accesorios",
    price_cents: 21000,
    compare_at_cents: 24500,
    image_url: "/images/prod-gafas-onix.jpg",
    image_alt: "Lentes de sol negros mate en acetato grueso",
    badge: null,
    is_featured: true,
    sort_order: 7,
    created_at: "2026-10-22T12:00:00Z",
  },
  {
    id: "prod-vaso-ceramica",
    slug: "vasija-ceramica-ahumada",
    name: "Vasija Cerámica Ahumada",
    subtitle: "Gres torneado · Esmalte mineral",
    description:
      "Set de garrafa y vaso tallado en gres de alta temperatura con acabado exterior texturizado e interior esmaltado apto para agua o flores secas.",
    material: "Arcilla gres cocida a 1240 °C",
    origin: "Cerámica de Autor · Arequipa",
    category_id: "cat-objetos",
    price_cents: 16500,
    compare_at_cents: null,
    image_url: "/images/prod-vaso-ceramica.jpg",
    image_alt: "Garrafa y vaso de cerámica artesanal en arcilla y esmalte oscuro",
    badge: "Hecho a mano",
    is_featured: true,
    sort_order: 8,
    created_at: "2026-10-24T12:00:00Z",
  },
  {
    id: "prod-pulsera-eslabon",
    slug: "pulsera-cadena-cubana-7mm",
    name: "Pulsera Cadena Cubana 7 mm",
    subtitle: "Acero inoxidable 316L · Perímetro 21 cm",
    description:
      "Pulsera de eslabones cubanos biselados de 7 mm en acero inoxidable 316L pulido a espejo, con broche tipo mosquetón reforzado resistente al agua y al uso diario.",
    material: "Acero quirúrgico 316L hipoalergénico",
    origin: "Joyería Urbana · Edición Curada",
    category_id: "cat-accesorios",
    price_cents: 8900,
    compare_at_cents: 11000,
    image_url: "/images/prod-pulsera-eslabon.jpg",
    image_alt:
      "Pulsera de eslabón cubano plateado de 7 mm en acero inoxidable sobre piedra travertino",
    badge: "Nuevo ingreso",
    is_featured: true,
    sort_order: 9,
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
    category_id: "cat-accesorios",
    price_cents: 6900,
    compare_at_cents: 8500,
    image_url: "/images/prod-pulseras-furia-duo.jpg",
    image_alt:
      "Set de dos pulseras de cuentas negras con dijes blanco y negro y esferas luminosas celestes sobre piedra travertino",
    badge: "Set 2 piezas",
    is_featured: true,
    sort_order: 10,
    created_at: "2026-11-16T08:05:00Z",
  },
  // Runway Lookbook garments (shown in /lookbook & /producto/[slug], keeping 10 featured items on / and 2x5 /vitrina)
  {
    id: "prod-pantalon-grafito",
    slug: "pantalon-sastre-grafito",
    name: "Pantalón Sastre Grafito",
    subtitle: "Pinza frontal · Caída amplia en lana fría",
    description:
      "Pantalón sastre de tiro medio-alto con pinzas delanteras profundas, pierna recta amplia y tejido de lana fría respirable con caída arquitectónica.",
    material: "70% lana virgen peinada, 30% viscosa técnica",
    origin: "Sastrería de Estudio · Serie Runway",
    category_id: "cat-moda",
    price_cents: 26000,
    compare_at_cents: null,
    image_url: "/images/prod-pantalon-grafito.jpg",
    image_alt: "Pantalón sastre amplio color gris grafito con pinzas sobre fondo claro",
    badge: null,
    is_featured: false,
    sort_order: 11,
    created_at: "2026-11-16T09:00:00Z",
  },
  {
    id: "prod-denim-ceniza",
    slug: "denim-lavado-ceniza",
    name: "Denim Lavado Ceniza",
    subtitle: "Selvedge 13.5 oz · Corte recto relajado",
    description:
      "Jean de pierna amplia en denim de 13.5 oz con lavado enzimático ceniza de bajo impacto, remaches en níquel cepillado y bastilla limpia.",
    material: "100% algodón denim 13.5 oz",
    origin: "Denim Lab · Serie Runway",
    category_id: "cat-moda",
    price_cents: 29000,
    compare_at_cents: null,
    image_url: "/images/prod-denim-ceniza.jpg",
    image_alt: "Jean amplio en denim lavado color gris ceniza sobre fondo piedra",
    badge: null,
    is_featured: false,
    sort_order: 12,
    created_at: "2026-11-16T09:05:00Z",
  },
  {
    id: "prod-sobrecamisa-arena",
    slug: "sobrecamisa-lino-arena",
    name: "Sobrecamisa Lino Arena",
    subtitle: "Lino pesado 280 g · Bolsillos de parche",
    description:
      "Sobrecamisa versátil en lino europeo de alto gramaje con botones en cuerno natural, doble bolsillo pectoral y hombro ligeramente caído.",
    material: "100% lino lavado de alto gramaje",
    origin: "Edición Estudio · Serie Runway",
    category_id: "cat-moda",
    price_cents: 27000,
    compare_at_cents: null,
    image_url: "/images/prod-sobrecamisa-arena.jpg",
    image_alt: "Sobrecamisa de lino color arena con botones oscuros sobre fondo claro",
    badge: null,
    is_featured: false,
    sort_order: 13,
    created_at: "2026-11-16T09:10:00Z",
  },
  {
    id: "prod-chompa-terracota",
    slug: "chompa-tejida-terracota",
    name: "Chompa Tejida Terracota",
    subtitle: "Punto acanalado · Lana alpaca bebé",
    description:
      "Chompa de cuello redondo en tejido acanalado grueso con mezcla de alpaca bebé peruana y algodón orgánico. Calidez ligera y estructura firme en puños.",
    material: "60% alpaca bebé peruana, 40% algodón Pima",
    origin: "Tejido Arequipa · Serie Runway",
    category_id: "cat-moda",
    price_cents: 31000,
    compare_at_cents: null,
    image_url: "/images/prod-chompa-terracota.jpg",
    image_alt: "Chompa tejida color terracota en punto acanalado sobre fondo piedra",
    badge: "Alpaca Perú",
    is_featured: false,
    sort_order: 14,
    created_at: "2026-11-16T09:15:00Z",
  },
  {
    id: "prod-chompa-oliva",
    slug: "chompa-tejida-oliva",
    name: "Chompa Tejida Oliva",
    subtitle: "Punto trenzado · Lana merino y alpaca",
    description:
      "Suéter de punto trenzado arquitectónico en tono oliva profundo, tejido en galga 5 con caída boxy contemporánea y tacto suave.",
    material: "55% lana merino, 45% alpaca fina",
    origin: "Tejido Arequipa · Serie Runway",
    category_id: "cat-moda",
    price_cents: 29500,
    compare_at_cents: null,
    image_url: "/images/prod-chompa-oliva.jpg",
    image_alt: "Chompa tejida con trenzas en verde oliva profundo sobre fondo claro",
    badge: null,
    is_featured: false,
    sort_order: 15,
    created_at: "2026-11-16T09:20:00Z",
  },
  {
    id: "prod-pantalon-cargo",
    slug: "pantalon-cargo-onix",
    name: "Pantalón Cargo Ónix",
    subtitle: "Ripstop técnico · Bolsillos fuelle ocultos",
    description:
      "Pantalón cargo de silueta amplia confeccionado en ripstop de algodón con tratamiento repelente al agua y bolsillos laterales integrados sin volumen excesivo.",
    material: "100% algodón ripstop 310 g/m²",
    origin: "Serie Urbana · Runway",
    category_id: "cat-moda",
    price_cents: 25000,
    compare_at_cents: null,
    image_url: "/images/prod-pantalon-cargo.jpg",
    image_alt: "Pantalón cargo ancho en tono ónix carbón sobre fondo claro",
    badge: null,
    is_featured: false,
    sort_order: 16,
    created_at: "2026-11-16T09:25:00Z",
  },
];

export const MOCK_VARIANTS: ProductVariantRow[] = [
  // Chaqueta Monolito
  { id: "var-chaq-s", product_id: "prod-chaqueta-monolito", sku: "DN-CHQ-01S", label: "S", color_name: "Carbón", color_hex: "#262628", stock: 4, is_default: false },
  { id: "var-chaq-m", product_id: "prod-chaqueta-monolito", sku: "DN-CHQ-01M", label: "M", color_name: "Carbón", color_hex: "#262628", stock: 7, is_default: true },
  { id: "var-chaq-l", product_id: "prod-chaqueta-monolito", sku: "DN-CHQ-01L", label: "L", color_name: "Carbón", color_hex: "#262628", stock: 3, is_default: false },

  // Runner Arena
  { id: "var-run-40", product_id: "prod-runner-arena", sku: "DN-RUN-40", label: "40", color_name: "Arena", color_hex: "#C5B49A", stock: 3, is_default: false },
  { id: "var-run-41", product_id: "prod-runner-arena", sku: "DN-RUN-41", label: "41", color_name: "Arena", color_hex: "#C5B49A", stock: 5, is_default: true },
  { id: "var-run-42", product_id: "prod-runner-arena", sku: "DN-RUN-42", label: "42", color_name: "Arena", color_hex: "#C5B49A", stock: 4, is_default: false },
  { id: "var-run-43", product_id: "prod-runner-arena", sku: "DN-RUN-43", label: "43", color_name: "Arena", color_hex: "#C5B49A", stock: 2, is_default: false },

  // Bolso Lino
  { id: "var-bol-u", product_id: "prod-bolso-lino", sku: "DN-BLS-01", label: "Única", color_name: "Lino / Silla", color_hex: "#D7CFC0", stock: 9, is_default: true },
  { id: "var-bol-n", product_id: "prod-bolso-lino", sku: "DN-BLS-02", label: "Única", color_name: "Obsidiana", color_hex: "#1C1C1E", stock: 5, is_default: false },

  // Lampara Basalto
  { id: "var-lam-p", product_id: "prod-lampara-basalto", sku: "DN-LMP-01", label: "Plata cepillada", color_name: "Aluminio", color_hex: "#A8A7A3", stock: 6, is_default: true },
  { id: "var-lam-b", product_id: "prod-lampara-basalto", sku: "DN-LMP-02", label: "Basalto oscuro", color_name: "Basalto", color_hex: "#2D2C2A", stock: 4, is_default: false },

  // Polera Crudo
  { id: "var-pol-s", product_id: "prod-polera-crudo", sku: "DN-POL-S", label: "S", color_name: "Crudo", color_hex: "#ECE7DD", stock: 6, is_default: false },
  { id: "var-pol-m", product_id: "prod-polera-crudo", sku: "DN-POL-M", label: "M", color_name: "Crudo", color_hex: "#ECE7DD", stock: 8, is_default: true },
  { id: "var-pol-l", product_id: "prod-polera-crudo", sku: "DN-POL-L", label: "L", color_name: "Crudo", color_hex: "#ECE7DD", stock: 5, is_default: false },

  // Bota Vertice
  { id: "var-bot-40", product_id: "prod-bota-vertice", sku: "DN-BOT-40", label: "40", color_name: "Ónix", color_hex: "#18181A", stock: 2, is_default: false },
  { id: "var-bot-41", product_id: "prod-bota-vertice", sku: "DN-BOT-41", label: "41", color_name: "Ónix", color_hex: "#18181A", stock: 3, is_default: true },
  { id: "var-bot-42", product_id: "prod-bota-vertice", sku: "DN-BOT-42", label: "42", color_name: "Ónix", color_hex: "#18181A", stock: 2, is_default: false },

  // Gafas Onix
  { id: "var-gaf-u", product_id: "prod-gafas-onix", sku: "DN-GAF-01", label: "Ónix / Ámbar", color_name: "Ónix", color_hex: "#1B1B1D", stock: 11, is_default: true },

  // Vasija Ceramica
  { id: "var-vas-u", product_id: "prod-vaso-ceramica", sku: "DN-CER-01", label: "Set 2 pzas", color_name: "Gres ahumado", color_hex: "#8A6D57", stock: 5, is_default: true },

  // Pulsera Cadena Cubana 7mm
  { id: "var-pul-cub-19", product_id: "prod-pulsera-eslabon", sku: "DN-PUL-19", label: "19 cm · 7 mm", color_name: "Acero pulido", color_hex: "#C8CCD0", stock: 6, is_default: false },
  { id: "var-pul-cub-21", product_id: "prod-pulsera-eslabon", sku: "DN-PUL-21", label: "21 cm · 7 mm", color_name: "Acero pulido", color_hex: "#C8CCD0", stock: 9, is_default: true },

  // Set Duo Nocturno Luminoso
  { id: "var-duo-set", product_id: "prod-pulseras-furia-duo", sku: "DN-DUO-01", label: "Set completo (2 pzas)", color_name: "Ónix / Cian", color_hex: "#1BB8F0", stock: 10, is_default: true },
  { id: "var-duo-regalo", product_id: "prod-pulseras-furia-duo", sku: "DN-DUO-02", label: "Set + Estuche regalo", color_name: "Ónix / Cian", color_hex: "#18181A", stock: 4, is_default: false },

  // Pantalon Sastre Grafito
  { id: "var-pgraf-s", product_id: "prod-pantalon-grafito", sku: "DN-PGR-S", label: "S", color_name: "Grafito", color_hex: "#2B2C2F", stock: 5, is_default: false },
  { id: "var-pgraf-m", product_id: "prod-pantalon-grafito", sku: "DN-PGR-M", label: "M", color_name: "Grafito", color_hex: "#2B2C2F", stock: 8, is_default: true },
  { id: "var-pgraf-l", product_id: "prod-pantalon-grafito", sku: "DN-PGR-L", label: "L", color_name: "Grafito", color_hex: "#2B2C2F", stock: 6, is_default: false },
  { id: "var-pgraf-xl", product_id: "prod-pantalon-grafito", sku: "DN-PGR-XL", label: "XL", color_name: "Grafito", color_hex: "#2B2C2F", stock: 3, is_default: false },

  // Denim Lavado Ceniza
  { id: "var-den-s", product_id: "prod-denim-ceniza", sku: "DN-DEN-S", label: "S", color_name: "Ceniza", color_hex: "#6F7883", stock: 4, is_default: false },
  { id: "var-den-m", product_id: "prod-denim-ceniza", sku: "DN-DEN-M", label: "M", color_name: "Ceniza", color_hex: "#6F7883", stock: 7, is_default: true },
  { id: "var-den-l", product_id: "prod-denim-ceniza", sku: "DN-DEN-L", label: "L", color_name: "Ceniza", color_hex: "#6F7883", stock: 5, is_default: false },
  { id: "var-den-xl", product_id: "prod-denim-ceniza", sku: "DN-DEN-XL", label: "XL", color_name: "Ceniza", color_hex: "#6F7883", stock: 3, is_default: false },

  // Sobrecamisa Lino Arena
  { id: "var-sob-s", product_id: "prod-sobrecamisa-arena", sku: "DN-SOB-S", label: "S", color_name: "Arena", color_hex: "#D5C8B2", stock: 4, is_default: false },
  { id: "var-sob-m", product_id: "prod-sobrecamisa-arena", sku: "DN-SOB-M", label: "M", color_name: "Arena", color_hex: "#D5C8B2", stock: 6, is_default: true },
  { id: "var-sob-l", product_id: "prod-sobrecamisa-arena", sku: "DN-SOB-L", label: "L", color_name: "Arena", color_hex: "#D5C8B2", stock: 5, is_default: false },

  // Chompa Tejida Terracota
  { id: "var-cter-s", product_id: "prod-chompa-terracota", sku: "DN-CTR-S", label: "S", color_name: "Terracota", color_hex: "#7A341E", stock: 3, is_default: false },
  { id: "var-cter-m", product_id: "prod-chompa-terracota", sku: "DN-CTR-M", label: "M", color_name: "Terracota", color_hex: "#7A341E", stock: 6, is_default: true },
  { id: "var-cter-l", product_id: "prod-chompa-terracota", sku: "DN-CTR-L", label: "L", color_name: "Terracota", color_hex: "#7A341E", stock: 4, is_default: false },
  { id: "var-cter-xl", product_id: "prod-chompa-terracota", sku: "DN-CTR-XL", label: "XL", color_name: "Terracota", color_hex: "#7A341E", stock: 2, is_default: false },

  // Chompa Tejida Oliva
  { id: "var-coli-s", product_id: "prod-chompa-oliva", sku: "DN-COL-S", label: "S", color_name: "Oliva", color_hex: "#464F38", stock: 4, is_default: false },
  { id: "var-coli-m", product_id: "prod-chompa-oliva", sku: "DN-COL-M", label: "M", color_name: "Oliva", color_hex: "#464F38", stock: 6, is_default: true },
  { id: "var-coli-l", product_id: "prod-chompa-oliva", sku: "DN-COL-L", label: "L", color_name: "Oliva", color_hex: "#464F38", stock: 4, is_default: false },
  { id: "var-coli-xl", product_id: "prod-chompa-oliva", sku: "DN-COL-XL", label: "XL", color_name: "Oliva", color_hex: "#464F38", stock: 2, is_default: false },

  // Pantalon Cargo Onix
  { id: "var-pcar-s", product_id: "prod-pantalon-cargo", sku: "DN-PCR-S", label: "S", color_name: "Ónix", color_hex: "#232120", stock: 5, is_default: false },
  { id: "var-pcar-m", product_id: "prod-pantalon-cargo", sku: "DN-PCR-M", label: "M", color_name: "Ónix", color_hex: "#232120", stock: 7, is_default: true },
  { id: "var-pcar-l", product_id: "prod-pantalon-cargo", sku: "DN-PCR-L", label: "L", color_name: "Ónix", color_hex: "#232120", stock: 5, is_default: false },
  { id: "var-pcar-xl", product_id: "prod-pantalon-cargo", sku: "DN-PCR-XL", label: "XL", color_name: "Ónix", color_hex: "#232120", stock: 3, is_default: false },
];

export const MOCK_PRODUCT_IMAGES: ProductImageRow[] = [
  // Chaqueta Monolito Twill (frontal, detalle 3/4 y puesta en estudio)
  { id: "img-chaq-1", product_id: "prod-chaqueta-monolito", variant_id: null, image_url: "/images/prod-chaqueta-monolito.jpg", image_alt: "Chaqueta Monolito Twill en tono carbón sobre fondo piedra", caption: "Vista frontal", sort_order: 1 },
  { id: "img-chaq-2", product_id: "prod-chaqueta-monolito", variant_id: null, image_url: "/images/prod-chaqueta-monolito-detalle.jpg", image_alt: "Chaqueta Monolito Twill vista tres cuartos con detalle de bolsillos y sarga 420 g/m²", caption: "Detalle 3/4 · Sarga 420 g/m²", sort_order: 2 },
  { id: "img-chaq-3", product_id: "prod-chaqueta-monolito", variant_id: null, image_url: "/images/runway-look-01.jpg", image_alt: "Chaqueta Monolito Twill puesta en look completo sastrería nocturna", caption: "En lookbook · Sastrería", sort_order: 3 },

  // Zapatilla Runner Arena
  { id: "img-run-1", product_id: "prod-runner-arena", variant_id: null, image_url: "/images/prod-runner-arena.jpg", image_alt: "Zapatilla Runner Arena de gamuza beige y malla gris vista lateral", caption: "Perfil lateral", sort_order: 1 },
  { id: "img-run-2", product_id: "prod-runner-arena", variant_id: null, image_url: "/images/prod-runner-arena-angulo.jpg", image_alt: "Zapatilla Runner Arena vista tres cuartos trasera mostrando estabilizador terracota y suela", caption: "Ángulo talón y suela", sort_order: 2 },

  // Bolso Lino & Cuero
  { id: "img-bol-1", product_id: "prod-bolso-lino", variant_id: "var-bol-u", image_url: "/images/prod-bolso-lino.jpg", image_alt: "Bolso estructurado de lino crudo con correas de cuero oscuro", caption: "Lino / Silla", sort_order: 1 },
  { id: "img-bol-2", product_id: "prod-bolso-lino", variant_id: null, image_url: "/images/prod-bolso-lino-detalle.jpg", image_alt: "Interior abierto del Bolso Lino & Cuero con compartimento acolchado para laptop de 14 pulgadas", caption: "Interior · Laptop 14\"", sort_order: 2 },
  { id: "img-bol-3", product_id: "prod-bolso-lino", variant_id: "var-bol-n", image_url: "/images/prod-bolso-lino-obsidiana.jpg", image_alt: "Bolso Lino & Cuero en variante Obsidiana de lona negra mate y correas negras", caption: "Variante Obsidiana", sort_order: 3 },

  // Lámpara Basalto Portátil
  { id: "img-lam-1", product_id: "prod-lampara-basalto", variant_id: "var-lam-p", image_url: "/images/prod-lampara-basalto.jpg", image_alt: "Lámpara portátil de aluminio cepillado con luz cálida 2700K", caption: "Plata cepillada", sort_order: 1 },
  { id: "img-lam-2", product_id: "prod-lampara-basalto", variant_id: "var-lam-b", image_url: "/images/prod-lampara-basalto-oscuro.jpg", image_alt: "Lámpara Basalto Portátil en acabado anodizado negro mate Basalto oscuro", caption: "Basalto oscuro", sort_order: 2 },
  { id: "img-lam-3", product_id: "prod-lampara-basalto", variant_id: null, image_url: "/images/hero-look-02.jpg", image_alt: "Lámpara Basalto Portátil ambientada sobre mesa de piedra basalto en estudio", caption: "En mesa de estudio", sort_order: 3 },

  // Polera Boxy Crudo
  { id: "img-pol-1", product_id: "prod-polera-crudo", variant_id: null, image_url: "/images/prod-polera-crudo.jpg", image_alt: "Polera boxy fit color crudo sobre fondo piedra", caption: "Vista estudio", sort_order: 1 },
  { id: "img-pol-2", product_id: "prod-polera-crudo", variant_id: null, image_url: "/images/runway-look-02-pulsera.jpg", image_alt: "Polera Boxy Crudo puesta en look de estudio combinado con denim lavado", caption: "Calce puesto · Look 02", sort_order: 2 },
  { id: "img-pol-3", product_id: "prod-polera-crudo", variant_id: null, image_url: "/images/hero-stand-perchero.jpg", image_alt: "Polera Boxy Crudo exhibida junto a Chaqueta Monolito en perchero de estudio", caption: "En perchero", sort_order: 3 },

  // Bota Vértice Cuero
  { id: "img-bot-1", product_id: "prod-bota-vertice", variant_id: null, image_url: "/images/prod-bota-vertice.jpg", image_alt: "Botín Chelsea negro mate con suela robusta de perfil", caption: "Perfil lateral", sort_order: 1 },
  { id: "img-bot-2", product_id: "prod-bota-vertice", variant_id: null, image_url: "/images/prod-bota-vertice-angulo.jpg", image_alt: "Par de Botas Vértice Cuero en ángulo tres cuartos trasero mostrando talón y suela dentada", caption: "Par · Ángulo 3/4 y suela", sort_order: 2 },

  // Gafas Ónix Acetato
  { id: "img-gaf-1", product_id: "prod-gafas-onix", variant_id: null, image_url: "/images/prod-gafas-onix.jpg", image_alt: "Lentes de sol negros mate en acetato grueso", caption: "Vista estudio", sort_order: 1 },
  { id: "img-gaf-2", product_id: "prod-gafas-onix", variant_id: null, image_url: "/images/prod-gafas-onix-rostro.jpg", image_alt: "Gafas Ónix Acetato puestas sobre rostro en primer plano con luz natural de estudio", caption: "Puestas en rostro", sort_order: 2 },
  { id: "img-gaf-3", product_id: "prod-gafas-onix", variant_id: null, image_url: "/images/hero-look-02.jpg", image_alt: "Gafas Ónix Acetato exhibidas sobre mesa de basalto junto a lámpara de estudio", caption: "En mesa basalto", sort_order: 3 },

  // Vasija Cerámica Ahumada
  { id: "img-vas-1", product_id: "prod-vaso-ceramica", variant_id: null, image_url: "/images/prod-vaso-ceramica.jpg", image_alt: "Garrafa y vaso de cerámica artesanal en arcilla y esmalte oscuro", caption: "Set 2 piezas", sort_order: 1 },
  { id: "img-vas-2", product_id: "prod-vaso-ceramica", variant_id: null, image_url: "/images/hero-look-02.jpg", image_alt: "Vasija Cerámica Ahumada ambientada sobre mesa de estudio en piedra basalto", caption: "Ambientación en estudio", sort_order: 2 },

  // Pulsera Cadena Cubana 7 mm (estudio, en muñeca de persona y en caja regalo)
  { id: "img-pul-1", product_id: "prod-pulsera-eslabon", variant_id: null, image_url: "/images/prod-pulsera-eslabon.jpg", image_alt: "Pulsera de eslabón cubano plateado de 7 mm en acero inoxidable sobre piedra travertino", caption: "Vista estudio", sort_order: 1 },
  { id: "img-pul-2", product_id: "prod-pulsera-eslabon", variant_id: null, image_url: "/images/prod-pulsera-eslabon-muneca.jpg", image_alt: "Pulsera Cadena Cubana 7 mm puesta en la muñeca de una persona junto a puño de camisa cruda", caption: "En muñeca", sort_order: 2 },
  { id: "img-pul-3", product_id: "prod-pulsera-eslabon", variant_id: null, image_url: "/images/prod-pulsera-eslabon-caja.jpg", image_alt: "Pulsera Cadena Cubana 7 mm presentada dentro de su estuche rígido negro mate", caption: "En caja rígida", sort_order: 3 },
  { id: "img-pul-4", product_id: "prod-pulsera-eslabon", variant_id: null, image_url: "/images/runway-look-02-pulsera.jpg", image_alt: "Pulsera Cadena Cubana 7 mm estilizada en Look 02 Apertura de Galería", caption: "Calce puesto · Look 02", sort_order: 4 },

  // Set Dúo Nocturno Luminoso (set 2 piezas, en muñecas de dos personas, con estuche y brillo nocturno)
  { id: "img-duo-1", product_id: "prod-pulseras-furia-duo", variant_id: "var-duo-set", image_url: "/images/prod-pulseras-furia-duo.jpg", image_alt: "Set de dos pulseras de cuentas negras con dijes blanco y negro y esferas luminosas celestes", caption: "Set 2 piezas", sort_order: 1 },
  { id: "img-duo-2", product_id: "prod-pulseras-furia-duo", variant_id: null, image_url: "/images/prod-pulseras-furia-pareja.jpg", image_alt: "Set Dúo Nocturno Luminoso puesto en las muñecas de dos personas tomadas de la mano sobre piedra travertino", caption: "En muñecas de dos personas", sort_order: 2 },
  { id: "img-duo-3", product_id: "prod-pulseras-furia-duo", variant_id: "var-duo-regalo", image_url: "/images/prod-pulseras-furia-estuche.jpg", image_alt: "Set Dúo Nocturno Luminoso presentado dentro de su estuche rígido negro mate de regalo", caption: "En estuche regalo", sort_order: 3 },
  { id: "img-duo-4", product_id: "prod-pulseras-furia-duo", variant_id: null, image_url: "/images/prod-pulseras-furia-noche.jpg", image_alt: "Cuentas fotoluminiscentes del Set Dúo Nocturno brillando en cian sobre piedra oscura", caption: "Brillo en la oscuridad", sort_order: 4 },

  // Runway Garments
  { id: "img-pgraf-1", product_id: "prod-pantalon-grafito", variant_id: null, image_url: "/images/prod-pantalon-grafito.jpg", image_alt: "Pantalón sastre amplio color gris grafito con pinzas sobre fondo claro", caption: "Vista estudio", sort_order: 1 },
  { id: "img-pgraf-2", product_id: "prod-pantalon-grafito", variant_id: null, image_url: "/images/runway-look-01.jpg", image_alt: "Pantalón Sastre Grafito puesto en look de sastrería monocromática", caption: "Calce puesto · Look 01", sort_order: 2 },

  { id: "img-den-1", product_id: "prod-denim-ceniza", variant_id: null, image_url: "/images/prod-denim-ceniza.jpg", image_alt: "Jean amplio en denim lavado color gris ceniza sobre fondo piedra", caption: "Vista estudio", sort_order: 1 },
  { id: "img-den-2", product_id: "prod-denim-ceniza", variant_id: null, image_url: "/images/runway-look-02-pulsera.jpg", image_alt: "Denim Lavado Ceniza puesto en conjunto relajado de estudio", caption: "Calce puesto · Look 02", sort_order: 2 },

  { id: "img-sob-1", product_id: "prod-sobrecamisa-arena", variant_id: null, image_url: "/images/prod-sobrecamisa-arena.jpg", image_alt: "Sobrecamisa de lino color arena con botones oscuros sobre fondo claro", caption: "Vista estudio", sort_order: 1 },
  { id: "img-sob-2", product_id: "prod-sobrecamisa-arena", variant_id: null, image_url: "/images/runway-look-03.jpg", image_alt: "Sobrecamisa Lino Arena puesta sobre pantalón sastre grafito", caption: "Calce puesto · Look 03", sort_order: 2 },

  { id: "img-cter-1", product_id: "prod-chompa-terracota", variant_id: null, image_url: "/images/prod-chompa-terracota.jpg", image_alt: "Chompa tejida color terracota en punto acanalado sobre fondo piedra", caption: "Vista estudio", sort_order: 1 },
  { id: "img-cter-2", product_id: "prod-chompa-terracota", variant_id: null, image_url: "/images/runway-look-04.jpg", image_alt: "Chompa Tejida Terracota puesta en look de tejido peruano", caption: "Calce puesto · Look 04", sort_order: 2 },

  { id: "img-coli-1", product_id: "prod-chompa-oliva", variant_id: null, image_url: "/images/prod-chompa-oliva.jpg", image_alt: "Chompa tejida con trenzas en verde oliva profundo sobre fondo claro", caption: "Vista estudio", sort_order: 1 },
  { id: "img-coli-2", product_id: "prod-chompa-oliva", variant_id: null, image_url: "/images/runway-look-05.jpg", image_alt: "Chompa Tejida Oliva puesta en capas urbanas sobre cargo ónix", caption: "Calce puesto · Look 05", sort_order: 2 },

  { id: "img-pcar-1", product_id: "prod-pantalon-cargo", variant_id: null, image_url: "/images/prod-pantalon-cargo.jpg", image_alt: "Pantalón cargo ancho en tono ónix carbón sobre fondo claro", caption: "Vista estudio", sort_order: 1 },
  { id: "img-pcar-2", product_id: "prod-pantalon-cargo", variant_id: null, image_url: "/images/runway-look-05.jpg", image_alt: "Pantalón Cargo Ónix puesto en conjunto urbano con punto trenzado", caption: "Calce puesto · Look 05", sort_order: 2 },
];

export const MOCK_HERO_LOOKS: HeroLook[] = [
  {
    id: "look-01",
    index_label: "01",
    title: "Look Monolito",
    headline: "Piezas curadas en vivo.",
    subcopy:
      "Moda de corte preciso, calzado técnico y accesorios curados con envíos a todo el Perú. Toca un marcador para inspeccionar cada pieza.",
    image_url: "/images/hero-look-01.jpg",
    image_alt:
      "Modelo con Chaqueta Monolito Twill, bolso cruzado oscuro y zapatillas Runner Arena",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "pin-1-chaqueta",
        number: 1,
        x_percent: 54,
        y_percent: 25,
        product_id: "prod-chaqueta-monolito",
        spot_label: "Sastrería superior",
      },
      {
        id: "pin-2-bolso",
        number: 2,
        x_percent: 45,
        y_percent: 46,
        product_id: "prod-bolso-lino",
        spot_label: "Marroquinería",
      },
      {
        id: "pin-3-runner",
        number: 3,
        x_percent: 57,
        y_percent: 90,
        product_id: "prod-runner-arena",
        spot_label: "Calzado técnico",
      },
    ],
  },
  {
    id: "stand-02",
    index_label: "02",
    title: "Stand Perchero",
    headline: "Prendas en su perchero.",
    subcopy:
      "Explora el conjunto colgado en estudio: chaqueta de sarga, polera boxy de algodón Tangüis y bolso de lino con cuero.",
    image_url: "/images/hero-stand-perchero.jpg",
    image_alt:
      "Stand metálico negro con Chaqueta Monolito Twill y Polera Boxy Crudo colgadas, más Bolso Lino y Cuero en repisa inferior",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "pin-stand-chaqueta",
        number: 1,
        x_percent: 38,
        y_percent: 38,
        product_id: "prod-chaqueta-monolito",
        spot_label: "Colgado · Chaqueta",
      },
      {
        id: "pin-stand-polera",
        number: 2,
        x_percent: 64,
        y_percent: 38,
        product_id: "prod-polera-crudo",
        spot_label: "Colgado · Polera",
      },
      {
        id: "pin-stand-bolso",
        number: 3,
        x_percent: 63,
        y_percent: 78,
        product_id: "prod-bolso-lino",
        spot_label: "Repisa · Bolso",
      },
    ],
  },
  {
    id: "stand-03",
    index_label: "03",
    title: "Mesa Basalto",
    headline: "Objetos con presencia.",
    subcopy:
      "Iluminación portátil en aluminio, óptica en acetato y cerámica de autor sobre piedra basalto. Selecciona cada objeto sobre la mesa.",
    image_url: "/images/hero-look-02.jpg",
    image_alt:
      "Lámpara Basalto, Gafas Ónix y Vasija Cerámica sobre pedestal de piedra oscura",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "pin-1-lampara",
        number: 1,
        x_percent: 22,
        y_percent: 35,
        product_id: "prod-lampara-basalto",
        spot_label: "Iluminación",
      },
      {
        id: "pin-2-gafas",
        number: 2,
        x_percent: 48,
        y_percent: 71,
        product_id: "prod-gafas-onix",
        spot_label: "Óptica",
      },
      {
        id: "pin-3-vasija",
        number: 3,
        x_percent: 79,
        y_percent: 56,
        product_id: "prod-vaso-ceramica",
        spot_label: "Cerámica",
      },
    ],
  },
];

export const MOCK_RUNWAY_LOOKS: HeroLook[] = [
  {
    id: "look-runway-01",
    index_label: "01",
    title: "Sastrería Nocturna",
    headline: "Sastrería monocromática.",
    subcopy:
      "Chaqueta boxy de sarga carbón, pantalón sastre en lana fría y botines Chelsea mate.",
    image_url: "/images/runway-look-01.png",
    image_alt:
      "Modelo de cuerpo entero con Chaqueta Monolito Twill, Pantalón Sastre Grafito y Bota Vértice Cuero sobre ciclorama claro",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "rw-1-chaqueta",
        number: 1,
        x_percent: 50,
        y_percent: 32,
        product_id: "prod-chaqueta-monolito",
        spot_label: "Sastrería superior",
      },
      {
        id: "rw-1-pantalon",
        number: 2,
        x_percent: 50,
        y_percent: 60,
        product_id: "prod-pantalon-grafito",
        spot_label: "Pantalón sastre",
      },
      {
        id: "rw-1-bota",
        number: 3,
        x_percent: 47,
        y_percent: 93,
        product_id: "prod-bota-vertice",
        spot_label: "Calzado cuero",
      },
    ],
  },
  {
    id: "look-runway-02",
    index_label: "02",
    title: "Apertura de Galería",
    headline: "Volumen relajado en estudio.",
    subcopy:
      "Algodón Tangüis en corte boxy combinado con denim lavado ceniza, pulsera de acero 7 mm y silueta runner.",
    image_url: "/images/runway-look-02-pulsera.png",
    image_alt:
      "Modelo de cuerpo entero con Polera Boxy Crudo, Denim Lavado Ceniza, Pulsera Cadena Cubana 7 mm y Zapatilla Runner Arena sobre ciclorama claro",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "rw-2-polera",
        number: 1,
        x_percent: 50,
        y_percent: 32,
        product_id: "prod-polera-crudo",
        spot_label: "Superior boxy",
      },
      {
        id: "rw-2-denim",
        number: 2,
        x_percent: 50,
        y_percent: 60,
        product_id: "prod-denim-ceniza",
        spot_label: "Denim amplio",
      },
      {
        id: "rw-2-runner",
        number: 3,
        x_percent: 47,
        y_percent: 93,
        product_id: "prod-runner-arena",
        spot_label: "Calzado técnico",
      },
      {
        id: "rw-2-pulsera",
        number: 4,
        x_percent: 24,
        y_percent: 52,
        product_id: "prod-pulsera-eslabon",
        spot_label: "Pulsera acero 7 mm",
      },
    ],
  },
  {
    id: "look-runway-03",
    index_label: "03",
    title: "Arena y Lino",
    headline: "Capas en lino natural.",
    subcopy:
      "Sobrecamisa en lino pesado tono arena sobre pantalón grafito de caída limpia.",
    image_url: "/images/runway-look-03.png",
    image_alt:
      "Modelo de cuerpo entero con Sobrecamisa Lino Arena, Pantalón Sastre Grafito y Zapatilla Runner Arena sobre ciclorama claro",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "rw-3-sobrecamisa",
        number: 1,
        x_percent: 50,
        y_percent: 32,
        product_id: "prod-sobrecamisa-arena",
        spot_label: "Sobrecamisa lino",
      },
      {
        id: "rw-3-pantalon",
        number: 2,
        x_percent: 50,
        y_percent: 60,
        product_id: "prod-pantalon-grafito",
        spot_label: "Pantalón sastre",
      },
      {
        id: "rw-3-runner",
        number: 3,
        x_percent: 47,
        y_percent: 93,
        product_id: "prod-runner-arena",
        spot_label: "Calzado técnico",
      },
    ],
  },
  {
    id: "look-runway-04",
    index_label: "04",
    title: "Tejido de Estudio",
    headline: "Tejido peruano en capas.",
    subcopy:
      "Chompa acanalada de alpaca bebé terracota, pantalón de pinza grafito y botines mate.",
    image_url: "/images/runway-look-04.png",
    image_alt:
      "Modelo de cuerpo entero con Chompa Tejida Terracota, Pantalón Sastre Grafito y Bota Vértice Cuero sobre ciclorama claro",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "rw-4-chompa",
        number: 1,
        x_percent: 50,
        y_percent: 32,
        product_id: "prod-chompa-terracota",
        spot_label: "Tejido alpaca",
      },
      {
        id: "rw-4-pantalon",
        number: 2,
        x_percent: 50,
        y_percent: 60,
        product_id: "prod-pantalon-grafito",
        spot_label: "Pantalón sastre",
      },
      {
        id: "rw-4-bota",
        number: 3,
        x_percent: 47,
        y_percent: 93,
        product_id: "prod-bota-vertice",
        spot_label: "Calzado cuero",
      },
    ],
  },
  {
    id: "look-runway-05",
    index_label: "05",
    title: "Capas Urbanas",
    headline: "Textura orgánica y ripstop.",
    subcopy:
      "Punto trenzado en oliva profundo sobre pantalón cargo ónix y runner de gamuza.",
    image_url: "/images/runway-look-05.png",
    image_alt:
      "Modelo de cuerpo entero con Chompa Tejida Oliva, Pantalón Cargo Ónix y Zapatilla Runner Arena sobre ciclorama claro",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "rw-5-oliva",
        number: 1,
        x_percent: 50,
        y_percent: 32,
        product_id: "prod-chompa-oliva",
        spot_label: "Punto trenzado",
      },
      {
        id: "rw-5-cargo",
        number: 2,
        x_percent: 50,
        y_percent: 60,
        product_id: "prod-pantalon-cargo",
        spot_label: "Cargo ripstop",
      },
      {
        id: "rw-5-runner",
        number: 3,
        x_percent: 47,
        y_percent: 93,
        product_id: "prod-runner-arena",
        spot_label: "Calzado técnico",
      },
    ],
  },
  {
    id: "look-runway-06",
    index_label: "06",
    title: "Monocromo Crudo",
    headline: "Neutros de estudio.",
    subcopy:
      "Polera cruda de alto gramaje, denim lavado ceniza y zapatillas en gamuza arena.",
    image_url: "/images/runway-look-06.png",
    image_alt:
      "Modelo de cuerpo entero con Polera Boxy Crudo, Denim Lavado Ceniza y Zapatilla Runner Arena sobre ciclorama claro",
    bundle_discount_percent: 10,
    pins: [
      {
        id: "rw-6-polera",
        number: 1,
        x_percent: 50,
        y_percent: 32,
        product_id: "prod-polera-crudo",
        spot_label: "French Terry 460 g",
      },
      {
        id: "rw-6-denim",
        number: 2,
        x_percent: 50,
        y_percent: 60,
        product_id: "prod-denim-ceniza",
        spot_label: "Denim amplio",
      },
      {
        id: "rw-6-runner",
        number: 3,
        x_percent: 47,
        y_percent: 93,
        product_id: "prod-runner-arena",
        spot_label: "Calzado técnico",
      },
    ],
  },
];
