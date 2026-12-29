"use client";

/** Ajustes de la cuenta del usuario. */
import { crearAlmacen, useAlmacen } from "@/lib/almacen";

export type Ajustes = {
  nombre: string;
  correo: string;
  telegram: { conectado: boolean; usuario: string };
  movil: boolean;
  silencio: boolean;
  silencioDesde: string;
  silencioHasta: string;
  horaResumen: string;
  maxAvisos: "5" | "10" | "20" | "sin";
  /** % por debajo del €/m² de la zona para considerarlo «barato» */
  margenZona: number;
  ocultarDescartados: boolean;
  agruparPortales: boolean;
};

export const AJUSTES_INICIALES: Ajustes = {
  nombre: "[Tu nombre]",
  correo: "tu@correo.com",
  telegram: { conectado: true, usuario: "@tu_usuario" },
  movil: false,
  silencio: true,
  silencioDesde: "22:00",
  silencioHasta: "08:00",
  horaResumen: "09:00",
  maxAvisos: "10",
  margenZona: 5,
  ocultarDescartados: true,
  agruparPortales: true,
};

export const ajustes = crearAlmacen<Ajustes>("clau:ajustes:v1", AJUSTES_INICIALES);

export function useAjustes() {
  return useAlmacen(ajustes);
}
