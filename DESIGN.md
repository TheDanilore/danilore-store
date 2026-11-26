# Danilore Store — Design System (`DESIGN.md`)

Sistema visual de e-commerce peruano orientado a conversión móvil y claridad editorial, basado en la paleta **Azul Cobalto Editorial**.

## 1. Paleta de Color y Superficies

La tienda adopta una **continuidad luminosa (light-first)** en Home, Catálogo, Ficha de Producto (PDP), Modal de Vista Rápida, Drawer de navegación y Páginas de Soporte, reservando el azul noche `#0F172A` para el cierre en `SiteFooter` y las barras táctiles sticky móviles.

### Tokens Principales (`src/app/globals.css`)
- `--surface-page`: `#fafbfd` — Fondo base blanco editorial en Home, Catálogo, PDP y Soporte.
- `--surface-tint`: `#eff4ff` — Superficie hielo sutil para Hero, secciones alternadas y cabeceras editoriales.
- `--surface-elevated`: `#ffffff` — Tarjetas de producto, paneles y modales con borde sutil.
- `--surface-card`: `#f2f5fb` — Superficies secundarias y cajones de especificación.
- `--surface-obsidian`: `#0f172a` — Azul noche reservado para el `SiteFooter` y barras sticky móviles.
- `--surface-obsidian-elevated`: `#1e293b` — Tarjetas y botones sutiles dentro de superficie oscura.
- `--surface-lightbox`: `rgba(15, 23, 42, 0.94)` y `--surface-lightbox-control`: `rgba(15, 23, 42, 0.72)` — Fondo y controles flotantes del visor zoom GPU.

### Acentos y Acción (CRO)
- `--color-cta-primary`: `#1d4ed8` (`--color-cta-primary-hover`: `#1e40af`, `--color-cta-primary-ink`: `#ffffff`) — CTA principal de compra ("Agregar", filtros activos, enlace primario).
- `--color-whatsapp`: `#15803d` (`--color-whatsapp-hover`: `#166534`, `--color-whatsapp-ink`: `#ffffff`) — Color semántico dedicado exclusivamente a botones y pedidos por WhatsApp, claramente separado del azul cobalto de marca.
- `--badge-editorial-bg`: `#e0eaff` / `--badge-editorial-text`: `#1e3a8a` — Insignias editoriales ("Nuevo ingreso", "Set 2 piezas").
- `--badge-discount-bg`: `#fff1f2` / `--badge-discount-text`: `#be123c` — Insignias de descuento (`−19%`).
- `--text-accent-on-dark`: `#93c5fd` — Acento celeste sobre fondo azul noche y chispa del logo D-Spark.

### Texto y Bordes
- `--text-primary`: `#0f172a` / `--text-secondary`: `#475569` / `--text-muted`: `#64748b`
- `--text-accent`: `#1d4ed8` / `--text-accent-accessible`: `#1d4ed8`
- `--border-subtle`: `rgba(15, 23, 42, 0.1)` / `--border-strong`: `rgba(15, 23, 42, 0.22)`
- Enfoque accesible: `--color-cta-primary` en superficies claras; `--text-accent-on-dark` (`#93c5fd`) bajo `[data-surface="obsidian"] :focus-visible`.

## 2. Tipografía y Escala

- **Display**: `Bricolage Grotesque` (`--font-display`), tracking `-0.03em` a `-0.04em`.
- **Body**: `Instrument Sans` (`--font-sans`).
- **Precios y contadores**: `tabular-nums` obligatorio (`font-variant-numeric: tabular-nums`) en `PriceTag`, `CartDrawer`, totales y badges numéricos.
- **Tamaño mínimo de micro-etiquetas**: `text-xs` (12 px); prohibido `text-[11px]` o inferior.
- **Prohibiciones**: sin eyebrow kickers sobre `<h1>` o `<h2>`, sin gradientes en texto y sin atajos literales visibles fuera de `ShortcutTooltip`.

## 3. Identidad y Navegación

- **Logo (`BrandLogo.tsx`)**: Emblema geométrico **D-Spark** en `#1D4ED8` con núcleo `#FFFFFF` y chispa `#93C5FD` (`icon.svg`, `apple-icon.tsx`).
- **Rutas principales (`Navbar.tsx` / `NavDrawer.tsx`)**:
  - `Inicio` (`/`)
  - `Catálogo` (`/catalogo`)
  - `Ofertas` (`/catalogo?oferta=1`)
  - `Combos` (`/#combos`)
- `/vitrina` y `/lookbook` redirigen permanentemente a `/catalogo`.

## 4. Patrones de Componentes E-Commerce

- **Home (`HomeShowcaseClient.tsx`)**: Alternancia limpia `#EFF4FF` / `#FAFBFD`:
  1. Hero con producto protagonista, CTA primario cobalto a `/catalogo`, botón secundario elevado WhatsApp y selector `role="group"` (`aria-pressed`) de 4 destacados (`prod-pulsera-eslabon`, `prod-pulseras-furia-duo`, `prod-koala-respiracion-luz`, `prod-auriculares-bt53`).
  2. Categorías fotográficas `aspect-[4/3]` estilo editorial (`Joyería & Acero`, `Parejas & Regalos`, `Juegos & Colección`, `Tech & Hogar`).
  3. Productos destacados (`#tienda`, grilla curada de 8 productos con acceso directo al catálogo completo de 17 piezas).
  4. Combos curados (`#combos`, 3 combos con 10% dto. y vista interactiva de piezas).
  5. Guía de compra en 3 pasos y sección informativa Shalom (`#envios`) sobre superficie clara.
- **ProductCard (`ProductCard.tsx`)**: Enlace directo al PDP en imagen `aspect-square`, barra plinth animada (`scaleX` en hover), swatches circulares táctiles (`touch-target-48`) para variantes de color o chips cortos sin recortes, botón circular WhatsApp y CTA limpio `"Agregar"`.
- **ProductGallery & Lightbox (`ProductGallery.tsx`, `ProductGalleryLightbox.tsx`)**: Visor zoom GPU progresivo (`100% → 175% → 250% → 300%`), clic directo a `225%`, arrastre fluido (`translate3d` + `scale`) con `setPointerCapture`, botones `+`, `-`, `100%`, cierre en backdrop y atajos silenciosos (`+`, `-`, `0`, `←`, `→`, `Esc`).
- **ProductSpotlightModal (`ProductSpotlightModal.tsx`)**: Vista rápida en `AdaptiveSheet` light-first con gesto `useSheetHeaderDrag()` en móvil y atajo silencioso `A` para agregar a la bolsa.
- **SiteFooter (`SiteFooter.tsx`)**: Ancla única en azul noche (`data-surface="obsidian"`) con 4 columnas y margen inferior `pb-24 md:pb-12` para `StickyOrderBar`.

## 5. Accesibilidad y Ergonomía (WCAG AA)

- Targets táctiles `min-h-11` / `min-h-12` y `.touch-target-48` (`48×48px`) en swatches, botones y controles de cantidad.
- `aria-live="polite"` en contadores de bolsa y confirmaciones de copia/agregado.
- Contrastes verificados para texto, badges, botones WhatsApp (`#15803D`) y `:focus-visible` en fondos claros y azul noche.
