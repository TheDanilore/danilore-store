---
name: Danilore Store — Estudio Monolito
description: Concept store editorial con ciclorama claro, vitrina oscura interactiva y movimiento acelerado por GPU.
colors:
  cyclorama: "#f3f1ed"
  limestone: "#e9e6df"
  obsidian: "#111113"
  ink: "#141413"
  ink-muted: "#5c5852"
  amber-studio: "#c87a4b"
  amber-soft: "#e3a77d"
  amber-text: "#9a552c"
  shelf-ledge: "#d8d3c9"
  scrollbar: "#b5afa4"
  scrollbar-hover: "#7c756b"
typography:
  display:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  display-mobile:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  body-lead:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  body:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  badge:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.02em"
rounded:
  md: "16px"
  lg: "24px"
  pill: "9999px"
spacing:
  sm: "12px"
  md: "20px"
  lg: "48px"
components:
  button-primary:
    backgroundColor: "{colors.amber-studio}"
    textColor: "{colors.obsidian}"
    rounded: "{rounded.pill}"
    padding: "14px 24px"
  pill-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cyclorama}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
---

## Overview

**Estudio Monolito** combina un escenario focal en obsidiana (`#111113`) para el lookbook interactivo con pines numerados y un archivo de catálogo luminoso en piedra caliza (`#f3f1ed` / `#e9e6df`). Todas las transiciones animan exclusivamente `transform` y `opacity`, y desactivan efectos de hover o desenfoque en pantallas táctiles.

## Colors

- **Cyclorama (`#f3f1ed`)**: Fondo principal de catálogo, barra de categorías, drawer de bolsa y modal focal.
- **Limestone (`#e9e6df`)**: Tarimas de producto, fichas de vitrina y controles secundarios.
- **Obsidian (`#111113`)**: Escenario del Hero principal y fondos de alto contraste.
- **Ink (`#141413`)** / **Ink Muted (`#5c5852`)**: Tipografía primaria y metadatos secundarios.
- **Amber Studio (`#c87a4b`)** / **Amber Soft (`#e3a77d`)**: Acción principal del hero, foco activo de pines y acentos de selección.

## Typography

- **Display (`Bricolage Grotesque`)**: Titulares principales (`h1` hasta `4.5rem`, tracking `-0.04em`), títulos de sección y nombres de pieza.
- **Body (`Instrument Sans`)**: Descripciones, controles, etiquetas de variantes y precios con `font-variant-numeric: tabular-nums`.

## Layout

- **Navbar flotante**: Píldora oscura fija arriba a la izquierda + píldora clara de `Bolsa` con contador animado a la derecha.
- **Hero Stage**: Grilla asimétrica de 12 columnas (5 columnas editoriales + 7 columnas de escenario 4:3 con pines numerados `(1)(2)(3)` y selector de look `01`/`02`).
- **Catálogo**: Barra de categorías con `layoutId` compartido seguida de retícula modular de 1 / 2 / 4 columnas.

## Elevation & Depth

La profundidad se construye por contraste tonal (`#111113` vs `#f3f1ed` vs `#e9e6df`) y sombras suaves desplazadas en píldoras flotantes y modales, sin halos ni sombras duras.

## Shapes

Tarimas de producto con radio `16px` (`rounded-2xl`), escenario principal `24px` (`rounded-3xl`), botones primarios en píldora (`9999px`), filtros y selectores de variante en chips suaves (`8px–12px`) y etiquetas de estado en `6px` (`rounded-md`).

## Components

- `Navbar` (`src/components/Navbar.tsx`)
- `HeroStage` (`src/components/HeroStage.tsx`)
- `CategoryBar` (`src/components/CategoryBar.tsx`)
- `ProductCard` (`src/components/ProductCard.tsx`)
- `ProductSpotlightModal` (`src/components/ProductSpotlightModal.tsx`)
- `CartDrawer` (`src/components/CartDrawer.tsx`)

## Do's and Don'ts

- **Sí:** Animar solo `transform` y `opacity`, respetar `prefers-reduced-motion` y condicionar efectos hover a `(hover: hover) and (pointer: fine)`.
- **No:** Agregar eyebrow kickers sobre titulares, animar `width`/`height`/`blur`, ni usar textos en gradiente o emojis como iconos.
