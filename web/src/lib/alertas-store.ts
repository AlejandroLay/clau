"use client";

/**
 * Almacén de alertas del PROTOTIPO: vive en el navegador (localStorage).
 * Cuando exista el motor, estas mismas funciones llamarán a la API.
 */
import { useSyncExternalStore } from "react";
import { BORRADOR_INICIAL, nombreAlerta, type BorradorAlerta } from "@/lib/alertas";
import { PORTALES } from "@/lib/pisos";

/** Una alerta del usuario que ha iniciado sesión. `nombre` ya viene resuelto (nunca vacío). */
export type AlertaGuardada = BorradorAlerta & {
  id: string;
  activa: boolean;
  /** Fecha de creación (ms) */
  creada: number;
};

type Estado = { alertas: AlertaGuardada[]; recien: string | null };

const CLAVE = "clau:alertas:v3";

const SEMILLA: AlertaGuardada[] = [
  {
    ...BORRADOR_INICIAL,
    id: "gracia",
    nombre: "Reformas en Gràcia",
    activa: true,
    creada: 0,
  },
  {
    ...BORRADOR_INICIAL,
    id: "benimaclet",
    nombre: "Benimaclet para reformar",
    ciudad: "València",
    barrios: ["Benimaclet"],
    precioMax: 200000,
    habMin: 3,
    extras: { ascensor: "deseable", exterior: "da-igual", terraza: "deseable", noBajo: "da-igual" },
    frecuencia: "diario",
    canal: "correo",
    bajadas: false,
    activa: true,
    creada: 0,
  },
  {
    ...BORRADOR_INICIAL,
    id: "ruzafa",
    nombre: "Ruzafa, pisos grandes",
    ciudad: "València",
    barrios: ["Ruzafa"],
    precioMax: 250000,
    rentMin: 18,
    benefMin: 40000,
    estados: ["reformar"],
    m2Min: 90,
    habMin: 3,
    avisarSi: "medias",
    canal: "movil",
    portales: PORTALES.filter((p) => p !== "pisos.com"),
    activa: false,
    creada: 0,
  },
];

const INICIAL: Estado = { alertas: SEMILLA, recien: null };
let estado: Estado | null = null;
const oyentes = new Set<() => void>();

function leer(): Estado {
  if (estado) return estado;
  try {
    const guardadas = localStorage.getItem(CLAVE);
    estado = { alertas: guardadas ? (JSON.parse(guardadas) as AlertaGuardada[]) : SEMILLA, recien: null };
  } catch {
    estado = INICIAL;
  }
  return estado;
}

function escribir(siguiente: Estado) {
  estado = siguiente;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(siguiente.alertas));
  } catch {
    // Sin almacenamiento (modo privado): las alertas duran hasta recargar.
  }
  oyentes.forEach((o) => o());
}

function suscribir(oyente: () => void) {
  oyentes.add(oyente);
  // Si se cambian en otra pestaña, releer.
  const alCambiar = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      estado = null;
      oyente();
    }
  };
  window.addEventListener("storage", alCambiar);
  return () => {
    oyentes.delete(oyente);
    window.removeEventListener("storage", alCambiar);
  };
}

export function useAlertas() {
  return useSyncExternalStore(suscribir, leer, () => INICIAL);
}

function nuevoId() {
  return `a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function actualizar(id: string, cambio: (a: AlertaGuardada) => AlertaGuardada) {
  const e = leer();
  escribir({ ...e, alertas: e.alertas.map((a) => (a.id === id ? cambio(a) : a)) });
}

export const alertasStore = {
  /** Guarda una alerta nueva (siempre nueva, nunca pisa otra) y la marca como recién creada. */
  crear(b: BorradorAlerta) {
    const alerta: AlertaGuardada = { ...b, id: nuevoId(), nombre: nombreAlerta(b), activa: true, creada: Date.now() };
    const e = leer();
    escribir({ alertas: [alerta, ...e.alertas], recien: alerta.id });
    return alerta.id;
  },
  duplicar(id: string) {
    const e = leer();
    const original = e.alertas.find((a) => a.id === id);
    if (!original) return;
    const copia: AlertaGuardada = { ...original, id: nuevoId(), nombre: `${original.nombre} (copia)`, activa: true, creada: Date.now() };
    const i = e.alertas.indexOf(original);
    escribir({ alertas: [...e.alertas.slice(0, i + 1), copia, ...e.alertas.slice(i + 1)], recien: copia.id });
  },
  alternarActiva(id: string) {
    actualizar(id, (a) => ({ ...a, activa: !a.activa }));
  },
  borrar(id: string) {
    const e = leer();
    escribir({ alertas: e.alertas.filter((a) => a.id !== id), recien: e.recien === id ? null : e.recien });
  },
  /** Las alertas tal cual, para descargar los datos. */
  exportar() {
    return leer().alertas;
  },
  /** Vuelve a las alertas de ejemplo y borra lo guardado. */
  reiniciar() {
    try {
      localStorage.removeItem(CLAVE);
    } catch {}
    estado = null;
    oyentes.forEach((o) => o());
  },
  olvidarRecien() {
    const e = leer();
    if (e.recien) escribir({ ...e, recien: null });
  },
  /**
   * Para la pestaña «Mis alertas»: al desmontarse, olvida la recién creada.
   * Diferido para que el doble montaje de React en desarrollo no la borre nada más llegar.
   */
  marcarVista() {
    if (temporizador) clearTimeout(temporizador);
    return () => {
      temporizador = setTimeout(() => alertasStore.olvidarRecien(), 0);
    };
  },
};

let temporizador: ReturnType<typeof setTimeout> | undefined;
