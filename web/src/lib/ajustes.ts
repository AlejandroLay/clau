"use client";

/** Ajustes de la cuenta del usuario, incluidos los supuestos con los que se calculan las operaciones. */
import { crearAlmacen, useAlmacen } from "@/lib/almacen";
import { SUPUESTOS_INICIALES, type Supuestos } from "@/lib/inversion";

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
  ocultarDescartados: boolean;
  agruparPortales: boolean;
  supuestos: Supuestos;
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
  ocultarDescartados: true,
  agruparPortales: true,
  supuestos: SUPUESTOS_INICIALES,
};

export const ajustes = crearAlmacen<Ajustes>("clau:ajustes:v2", AJUSTES_INICIALES);

export function useAjustes() {
  return useAlmacen(ajustes);
}

/** Los supuestos de cálculo del usuario (con los valores por defecto si falta alguno). */
export function useSupuestos(): Supuestos {
  return { ...SUPUESTOS_INICIALES, ...useAjustes().supuestos };
}
