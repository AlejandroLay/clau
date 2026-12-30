"use client";

/**
 * Cada piso encontrado como oportunidad: sus números (con los supuestos del usuario)
 * y su encaje con la alerta que lo encontró.
 */
import { evaluar, type Evaluacion } from "@/lib/alertas";
import { useAlertas, type AlertaGuardada } from "@/lib/alertas-store";
import { useSupuestos } from "@/lib/ajustes";
import { analizar, type Supuestos } from "@/lib/inversion";
import { pisosEncontrados, type PisoEncontrado } from "@/lib/pisos";

export type Oportunidad = Evaluacion & { alerta?: AlertaGuardada };

/** Si la alerta ya no existe, se mide solo contra la rentabilidad objetivo de Ajustes. */
function sinAlerta(p: PisoEncontrado, s: Supuestos): Oportunidad {
  const analisis = analizar(p, s);
  const ok = analisis.rentabilidad >= s.objetivo;
  return { piso: p, analisis, encaje: ok ? "encaja" : analisis.rentabilidad >= 0 ? "medias" : "no", falta: ok ? [] : ["rentabilidad"], ademas: [] };
}

export function oportunidadDe(p: PisoEncontrado, alertas: AlertaGuardada[], s: Supuestos): Oportunidad {
  const alerta = alertas.find((a) => a.id === p.busqueda);
  return alerta ? { ...evaluar(p, alerta, s), alerta } : sinAlerta(p, s);
}

export function useOportunidades(): Oportunidad[] {
  const { alertas } = useAlertas();
  const s = useSupuestos();
  return pisosEncontrados.map((p) => oportunidadDe(p, alertas, s));
}
