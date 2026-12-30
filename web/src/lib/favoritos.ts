"use client";

/** Favoritos del usuario: las oportunidades que sigue, con el punto en que está cada una y una nota. */
import { crearAlmacen, useAlmacen } from "@/lib/almacen";

export type EstadoFavorito = "analizar" | "visita" | "oferta" | "descartado";

export const ESTADOS: { id: EstadoFavorito; texto: string }[] = [
  { id: "analizar", texto: "Por analizar" },
  { id: "visita", texto: "Visita" },
  { id: "oferta", texto: "Oferta hecha" },
  { id: "descartado", texto: "Descartado" },
];

export type Favorito = {
  /** id del piso */
  id: string;
  estado: EstadoFavorito;
  nota: string;
  /** Cuándo se guardó (ms); 0 en los de ejemplo */
  guardado: number;
};

export const favoritos = crearAlmacen<Favorito[]>("clau:favoritos:v2", [
  { id: "torrent", estado: "visita", nota: "Visita el jueves con el aparejador para valorar la reforma.", guardado: 3 },
  { id: "verdi", estado: "analizar", nota: "", guardado: 2 },
  { id: "parlament", estado: "oferta", nota: "Oferta de 250.000 € a la agencia. Responden el lunes.", guardado: 1 },
  { id: "san-petrillo", estado: "analizar", nota: "", guardado: 0 },
]);

export function useFavoritos() {
  return useAlmacen(favoritos);
}

export const favoritosAcciones = {
  alternar(id: string) {
    favoritos.actualizar((l) =>
      l.some((f) => f.id === id) ? l.filter((f) => f.id !== id) : [{ id, estado: "analizar", nota: "", guardado: Date.now() }, ...l],
    );
  },
  cambiar(id: string, cambio: Partial<Omit<Favorito, "id">>) {
    favoritos.actualizar((l) => l.map((f) => (f.id === id ? { ...f, ...cambio } : f)));
  },
};
