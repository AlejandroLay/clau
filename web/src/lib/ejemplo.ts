/**
 * Datos de EJEMPLO para maquetar la web y el panel mientras no existe el motor.
 * No son anuncios reales. Cuando haya backend, estos tipos pasan a venir de la API.
 */

export type Encaje = "encaja" | "medias" | "no";

export type Criterio = {
  texto: string;
  tipo: "imprescindible" | "deseable";
  cumple: boolean;
  detalle?: string;
};

export type Piso = {
  id: string;
  calle: string;
  barrio: string;
  ciudad: string;
  precio: number;
  m2: number;
  habitaciones: number;
  banos: number;
  planta: string;
  ascensor: boolean;
  /** €/m² medio que piden los pisos parecidos de la zona */
  eurM2Zona: number;
  encaje: Encaje;
  portales: number;
  hace: string;
  nota?: string;
  criterios?: Criterio[];
};

export const pisoDestacado: Piso = {
  id: "verdi",
  calle: "Carrer de Verdi",
  barrio: "Gràcia",
  ciudad: "Barcelona",
  precio: 329000,
  m2: 68,
  habitaciones: 2,
  banos: 1,
  planta: "3.ª",
  ascensor: true,
  eurM2Zona: 5090,
  encaje: "encaja",
  portales: 2,
  hace: "hace 12 min",
  criterios: [
    { texto: "2 habitaciones o más", tipo: "imprescindible", cumple: true, detalle: "2" },
    { texto: "Menos de 350.000 €", tipo: "imprescindible", cumple: true, detalle: "329.000 €" },
    { texto: "Con ascensor", tipo: "imprescindible", cumple: true },
    { texto: "Metro a 10 min o menos", tipo: "imprescindible", cumple: true, detalle: "5 min" },
    { texto: "Terraza", tipo: "deseable", cumple: false },
  ],
};

/** Diferencia en % del €/m² del piso frente a la zona (negativo = más barato). */
export function difZona(p: Piso) {
  return Math.round(((p.precio / p.m2 - p.eurM2Zona) / p.eurM2Zona) * 100);
}

export const encajeTexto: Record<Encaje, string> = {
  encaja: "Encaja contigo",
  medias: "Encaja a medias",
  no: "No encaja",
};
