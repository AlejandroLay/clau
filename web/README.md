# Clau · web

Web de Clau: busca pisos en los portales, mide cada anuncio contra lo que pide cada persona y avisa cuando uno encaja.

## Arrancar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # comprobar que compila
```

## Qué hay

| Ruta | Qué es |
|---|---|
| `/` | Landing |
| `/panel` | Panel de alertas (de momento con datos de ejemplo de `src/lib/ejemplo.ts`) |

## Estructura

- `src/app/globals.css`: colores de marca (pino, lima, tinta…) como tokens de Tailwind.
- `src/app/layout.tsx`: fuentes locales (Cabinet Grotesk y Satoshi, de Fontshare, en `src/app/fonts`) y metadatos.
- `src/components/brand/logo.tsx`: el logo en SVG. No lo sustituyas por texto.
- `src/components/ui.tsx`: botones, etiquetas de encaje y titulares.
- `src/components/landing/sections.tsx`: las secciones de la landing.
- `src/lib/ejemplo.ts`: tipos (`Piso`, `Alerta`, `Encaje`) y datos de ejemplo. Lo sustituirá la API.

La guía de marca completa está en `../brand/kit/GUIA-DE-MARCA.md`.

## Stack

Next.js 16 (App Router), React 19, TypeScript y Tailwind CSS 4.

## Créditos de imágenes

- `src/assets/salon-luminoso.jpg`: foto de Spacejoy en Unsplash (https://unsplash.com/photos/x3mSC1WnWhc).
- `src/assets/pisos/salon-1.jpg` … `salon-8.jpg`: fotos de Unsplash usadas en los pisos de ejemplo del panel:
  - `salon-1.jpg`: https://images.unsplash.com/photo-1633505899118-4ca6bd143043
  - `salon-2.jpg`: https://images.unsplash.com/photo-1656122381069-9ec666d95cf1
  - `salon-3.jpg`: https://images.unsplash.com/photo-1666282167632-c613fbeb163c
  - `salon-4.jpg`: https://images.unsplash.com/photo-1682184805271-11671b7ecf4c
  - `salon-5.jpg`: https://images.unsplash.com/photo-1763827513396-5917fc6c84f3
  - `salon-6.jpg`: https://images.unsplash.com/photo-1774199496664-a9690967be5a
  - `salon-7.jpg`: https://images.unsplash.com/photo-1776482128012-a47f853abd57
  - `salon-8.jpg`: https://images.unsplash.com/photo-1786051376076-9ff627bcdcba

Todas con la licencia de Unsplash (uso comercial libre, sin obligación de atribución).
