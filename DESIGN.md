---
name: Danilore Store — Cobalto Pacífico & Ámbar Solar
description: Tienda online en Perú con identidad luminosa en bruma azul, tarjetas elevadas blancas, acento cobalto vibrante, ámbar solar para ofertas y cierre en marino profundo.
colors:
  page: "#f7f9fc"
  tint: "#ebf2ff"
  warm: "#fff7ed"
  card: "#eef3fa"
  elevated: "#ffffff"
  navy-deep: "#0e1f40"
  ink: "#0f1b33"
  ink-muted: "#475569"
  cobalt-primary: "#1b4fd8"
  cobalt-hover: "#153eb0"
  amber-offer-bg: "#fef3c7"
  amber-offer-ink: "#92400e"
  amber-on-dark: "#fbbf24"
  whatsapp: "#0f7a3f"
typography:
  display:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  md: "16px"
  lg: "24px"
  pill: "9999px"
---

## Overview

**Danilore Store** es una tienda online curada de joyería en acero 316L, regalos para pareja, peluches, juegos y tecnología con envío Shalom a todo el Perú. La interfaz alterna superficies luminosas (`#ebf2ff` bruma azul, `#f7f9fc` porcelana y `#fff7ed` crema solar cálida) con tarjetas blancas elevadas y un cierre en marino profundo (`#0e1f40`), reservando el azul cobalto (`#1b4fd8`) para la acción principal, el ámbar solar (`#fef3c7` / `#fbbf24`) para descuentos y combos, y el verde semántico (`#0f7a3f`) para WhatsApp y confirmación de compra.

## Brand Identity (D-Spark)

- **Logo (`src/components/BrandLogo.tsx`, `src/app/icon.svg`, `src/app/apple-icon.tsx`)**: Squircle cobalto (`#1b4fd8`) con monograma geométrico `D`, asa sutil de tienda y destello solar de 4 puntas en ámbar (`#fbbf24`).

## Layout & Ergonomics

- **Navbar flotante (`src/components/Navbar.tsx`)**: Píldora luminosa con isotipo `BrandLogo`, 4 rutas (`Inicio`, `Catálogo`, `Ofertas`, `Vitrina`), buscador (`/`), tema (`T`), acceso rápido a WhatsApp y botón `Bolsa` (`B`) con contador tabular.
- **Portada (`src/components/HomeShowcaseClient.tsx`)**: Hero luminoso 5/7 con vitrina destacada de 4 productos, categorías elevadas, grilla filtrable con `useTransition`, combos en banda cálida (`−10%`), guía en 3 pasos y bloque de envíos Shalom.
- **Thumb-Zone Móvil (`src/components/StickyOrderBar.tsx` + `src/components/ui/AdaptiveSheet.tsx`)**: Barra fija inferior en móvil (`md:hidden`) con subtotal, estado de envío Shalom (`S/ 8.00` XXS) y botón `Ver bolsa`, más hojas inferiores arrastrables en móvil que mutan a drawer/modal en tablet/desktop.

## Do's and Don'ts

- **Sí:** Usar tokens CSS semánticos (`var(--surface-tint)`, `var(--color-cta-primary)`, `var(--badge-discount-bg)`), cifras `tabular-nums`, atajos silenciosos vía `useHotkeys` + `ShortcutTooltip` y contraste WCAG AA.
- **No:** Agregar eyebrow kickers sobre titulares, usar texto en gradiente, ni quemar colores hex/RGB inline en componentes TSX.
