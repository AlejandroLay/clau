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

export type Alerta = {
  id: string;
  persona: string;
  imprescindible: string;
  deseable: string;
  avisarSi: string;
  canal: string;
  activa: boolean;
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

export const ultimosPisos: Piso[] = [
  pisoDestacado,
  {
    id: "comte-borrell",
    calle: "Carrer del Comte Borrell",
    barrio: "Sant Antoni",
    ciudad: "Barcelona",
    precio: 345000,
    m2: 74,
    habitaciones: 2,
    banos: 1,
    planta: "1.º",
    ascensor: false,
    eurM2Zona: 4660,
    encaje: "medias",
    portales: 1,
    hace: "hace 1 h",
    nota: "Bajó 15.000 € · falta: ascensor",
  },
  {
    id: "travessera",
    calle: "Travessera de Gràcia",
    barrio: "Gràcia",
    ciudad: "Barcelona",
    precio: 349000,
    m2: 70,
    habitaciones: 3,
    banos: 1,
    planta: "Bajo interior",
    ascensor: false,
    eurM2Zona: 4580,
    encaje: "no",
    portales: 3,
    hace: "hace 3 h",
    nota: "No avisado: caro y sin ascensor",
  },
];

export const alertas: Alerta[] = [
  {
    id: "yo",
    persona: "Tú",
    imprescindible: "Gràcia, Sant Antoni · 2+ hab · ≤ 350.000 € · ascensor",
    deseable: "Terraza",
    avisarSi: "Encaja y precio ≤ zona",
    canal: "Telegram",
    activa: true,
  },
  {
    id: "p2",
    persona: "[Persona 2]",
    imprescindible: "Benimaclet · 3 hab · ≤ 260.000 €",
    deseable: "Colegio cerca, terraza",
    avisarSi: "Encaja",
    canal: "Correo diario",
    activa: true,
  },
  {
    id: "p3",
    persona: "[Persona 3]",
    imprescindible: "Alquiler · Ruzafa · ≤ 1.100 €/mes",
    deseable: "Amueblado",
    avisarSi: "Encaja a medias o mejor",
    canal: "Móvil",
    activa: false,
  },
];

/** Diferencia en % del €/m² del piso frente a la zona (negativo = más barato). */
export function difZona(p: Piso) {
  return Math.round(((p.precio / p.m2 - p.eurM2Zona) / p.eurM2Zona) * 100);
}

export const encajeTexto: Record<Encaje, string> = {
  encaja: "Encaja contigo",
  medias: "Encaja a medias",
  no: "No encaja",
};
