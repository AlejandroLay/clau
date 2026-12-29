/**
 * Modelo del creador de alertas (prototipo).
 * Cuando exista el motor, `BorradorAlerta` es lo que se enviará a la API para guardar la alerta.
 */
import { euros } from "@/components/ui";
import type { Encaje } from "@/lib/ejemplo";
import { PORTALES, difZona, type PisoEncontrado, type Portal } from "@/lib/pisos";

export type Operacion = "compra" | "alquiler";
export type Ciudad = "Barcelona" | "València";
/** Cuánto importa una característica: si falta un imprescindible, el piso pierde encaje. */
export type Nivel = "da-igual" | "deseable" | "imprescindible";
export type Extra = "ascensor" | "exterior" | "terraza" | "noBajo";
export type AvisarSi = "encaja" | "medias";
export type Frecuencia = "momento" | "diario" | "semanal";
export type Canal = "telegram" | "correo" | "movil";

export type BorradorAlerta = {
  /** Nombre que le pone el usuario. Vacío = se genera uno a partir de la zona. */
  nombre: string;
  operacion: Operacion;
  ciudad: Ciudad;
  barrios: string[]; // vacío = toda la ciudad
  precioMax: number;
  habMin: number;
  banosMin: number;
  m2Min: number;
  extras: Record<Extra, Nivel>;
  avisarSi: AvisarSi;
  soloBajoZona: boolean;
  bajadas: boolean;
  frecuencia: Frecuencia;
  canal: Canal;
  portales: Portal[];
};

export const BARRIOS: Record<Ciudad, string[]> = {
  Barcelona: ["Gràcia", "Sant Antoni", "Eixample", "Poble-sec", "Sants", "Poblenou", "Sarrià", "El Born"],
  València: ["Benimaclet", "Ruzafa", "El Carme", "Campanar", "Patraix", "Algirós"],
};

export const PRECIO = {
  compra: { min: 100000, max: 600000, paso: 5000, inicial: 350000 },
  alquiler: { min: 500, max: 3000, paso: 50, inicial: 1200 },
} as const;

export const EXTRAS: { id: Extra; texto: string; frase: string }[] = [
  { id: "ascensor", texto: "Ascensor", frase: "con ascensor" },
  { id: "exterior", texto: "Exterior", frase: "exterior" },
  { id: "terraza", texto: "Terraza", frase: "con terraza" },
  { id: "noBajo", texto: "Que no sea un bajo", frase: "que no sea un bajo" },
];

export const BORRADOR_INICIAL: BorradorAlerta = {
  nombre: "",
  operacion: "compra",
  ciudad: "Barcelona",
  barrios: ["Gràcia", "Sant Antoni"],
  precioMax: PRECIO.compra.inicial,
  habMin: 2,
  banosMin: 1,
  m2Min: 0,
  extras: { ascensor: "imprescindible", exterior: "da-igual", terraza: "deseable", noBajo: "da-igual" },
  avisarSi: "encaja",
  soloBajoZona: false,
  bajadas: true,
  frecuencia: "momento",
  canal: "telegram",
  portales: [...PORTALES],
};

function tieneExtra(p: PisoEncontrado, e: Extra) {
  if (e === "noBajo") return !/^(bajo|entresuelo)/i.test(p.planta);
  return p[e];
}

export type Evaluacion = { piso: PisoEncontrado; encaje: Encaje; falta: string[]; ademas: string[] };

/**
 * Mide un piso contra la alerta. Regla del encaje:
 * cumple todo lo imprescindible → encaja · falla una cosa → a medias · falla dos o más → no encaja.
 * Lo que «me gustaría» no descarta, solo se menciona en el aviso.
 */
export function evaluar(p: PisoEncontrado, b: BorradorAlerta): Evaluacion {
  const falta: string[] = [];
  if (b.barrios.length && !b.barrios.includes(p.barrio)) falta.push("zona");
  if (p.precio > b.precioMax) falta.push("presupuesto");
  if (p.habitaciones < b.habMin) falta.push("habitaciones");
  if (p.banos < b.banosMin) falta.push("baños");
  if (p.m2 < b.m2Min) falta.push("metros");
  const ademas: string[] = [];
  for (const e of EXTRAS) {
    const nivel = b.extras[e.id];
    const si = tieneExtra(p, e.id);
    if (nivel === "imprescindible" && !si) falta.push(e.texto.toLowerCase());
    if (nivel === "deseable" && si) ademas.push(e.texto.toLowerCase());
  }
  const encaje: Encaje = falta.length === 0 ? "encaja" : falta.length === 1 ? "medias" : "no";
  return { piso: p, encaje, falta, ademas };
}

const PESO: Record<Encaje, number> = { encaja: 0, medias: 1, no: 2 };

/** Evalúa los pisos de ejemplo de la ciudad y dice cuáles habrían generado aviso. */
export function simular(pisos: PisoEncontrado[], b: BorradorAlerta) {
  // Los pisos de ejemplo son todos de venta: en alquiler no hay con qué simular.
  const candidatos = b.operacion === "compra" ? pisos.filter((p) => p.ciudad === b.ciudad) : [];
  const evaluados = candidatos
    .filter((p) => p.portales.some((x) => b.portales.includes(x)))
    .map((p) => evaluar(p, b))
    .sort((x, y) => PESO[x.encaje] - PESO[y.encaje] || x.piso.minutos - y.piso.minutos);
  const avisos = evaluados.filter(
    (e) => (e.encaje === "encaja" || (b.avisarSi === "medias" && e.encaje === "medias")) && (!b.soloBajoZona || difZona(e.piso) < 0),
  );
  const cuenta = (enc: Encaje) => evaluados.filter((e) => e.encaje === enc).length;
  return {
    total: evaluados.length,
    encaja: cuenta("encaja"),
    medias: cuenta("medias"),
    no: cuenta("no"),
    avisos,
    sinDatos: candidatos.length === 0,
  };
}

/** «A, B o C» / «A, B y C» */
export function lista(items: string[], union: "y" | "o" = "y") {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${union} ${items[items.length - 1]}`;
}

/* ───────────── Textos cortos para tarjetas y resúmenes ───────────── */

export function precioTexto(b: BorradorAlerta) {
  if (b.precioMax >= PRECIO[b.operacion].max) return "sin tope de precio";
  return `hasta ${euros(b.precioMax)}${b.operacion === "alquiler" ? "/mes" : ""}`;
}

export function zonaTexto(b: BorradorAlerta) {
  return b.barrios.length ? lista(b.barrios, "o") : `Toda ${b.ciudad}`;
}

/** Lo imprescindible, en etiquetas cortas: «2+ hab», «Ascensor»… (sin zona ni precio). */
export function imprescindiblesDe(b: BorradorAlerta) {
  return [
    `${b.habMin}+ hab`,
    ...(b.banosMin > 1 ? [`${b.banosMin}+ baños`] : []),
    ...(b.m2Min > 0 ? [`${b.m2Min}+ m²`] : []),
    ...EXTRAS.filter((e) => b.extras[e.id] === "imprescindible").map((e) => e.texto),
  ];
}

export function deseablesDe(b: BorradorAlerta) {
  return EXTRAS.filter((e) => b.extras[e.id] === "deseable").map((e) => e.texto);
}

export const FRECUENCIA_TEXTO: Record<Frecuencia, string> = {
  momento: "Al momento",
  diario: "Resumen diario",
  semanal: "Resumen semanal",
};

export const CANAL_NOMBRE: Record<Canal, string> = { telegram: "Telegram", correo: "Correo", movil: "Móvil" };

/** Nombre automático si el usuario no pone uno: «Comprar en Gràcia o Sant Antoni». */
export function nombreAuto(b: BorradorAlerta) {
  const zona = b.barrios.length ? lista(b.barrios, "o") : b.ciudad;
  return `${b.operacion === "compra" ? "Comprar" : "Alquilar"} en ${zona}`;
}

export function nombreAlerta(b: BorradorAlerta) {
  return b.nombre.trim() || nombreAuto(b);
}
