import type { NextConfig } from "next";

/**
 * Publicación estática (GitHub Pages):
 *   STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/clau npm run build  → carpeta out/
 * Sin esas variables la web funciona como una app Next.js normal (Vercel, servidor propio…).
 */
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // El prerenderizado parcial (PPR) no es compatible con la exportación estática.
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  ...(staticExport && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  ...(basePath && { basePath }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
