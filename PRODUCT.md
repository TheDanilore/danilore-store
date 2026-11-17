# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, Motion (Framer Motion), Lucide Icons, `next/image`. Mock data structured for upcoming Supabase integration.

## Users

Compradores digitales en Perú interesados en diseño contemporáneo, moda, calzado, accesorios y objetos de diseño curados. Navegan tanto desde móvil (pantallas táctiles) como desde escritorio, buscando descubrir piezas destacadas con rapidez y fluidez.

## Product Purpose

Tienda online moderna (Concept Store multimarca) llamada **Danilore Store** orientada a exhibir y vender una selección curada de productos de Moda, Calzado, Accesorios y Objetos de diseño en español (ES) y moneda Soles peruanos (`S/` PEN). En Fase 1, la página principal permite explorar el escaparate principal, filtrar por categorías e interactuar con los productos destacados y el estado del carrito.

## Positioning

Concept store multimarca enfocada en curaduría editorial y experiencia de compra táctil y fluida de alto rendimiento (60fps en móvil y desktop), combinando exploración visual de productos con estructura de datos lista para conectar a Supabase.

## Operating Context

- Idioma: Español (ES).
- Moneda: Soles peruanos (`S/` PEN).
- Uso multidispositivo: navegación táctil en smartphones y navegación con cursor/teclado en escritorio.
- Fase 1 centrada exclusivamente en la Página Principal (`/`): barra de navegación minimalista con contador de carrito, hero principal animado, barra de categorías y grilla de productos destacados con microinteracciones.

## Capabilities and Constraints

- Animaciones estrictamente limitadas a propiedades aceleradas por GPU (`transform` y `opacity`).
- Imágenes servidas con `next/image` optimizado.
- Desactivación automática de efectos pesados o dependientes de hover/parallax complejo en pantallas táctiles y bajo `prefers-reduced-motion`.
- Datos mock realistas y tipados (productos, categorías, variantes/tallas, stock, slugs, precios en PEN) diseñados con esquema relacional compatible con tablas de Supabase (`categories`, `products`, `product_variants`).
- Alcance Fase 1: únicamente Página Principal (sin flujo completo de checkout, autenticación ni panel admin todavía).
- Indeciso / pendiente para fases posteriores: pasarela de pagos local (Culqi/MercadoPago/Yape), reglas de envío por distrito/provincia, y esquema definitivo de tablas en Supabase.

## Brand Commitments

- Nombre de marca: **Danilore Store** (`danilore-store`).
- Referencias visuales y de movimiento vinculantes (4 videos de estudio provistos por el usuario): editorial lookbook con hotspots interactivos y drawer lateral, vitrina de piezas con iluminación focal y vista de detalle fluida, transiciones coreografiadas limpias de producto en hero, y presentación escultórica de alto contraste con foco en el objeto.

## Evidence on Hand

- 4 videos de referencia de movimiento y escaparate e-commerce provistos en la sesión.
- No hay assets de catálogo reales provistos aún; los productos e imágenes en Fase 1 son datos mock ilustrativos y representativos hasta conectar el catálogo real en Supabase.

## Product Principles

1. **Rendimiento como criterio de diseño:** Toda transición y microinteracción se restringe a `transform` y `opacity` y se adapta a dispositivos táctiles para mantener fluidez nativa.
2. **El producto protagoniza el espacio:** La interfaz enmarca las piezas con aire, claridad tipográfica y jerarquía directa sin ruido visual innecesario.
3. **Arquitectura preparada para producción:** El modelo de datos mock refleja relaciones reales de base de datos para migrar a Supabase sin reescribir la interfaz.
4. **Respuesta inmediata en cada gesto:** Selección de categoría, vista rápida/detalle e incremento del carrito ofrecen retroalimentación instantánea.
