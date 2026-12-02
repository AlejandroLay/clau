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

- `public/pisos/salon-luminoso.jpg`: foto de Spacejoy en Unsplash (https://unsplash.com/photos/x3mSC1WnWhc), con la licencia de Unsplash (uso comercial libre, sin obligación de atribución).
