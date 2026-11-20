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
  // Nuevos ingresos multicategoría (Accesorios / Joyería y Objetos / Regalos / Tech / Juegos)
  {
    id: "prod-set-cruz-acero",
    slug: "set-joyeria-cruz-acero-inoxidable",
    name: "Set Joyería Cruz Acero Inoxidable",
    subtitle: "Collar cuerda + dije cruz + pulsera + anillo",
    description:
      "Conjunto minimalista de 4 piezas coordinadas en acero inoxidable plateado: cadena de cuerda trenzada con dije de cruz lisa, pulsera a juego y anillo pulido resistente al uso diario.",
    material: "Acero inoxidable 316L plateado hipoalergénico",
    origin: "Joyería Urbana · Set Completo",
    category_id: "cat-accesorios",
    price_cents: 4500,
    compare_at_cents: 5900,
    image_url: "/images/prod-set-cruz-acero.jpg",
    image_alt:
      "Set de joyería plateado con collar de cadena trenzada, dije de cruz, pulsera y anillo en acero inoxidable",
    badge: "Set 4 piezas",
    is_featured: false,
    sort_order: 17,
    created_at: "2026-11-20T10:00:00Z",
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
    category_id: "cat-objetos",
    price_cents: 3500,
    compare_at_cents: 4500,
    image_url: "/images/prod-juego-michi-madera.jpg",
    image_alt:
      "Juego Montessori de madera natural tipo Michi con fichas X celestes y O blancas",
    badge: "Montessori",
    is_featured: false,
    sort_order: 18,
    created_at: "2026-11-20T10:05:00Z",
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
    category_id: "cat-accesorios",
    price_cents: 3900,
    compare_at_cents: 4900,
    image_url: "/images/prod-pulseras-magneticas-corazon.jpg",
    image_alt:
      "Par de pulseras de cadena cubana plateada unidas en el centro por un dije de corazón magnético",
    badge: "Dúo magnético",
    is_featured: false,
    sort_order: 19,
    created_at: "2026-11-20T10:10:00Z",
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
    category_id: "cat-objetos",
    price_cents: 9500,
    compare_at_cents: 12000,
    image_url: "/images/prod-koala-respiracion-luz.jpg",
    image_alt:
      "Peluche de koala gris suave sentado con luz cálida ámbar encendida en su barriga",
    badge: "Regalo viral",
    is_featured: false,
    sort_order: 20,
    created_at: "2026-11-20T10:15:00Z",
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
    category_id: "cat-objetos",
    price_cents: 4200,
    compare_at_cents: 5500,
    image_url: "/images/prod-caja-musical-madera.jpg",
    image_alt:
      "Caja de música de madera con grabado floral vintage abierta mostrando el mecanismo metálico a manivela",
    badge: "Sin pilas",
    is_featured: false,
    sort_order: 21,
    created_at: "2026-11-20T10:20:00Z",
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
    category_id: "cat-accesorios",
    price_cents: 3200,
    compare_at_cents: 4200,
    image_url: "/images/prod-llaveros-arana-pareja.jpg",
    image_alt:
      "Par de llaveros de figuras tipo bloque araña blanco/rosa y negro/rojo con placas corazón en argollas metálicas",
    badge: "Set 2 piezas",
    is_featured: false,
    sort_order: 22,
    created_at: "2026-11-20T10:25:00Z",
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
    category_id: "cat-accesorios",
    price_cents: 2500,
    compare_at_cents: 3500,
    image_url: "/images/prod-collar-mariposa-luminosa.jpg",
    image_alt:
      "Collar fino plateado con dije de mariposa luminosa brillando en azul cian",
    badge: "Brilla en oscuridad",
    is_featured: false,
    sort_order: 23,
    created_at: "2026-11-20T10:30:00Z",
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
    category_id: "cat-accesorios",
    price_cents: 2400,
    compare_at_cents: 3200,
    image_url: "/images/prod-anillos-arana-pareja.jpg",
    image_alt:
      "Par de anillos abiertos ajustables plateados con diseño calado y relieve de araña",
    badge: "Ajustable",
    is_featured: false,
    sort_order: 24,
    created_at: "2026-11-20T10:35:00Z",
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
    category_id: "cat-accesorios",
    price_cents: 2900,
    compare_at_cents: 3900,
    image_url: "/images/prod-cadena-cuerda-torcida.jpg",
    image_alt:
      "Cadenas de cuerda torcida plateadas en varios grosores sobre fondo oscuro",
    badge: "Resistente al agua",
    is_featured: false,
    sort_order: 25,
    created_at: "2026-11-20T10:40:00Z",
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
    category_id: "cat-objetos",
    price_cents: 2800,
    compare_at_cents: 3600,
    image_url: "/images/prod-bloques-bricks-heroes.jpg",
    image_alt:
      "Figuras armables de microbloques estilo píxel de héroes coleccionables",
    badge: "Armable",
    is_featured: false,
    sort_order: 26,
    created_at: "2026-11-20T10:45:00Z",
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
    category_id: "cat-objetos",
    price_cents: 3800,
    compare_at_cents: 4900,
    image_url: "/images/prod-juego-cartas-conoces.jpg",
    image_alt:
      "Caja azul del juego de cartas en español ¿Qué Tan Bien Me Conoces?",
    badge: "En español",
    is_featured: false,
    sort_order: 27,
    created_at: "2026-11-20T10:50:00Z",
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
    category_id: "cat-objetos",
    price_cents: 4900,
    compare_at_cents: 6900,
    image_url: "/images/prod-auriculares-bt53.jpg",
    image_alt:
      "Auriculares inalámbricos blancos con estuche de carga abierto sobre superficie clara",
    badge: "Bluetooth 5.3",
    is_featured: false,
    sort_order: 28,
    created_at: "2026-11-20T10:55:00Z",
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
    category_id: "cat-accesorios",
    price_cents: 3400,
    compare_at_cents: 4500,
    image_url: "/images/prod-cadena-cubana-collar.jpg",
    image_alt:
      "Tres collares de cadena cubana plateada en grosores de 3, 5 y 7 mm sobre fondo oscuro",
    badge: "Multi-medida",
    is_featured: false,
    sort_order: 29,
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
    category_id: "cat-objetos",
    price_cents: 4800,
    compare_at_cents: 6200,
    image_url: "/images/prod-peluche-ternero-highland.jpg",
    image_alt:
      "Peluche de ternero West Highland color beige sentado sobre fondo blanco",
    badge: "Nuevo ingreso",
    is_featured: false,
    sort_order: 30,
    created_at: "2026-11-20T11:05:00Z",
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
    category_id: "cat-objetos",
    price_cents: 3200,
    compare_at_cents: 4200,
    image_url: "/images/prod-bombilla-led-rgb.jpg",
    image_alt:
      "Bombilla LED inteligente E27 RGB iluminada junto a interfaz de control en celular",
    badge: "Smart WiFi",
    is_featured: false,
    sort_order: 31,
    created_at: "2026-11-20T11:10:00Z",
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

  // Nuevos ingresos multicategoría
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
