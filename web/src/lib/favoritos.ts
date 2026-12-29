"use client";

/** Favoritos del usuario: los pisos que guarda con el corazón, con su estado de seguimiento y una nota. */
import { crearAlmacen, useAlmacen } from "@/lib/almacen";

export type EstadoFavorito = "por-ver" | "visita" | "visto" | "descartado";

export const ESTADOS: { id: EstadoFavorito; texto: string }[] = [
  { id: "por-ver", texto: "Por ver" },
  { id: "visita", texto: "Visita pedida" },
  { id: "visto", texto: "Visitado" },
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

export const favoritos = crearAlmacen<Favorito[]>("clau:favoritos:v1", [
  { id: "torrent", estado: "visita", nota: "Llamar a la agencia el jueves por la tarde.", guardado: 3 },
  { id: "verdi", estado: "por-ver", nota: "", guardado: 2 },
  { id: "parlament", estado: "visto", nota: "Muy luminoso. La cocina hay que reformarla.", guardado: 1 },
  { id: "emili-baro", estado: "por-ver", nota: "", guardado: 0 },
]);

export function useFavoritos() {
  return useAlmacen(favoritos);
}

export const favoritosAcciones = {
  alternar(id: string) {
    favoritos.actualizar((l) =>
      l.some((f) => f.id === id) ? l.filter((f) => f.id !== id) : [{ id, estado: "por-ver", nota: "", guardado: Date.now() }, ...l],
    );
  },
  cambiar(id: string, cambio: Partial<Omit<Favorito, "id">>) {
    favoritos.actualizar((l) => l.map((f) => (f.id === id ? { ...f, ...cambio } : f)));
  },
};
