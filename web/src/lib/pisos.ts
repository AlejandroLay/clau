/**
 * Pisos de EJEMPLO para el prototipo de «Pisos encontrados».
 * No son anuncios reales. Cuando exista el motor, vendrán de la API con esta misma forma.
 */
import type { StaticImageData } from "next/image";
import salon1 from "@/assets/pisos/salon-1.jpg";
import salon2 from "@/assets/pisos/salon-2.jpg";
import salon3 from "@/assets/pisos/salon-3.jpg";
import salon4 from "@/assets/pisos/salon-4.jpg";
import salon5 from "@/assets/pisos/salon-5.jpg";
import salon6 from "@/assets/pisos/salon-6.jpg";
import salon7 from "@/assets/pisos/salon-7.jpg";
import salon8 from "@/assets/pisos/salon-8.jpg";
import type { Encaje } from "@/lib/ejemplo";

export type Portal = "Idealista" | "Fotocasa" | "Habitaclia" | "pisos.com";
export const PORTALES: Portal[] = ["Idealista", "Fotocasa", "Habitaclia", "pisos.com"];

export type PisoEncontrado = {
  id: string;
  /** id de la alerta que lo encontró */
  busqueda: string;
  foto: StaticImageData;
  calle: string;
  barrio: string;
  ciudad: string;
  precio: number;
  m2: number;
  habitaciones: number;
  banos: number;
  planta: string;
  ascensor: boolean;
  terraza: boolean;
  exterior: boolean;
  /** €/m² medio que piden los pisos parecidos de la zona */
  eurM2Zona: number;
  encaje: Encaje;
  /** Qué le falta para encajar del todo */
  falta?: string;
  portales: Portal[];
  /** Minutos desde que Clau lo encontró */
  minutos: number;
  /** Euros que ha bajado desde que se publicó */
  bajada?: number;
};

export const pisosEncontrados: PisoEncontrado[] = [
  { id: "verdi", busqueda: "gracia", foto: salon1, calle: "Carrer de Verdi", barrio: "Gràcia", ciudad: "Barcelona", precio: 329000, m2: 68, habitaciones: 2, banos: 1, planta: "3.ª", ascensor: true, terraza: false, exterior: true, eurM2Zona: 5090, encaje: "encaja", portales: ["Idealista", "Fotocasa"], minutos: 12 },
  { id: "torrent", busqueda: "gracia", foto: salon4, calle: "Torrent de l'Olla", barrio: "Gràcia", ciudad: "Barcelona", precio: 315000, m2: 62, habitaciones: 2, banos: 1, planta: "4.ª", ascensor: true, terraza: true, exterior: true, eurM2Zona: 5090, encaje: "encaja", portales: ["Habitaclia"], minutos: 35 },
  { id: "comte-borrell", busqueda: "gracia", foto: salon2, calle: "Carrer del Comte Borrell", barrio: "Sant Antoni", ciudad: "Barcelona", precio: 345000, m2: 74, habitaciones: 2, banos: 1, planta: "1.º", ascensor: false, terraza: false, exterior: true, eurM2Zona: 4660, encaje: "medias", falta: "ascensor", portales: ["Idealista"], minutos: 60, bajada: 15000 },
  { id: "muntaner", busqueda: "gracia", foto: salon7, calle: "Carrer de Muntaner", barrio: "Eixample", ciudad: "Barcelona", precio: 365000, m2: 72, habitaciones: 2, banos: 2, planta: "5.ª", ascensor: true, terraza: true, exterior: true, eurM2Zona: 5300, encaje: "medias", falta: "presupuesto", portales: ["Idealista", "Habitaclia"], minutos: 90 },
  { id: "travessera", busqueda: "gracia", foto: salon3, calle: "Travessera de Gràcia", barrio: "Gràcia", ciudad: "Barcelona", precio: 349000, m2: 70, habitaciones: 3, banos: 1, planta: "Bajo", ascensor: false, terraza: false, exterior: false, eurM2Zona: 4580, encaje: "no", falta: "ascensor y precio", portales: ["Idealista", "Fotocasa", "Habitaclia"], minutos: 180 },
  { id: "parlament", busqueda: "gracia", foto: salon5, calle: "Carrer del Parlament", barrio: "Sant Antoni", ciudad: "Barcelona", precio: 338000, m2: 71, habitaciones: 2, banos: 1, planta: "2.ª", ascensor: true, terraza: false, exterior: true, eurM2Zona: 4660, encaje: "encaja", portales: ["Fotocasa", "pisos.com"], minutos: 300, bajada: 10000 },
  { id: "blai", busqueda: "gracia", foto: salon6, calle: "Carrer de Blai", barrio: "Poble-sec", ciudad: "Barcelona", precio: 289000, m2: 66, habitaciones: 2, banos: 1, planta: "3.ª", ascensor: false, terraza: false, exterior: true, eurM2Zona: 4300, encaje: "medias", falta: "ascensor y zona", portales: ["Idealista"], minutos: 420 },
  { id: "corsega", busqueda: "gracia", foto: salon8, calle: "Carrer de Còrsega", barrio: "Gràcia", ciudad: "Barcelona", precio: 299000, m2: 58, habitaciones: 2, banos: 1, planta: "Entresuelo", ascensor: true, terraza: false, exterior: false, eurM2Zona: 5090, encaje: "medias", falta: "luz (interior)", portales: ["pisos.com"], minutos: 600 },
  { id: "san-petrillo", busqueda: "benimaclet", foto: salon6, calle: "Carrer del Baró de Sant Petrillo", barrio: "Benimaclet", ciudad: "València", precio: 249000, m2: 85, habitaciones: 3, banos: 1, planta: "4.ª", ascensor: true, terraza: true, exterior: true, eurM2Zona: 3100, encaje: "encaja", portales: ["Idealista", "Fotocasa"], minutos: 25 },
  { id: "emili-baro", busqueda: "benimaclet", foto: salon8, calle: "Carrer d'Emili Baró", barrio: "Benimaclet", ciudad: "València", precio: 255000, m2: 90, habitaciones: 3, banos: 2, planta: "2.ª", ascensor: true, terraza: false, exterior: true, eurM2Zona: 3100, encaje: "encaja", portales: ["Fotocasa"], minutos: 200, bajada: 9000 },
  { id: "primat-reig", busqueda: "benimaclet", foto: salon2, calle: "Avinguda del Primat Reig", barrio: "Benimaclet", ciudad: "València", precio: 279000, m2: 95, habitaciones: 3, banos: 2, planta: "6.ª", ascensor: true, terraza: true, exterior: true, eurM2Zona: 3050, encaje: "medias", falta: "presupuesto", portales: ["Idealista"], minutos: 480 },
  { id: "murta", busqueda: "benimaclet", foto: salon3, calle: "Carrer de la Murta", barrio: "Benimaclet", ciudad: "València", precio: 199000, m2: 72, habitaciones: 2, banos: 1, planta: "1.º", ascensor: false, terraza: false, exterior: false, eurM2Zona: 3100, encaje: "no", falta: "habitaciones", portales: ["Habitaclia"], minutos: 720 },
];

/** % del €/m² del piso frente a la zona (negativo = más barato). */
export function difZona(p: Pick<PisoEncontrado, "precio" | "m2" | "eurM2Zona">) {
  return Math.round(((p.precio / p.m2 - p.eurM2Zona) / p.eurM2Zona) * 100);
}

export function haceTexto(minutos: number) {
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 1440) return `hace ${Math.round(minutos / 60)} h`;
  return `hace ${Math.round(minutos / 1440)} días`;
}
