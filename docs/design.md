---
version: alpha
name: doppel
description: CLI de identidades SSH y git; el mismo usuario, dos perfiles.
colors:
  primary: "#1D1733"
  secondary: "#A82C7C"
  tertiary: "#6B35C9"
  neutral: "#F9F7FD"
  muted: "#5A5372"
  line: "#8F88A8"
  neutral-dark: "#111014"
  tertiary-on-dark: "#8F66D7"
  text-accent-on-dark: "#B397EC"
typography:
  headline:
    fontFamily: Fira Code
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: Ubuntu Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: Fira Code
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 4px
  md: 12px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
components:
  page:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.body}"
  title:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.tertiary}"
    typography: "{typography.headline}"
  caption:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.muted}"
    typography: "{typography.body}"
  route-alt:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary}"
    typography: "{typography.code}"
  divider:
    backgroundColor: "{colors.line}"
    height: 1px
  page-dark:
    backgroundColor: "{colors.neutral-dark}"
    textColor: "{colors.neutral}"
    typography: "{typography.body}"
  link-dark:
    backgroundColor: "{colors.neutral-dark}"
    textColor: "{colors.text-accent-on-dark}"
    typography: "{typography.code}"
  mark-dark:
    backgroundColor: "{colors.tertiary-on-dark}"
    rounded: "{rounded.md}"
---

# Identidad de Doppel

## Overview

Doppel viene de *Doppelgänger*: la misma persona con otra identidad según el proyecto. La marca
muestra ese doble y no adorna: terminal, dos ventanas, un acento violeta.

Eslogan: **La identidad correcta en cada repositorio.**

## Colors

- `primary` (tinta violácea) para texto; `neutral` para fondo.
- `tertiary` (violeta) es la identidad activa: prompt, ruta principal, enlaces.
- `secondary` (ciruela) es la otra identidad: segunda ruta en los diagramas.
- En oscuro: fondo `neutral-dark`, texto `neutral`, símbolo `tertiary-on-dark` y texto de acento
  `text-accent-on-dark`.

## Typography

Fira Code (OFL) en títulos, logo y código; Ubuntu Sans en texto. En el logo las letras van como
trazos. Los `woff2` de `assets/fonts/` son para renderizar el diagrama.

## Logo

Dos cuadros desfasados: el de atrás vacío, el de delante lleno con un prompt.

- `assets/logo.svg` (claro), `assets/logo-dark.svg` (oscuro), `assets/logo-mark.svg` (símbolo solo).
- `assets/logo-card.svg`: logo claro con fondo propio, para el README.

No estirar, no recolorear fuera de la paleta.

## Components

Diagramas con Trama y [tema-trama.json](tema-trama.json). Iconos: los que trae Trama en el diagrama;
para interfaces nuevas, [Phosphor](https://phosphoricons.com) (MIT).
