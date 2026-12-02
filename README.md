# Clau

**Tu próximo piso, antes que nadie.** Clau vigila los portales inmobiliarios por ti, mide cada anuncio contra lo que tú pides y solo te avisa cuando un piso encaja contigo.

| Carpeta | Contenido |
|---|---|
| [`web/`](web/) | La web (Next.js + TypeScript + Tailwind). Instrucciones en su README. |
| [`brand/kit/`](brand/kit/) | Kit de marca: logos, iconos, fuentes y la [guía de marca](brand/kit/GUIA-DE-MARCA.md). |
| [`brand/concepts/`](brand/concepts/) | Conceptos de logo explorados al principio. |

## Publicación

Cada `push` a `main` publica la web en GitHub Pages con [`.github/workflows/pages.yml`](.github/workflows/pages.yml), como web estática.
Para llevarla a otro sitio (por ejemplo Vercel), basta con desplegar la carpeta `web/` sin las variables `STATIC_EXPORT` y `NEXT_PUBLIC_BASE_PATH`.

Estado: primera versión de la landing y del panel, con datos de ejemplo. El motor de búsqueda aún no está conectado.
