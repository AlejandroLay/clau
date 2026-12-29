"use client";

/**
 * Almacén pequeño guardado en el navegador (localStorage), para el PROTOTIPO.
 * Cuando haya cuentas y base de datos, cada almacén pasará a leer y escribir en la API.
 */
import { useSyncExternalStore } from "react";

export type Almacen<T> = {
  clave: string;
  inicial: T;
  leer: () => T;
  escribir: (v: T) => void;
  actualizar: (cambio: (v: T) => T) => void;
  suscribir: (oyente: () => void) => () => void;
  /** Vuelve al valor inicial y borra lo guardado. */
  reiniciar: () => void;
};

export function crearAlmacen<T>(clave: string, inicial: T): Almacen<T> {
  let valor: T | undefined;
  const oyentes = new Set<() => void>();
  const avisar = () => oyentes.forEach((o) => o());

  const leer = () => {
    if (valor !== undefined) return valor;
    try {
      const guardado = localStorage.getItem(clave);
      valor = guardado ? (JSON.parse(guardado) as T) : inicial;
    } catch {
      valor = inicial;
    }
    return valor;
  };

  const escribir = (v: T) => {
    valor = v;
    try {
      localStorage.setItem(clave, JSON.stringify(v));
    } catch {
      // Sin almacenamiento (modo privado): dura hasta recargar.
    }
    avisar();
  };

  const suscribir = (oyente: () => void) => {
    oyentes.add(oyente);
    const alCambiar = (e: StorageEvent) => {
      if (e.key === clave) {
        valor = undefined;
        oyente();
      }
    };
    window.addEventListener("storage", alCambiar);
    return () => {
      oyentes.delete(oyente);
      window.removeEventListener("storage", alCambiar);
    };
  };

  return {
    clave,
    inicial,
    leer,
    escribir,
    actualizar: (cambio) => escribir(cambio(leer())),
    suscribir,
    reiniciar: () => {
      try {
        localStorage.removeItem(clave);
      } catch {}
      valor = undefined;
      avisar();
    },
  };
}

export function useAlmacen<T>(almacen: Almacen<T>) {
  return useSyncExternalStore(almacen.suscribir, almacen.leer, () => almacen.inicial);
}
