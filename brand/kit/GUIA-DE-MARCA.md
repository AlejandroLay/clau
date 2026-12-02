# Clau · Guía de marca (v1.0, diciembre 2026)

## La idea
«Clau» significa llave en catalán. El símbolo son dos edificios de distinta altura sobre una misma parcela, y el hueco entre ellos dibuja una bocallave.
Frase de marca: **Cada búsqueda tiene su llave.**

## Archivos

| Carpeta | Contenido | Cuándo usarlo |
|---|---|---|
| `master/` | Originales en SVG: símbolo, símbolo para tamaños pequeños, nombre escrito, versión horizontal y vertical (normal y en negativo) | Para editar o generar nuevas versiones |
| `horizontal/` | Logo horizontal en negro, blanco y pino (SVG + PNG de 1200 px) | Cabecera de la web, documentos, correos |
| `stacked/` | Logo vertical en negro, blanco y pino (SVG + PNG de 800 px) | Formatos cuadrados, portadas |
| `symbol/` | Símbolo en negro, blanco, pino y lima; versión cuadrada, favicon e icono de app (SVG + PNG) | Avatar, redes sociales, app |
| `web/` | favicon.ico, favicon.svg, PNG de 16/32/48/180/192/512 px, icono maskable, `site.webmanifest` y `head-snippet.html` | Se copian tal cual a la web |

- Con fondo blanco o claro: símbolo en **pino** y nombre en **tinta** (`clau-horizontal.svg`).
- Con fondo pino o tinta: símbolo en **lima** y nombre en **blanco** (`clau-horizontal-reverse.svg`).
- Con fondo lima: todo en pino o en tinta, a un solo color.

## Espacio libre y tamaños mínimos
- **Espacio libre:** alrededor del logo, deja como mínimo la altura de la «c» del nombre. Ningún texto ni borde debe entrar en esa zona.
- **Tamaños mínimos:**
  - Logo horizontal: 96 px de ancho en pantalla y 25 mm en papel.
  - Símbolo: 24 px.
  - Por debajo de 32 px, usa `clau-symbol-small.svg`, que tiene una bocallave más grande y un hueco más ancho y aguanta hasta 16 px. El favicon ya la usa.

## Color

| Nombre | HEX | RGB | Uso |
|---|---|---|---|
| Pino | `#0F5A48` | 15 · 90 · 72 | Color principal de marca, botones principales |
| Lima | `#D7F26B` | 215 · 242 · 107 | Etiqueta «Encaja contigo», símbolo sobre pino, botones secundarios. Úsala poco |
| Tinta | `#0F1A17` | 15 · 26 · 23 | Texto y nombre escrito |
| Brote | `#E7F1EC` | 231 · 241 · 236 | Etiquetas y zonas suaves |
| Niebla | `#F4F7F5` | 244 · 247 · 245 | Fondos de sección |
| Línea | `#E3EAE6` | 227 · 234 · 230 | Bordes y separadores |
| Gris texto | `#4F5C57` | 79 · 92 · 87 | Texto secundario |
| Aviso | `#9A2A17` | 154 · 42 · 23 | Precio por encima de la zona y riesgos |

**Contraste:**
- El blanco sobre pino pasa el nivel AA de accesibilidad.
- La lima nunca va como texto sobre blanco: solo como fondo, con texto en tinta encima.

## Tipografía
- **Cabinet Grotesk Extrabold (800):** titulares, con el espaciado entre letras un poco cerrado (entre −0,03 y −0,035 em).
- **Satoshi Regular y Medium (400 y 500):** texto, interfaz y cifras. En las cifras, activa los números tabulares (`font-variant-numeric: tabular-nums`).
- Las dos son de Fontshare y tienen la licencia ITF Free Font License, que permite usarlas gratis también con fines comerciales.
- No se usan Inter, JetBrains Mono, Clash Display ni fondos crema con acento naranja: son los de atalaya.watch.

## Voz
Clau habla como un amigo que sabe de pisos: directo, con números y sin vender humo.
- En vez de una nota de 0 a 100, dice **«Encaja contigo / Encaja a medias / No encaja»** y el precio frente a la zona (por ejemplo, «−5 % bajo la zona»).
- Siempre deja claro que es una valoración orientativa, no una tasación oficial.

## Qué no hacer
- Estirar, girar o inclinar el logo.
- Cambiar los colores fuera de las combinaciones de arriba.
- Poner el símbolo en lima sobre fondo blanco.
- Añadir sombras, degradados o contornos.
- Volver a escribir «clau» con una fuente: el nombre escrito está dibujado a mano, usa siempre el SVG.
- Colocar el logo sobre fotos recargadas sin un recuadro de color detrás.

## Pendiente
- Comprobar que la marca «Clau» se puede registrar (búsqueda en la OEPM y la EUIPO) y que el dominio está libre.
