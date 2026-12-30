/**
 * Números de una operación de compra, reforma y venta.
 * Todo es una ESTIMACIÓN antes de impuestos sobre el beneficio; los supuestos los edita el usuario en Ajustes.
 */

export type EstadoPiso = "reformar" | "parcial" | "buen-estado";

export const ESTADOS_PISO: { id: EstadoPiso; texto: string; corto: string }[] = [
  { id: "reformar", texto: "Para reformar entero", corto: "Reforma integral" },
  { id: "parcial", texto: "Reforma parcial", corto: "Reforma parcial" },
  { id: "buen-estado", texto: "Buen estado", corto: "Buen estado" },
];

export type Supuestos = {
  /** % sobre el precio: ITP, notaría, registro y gestoría */
  gastosCompra: number;
  /** % sobre la venta: agencia y plusvalía municipal */
  gastosVenta: number;
  /** €/m² según el estado del piso */
  reformaIntegral: number;
  reformaParcial: number;
  reformaLigera: number;
  /** % extra sobre la reforma para imprevistos */
  imprevistos: number;
  /** € al mes mientras es tuyo: IBI, comunidad, suministros y seguro */
  costesMensuales: number;
  /** Meses desde la compra hasta la venta, según el estado */
  mesesIntegral: number;
  mesesParcial: number;
  mesesLigera: number;
  /** Rentabilidad que buscas, en %: sirve para calcular el precio máximo de compra */
  objetivo: number;
};

export const SUPUESTOS_INICIALES: Supuestos = {
  gastosCompra: 11.5,
  gastosVenta: 4,
  reformaIntegral: 900,
  reformaParcial: 450,
  reformaLigera: 120,
  imprevistos: 10,
  costesMensuales: 250,
  mesesIntegral: 8,
  mesesParcial: 6,
  mesesLigera: 4,
  objetivo: 20,
};

/** Lo mínimo que hace falta de un piso para analizarlo. */
export type DatosOperacion = {
  precio: number;
  m2: number;
  estado: EstadoPiso;
  /** €/m² al que se venden los pisos reformados parecidos de la zona */
  eurM2Venta: number;
};

export type Analisis = {
  compra: number;
  gastosCompra: number;
  reforma: number;
  tenencia: number;
  meses: number;
  inversion: number;
  venta: number;
  gastosVenta: number;
  beneficio: number;
  /** beneficio / inversión, en % */
  rentabilidad: number;
  /** rentabilidad llevada a un año, en % */
  anual: number;
  /** precio de compra que da justo la rentabilidad objetivo */
  precioMaximo: number;
};

export function reformaPorM2(estado: EstadoPiso, s: Supuestos) {
  return estado === "reformar" ? s.reformaIntegral : estado === "parcial" ? s.reformaParcial : s.reformaLigera;
}

export function mesesOperacion(estado: EstadoPiso, s: Supuestos) {
  return estado === "reformar" ? s.mesesIntegral : estado === "parcial" ? s.mesesParcial : s.mesesLigera;
}

/** Cambios puntuales para la calculadora de la ficha (precio negociado, otra reforma…). */
export type Ajustes = Partial<{ precio: number; reforma: number; venta: number; meses: number }>;

export function analizar(p: DatosOperacion, s: Supuestos, cambios: Ajustes = {}): Analisis {
  const compra = cambios.precio ?? p.precio;
  const gastosCompra = (compra * s.gastosCompra) / 100;
  const reforma = cambios.reforma ?? p.m2 * reformaPorM2(p.estado, s) * (1 + s.imprevistos / 100);
  const meses = cambios.meses ?? mesesOperacion(p.estado, s);
  const tenencia = meses * s.costesMensuales;
  const inversion = compra + gastosCompra + reforma + tenencia;
  const venta = cambios.venta ?? p.m2 * p.eurM2Venta;
  const gastosVenta = (venta * s.gastosVenta) / 100;
  const beneficio = venta - gastosVenta - inversion;
  const rentabilidad = inversion > 0 ? (beneficio / inversion) * 100 : 0;
  const anual = meses > 0 ? (rentabilidad * 12) / meses : rentabilidad;
  const precioMaximo = Math.max(0, ((venta - gastosVenta) / (1 + s.objetivo / 100) - reforma - tenencia) / (1 + s.gastosCompra / 100));
  return { compra, gastosCompra, reforma, tenencia, meses, inversion, venta, gastosVenta, beneficio, rentabilidad, anual, precioMaximo };
}

/* ───────────── Formato ───────────── */

const nf = (d = 0) => new Intl.NumberFormat("es-ES", { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: "always" });

/** 58.429 € */
export const eur = (n: number) => `${nf().format(Math.round(n))} €`;
/** +58.429 € / −4.495 € */
export const eurSigno = (n: number) => `${n < 0 ? "−" : "+"}${nf().format(Math.abs(Math.round(n)))} €`;
/** 18,2 % */
export const pct = (n: number, d = 1) => `${n < 0 ? "−" : ""}${nf(d).format(Math.abs(n))} %`;
/** 58 k€ */
export const miles = (n: number) => `${n < 0 ? "−" : ""}${nf().format(Math.round(Math.abs(n) / 1000))} k€`;

/** Color del texto de una rentabilidad frente a un mínimo. */
export function tonoRentabilidad(r: number, minimo: number) {
  if (r < 0) return "text-aviso";
  if (r >= minimo) return "text-pino";
  return "text-tinta";
}
