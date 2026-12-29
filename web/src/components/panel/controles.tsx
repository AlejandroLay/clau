"use client";

import type { ReactNode } from "react";

/* Controles de formulario del panel, compartidos por «Pisos encontrados» y el creador de alertas. */

export function Campo({ titulo, valor, children }: { titulo: string; valor?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium tracking-[0.06em] text-gris uppercase">{titulo}</span>
        {valor && <span className="text-sm font-medium tabular-nums">{valor}</span>}
      </div>
      {children}
    </div>
  );
}

/** Botón que se activa y desactiva (selección múltiple). */
export function Pastilla({ activa, onClick, children }: { activa: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={activa}
      onClick={onClick}
      className={`h-9 rounded-lg px-3 text-sm font-medium transition-colors ${
        activa ? "bg-pino text-white" : "border border-linea bg-white text-tinta hover:border-gris-claro"
      }`}
    >
      {children}
    </button>
  );
}

export function Interruptor({
  activo,
  onChange,
  children,
  detalle,
}: {
  activo: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  detalle?: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 text-sm">
      <span className="flex flex-col gap-0.5">
        <span>{children}</span>
        {detalle && <span className="text-[13px] text-gris">{detalle}</span>}
      </span>
      <input type="checkbox" role="switch" checked={activo} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className="relative h-6 w-10 shrink-0 rounded-full bg-linea transition-colors peer-checked:bg-pino peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pino after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4"
      />
    </label>
  );
}

/** Grupo de opciones de una sola elección, con radios nativos (teclado y lector de pantalla incluidos). */
export function Segmentado<T extends string>({
  nombre,
  etiqueta,
  opciones,
  valor,
  onChange,
  tono = "pino",
  compacto = false,
  claro = false,
}: {
  nombre: string;
  etiqueta: string;
  /** `activo`: clases propias para cuando esa opción está marcada. */
  opciones: { id: T; texto: string; activo?: string }[];
  valor: T;
  onChange: (v: T) => void;
  tono?: "pino" | "lima";
  compacto?: boolean;
  /** Para usarlo sobre el fondo gris de la página: carril blanco y sin estirarse. */
  claro?: boolean;
}) {
  const activo = tono === "lima" ? "peer-checked:bg-lima peer-checked:text-tinta" : "peer-checked:bg-pino peer-checked:text-white";
  return (
    <fieldset className={`min-w-0 ${claro ? "w-fit max-w-full" : ""}`}>
      <legend className="sr-only">{etiqueta}</legend>
      <div className={`flex flex-wrap gap-1 rounded-[12px] p-1 ${claro ? "border border-linea bg-white" : "bg-niebla"}`}>
        {opciones.map((o) => (
          <label key={o.id} className="flex-[1_1_auto]">
            <input
              type="radio"
              name={nombre}
              value={o.id}
              checked={valor === o.id}
              onChange={() => onChange(o.id)}
              className="peer sr-only"
            />
            <span
              className={`flex cursor-pointer items-center justify-center rounded-[9px] px-3 text-sm font-medium whitespace-nowrap text-gris transition-colors [input:not(:checked)+&]:hover:text-tinta peer-focus-visible:outline-2 peer-focus-visible:outline-pino ${o.activo ?? activo} ${compacto ? "h-8" : "h-9"}`}
            >
              {o.texto}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Tarjetas de opción grandes, con título y una línea de explicación (una sola elección). */
export function TarjetasOpcion<T extends string>({
  nombre,
  etiqueta,
  opciones,
  valor,
  onChange,
}: {
  nombre: string;
  etiqueta: string;
  opciones: { id: T; titulo: string; detalle: string }[];
  valor: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{etiqueta}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-2.5">
        {opciones.map((o) => (
          <label key={o.id} className="block">
            <input
              type="radio"
              name={nombre}
              value={o.id}
              checked={valor === o.id}
              onChange={() => onChange(o.id)}
              className="peer sr-only"
            />
            <span className="flex h-full cursor-pointer flex-col gap-1 rounded-[12px] border border-linea bg-white p-3.5 transition-colors hover:border-gris-claro peer-checked:border-pino peer-checked:bg-brote peer-checked:shadow-[inset_0_0_0_1px_var(--color-pino)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pino">
              <span className="text-[15px] font-medium">{o.titulo}</span>
              <span className="text-[13px] text-gris">{o.detalle}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
