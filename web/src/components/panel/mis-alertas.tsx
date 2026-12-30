"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Tag } from "@/components/ui";
import { Segmentado } from "@/components/panel/controles";
import {
  CANAL_NOMBRE,
  FRECUENCIA_TEXTO,
  deseablesDe,
  numerosDe,
  precioTexto,
  requisitosDe,
  simular,
  zonaTexto,
} from "@/lib/alertas";
import { alertasStore, useAlertas, type AlertaGuardada } from "@/lib/alertas-store";
import { useSupuestos } from "@/lib/ajustes";
import { eurSigno, pct } from "@/lib/inversion";
import { pisosEncontrados } from "@/lib/pisos";

type Filtro = "todas" | "activas" | "pausa";

export function MisAlertas() {
  const { alertas, recien } = useAlertas();
  const [filtro, setFiltro] = useState<Filtro>("todas");

  // El aviso de «recién creada» solo se ve una vez: al salir de la pestaña se olvida.
  useEffect(() => alertasStore.marcarVista(), []);

  const visibles = alertas.filter((a) => (filtro === "todas" ? true : filtro === "activas" ? a.activa : !a.activa));
  const activas = alertas.filter((a) => a.activa).length;
  const creada = alertas.find((a) => a.id === recien);

  return (
    <main className="@container flex flex-col gap-6 px-6 py-8 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em]">Mis alertas</h1>
          <p className="text-[15px] text-gris">Dónde buscas oportunidades, qué números pides y cuándo te avisa Clau.</p>
        </div>
        <Link
          href="/panel/alertas/nueva"
          className="rounded-[10px] bg-pino px-5 py-3 text-[15px] font-medium text-white transition-colors hover:bg-pino-oscuro"
        >
          Nueva alerta
        </Link>
      </div>

      {creada && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-lima px-5 py-4 text-tinta">
          <p className="text-[15px]">
            <span className="font-medium">Alerta «{creada.nombre}» creada.</span> Clau ya está vigilando.
          </p>
          <div className="flex gap-4 text-sm font-medium">
            <button type="button" onClick={() => alertasStore.borrar(creada.id)} className="underline-offset-4 hover:underline">
              Deshacer
            </button>
            <button type="button" onClick={() => alertasStore.olvidarRecien()} aria-label="Cerrar aviso" className="underline-offset-4 hover:underline">
              Cerrar
            </button>
          </div>
        </div>
      )}

      {alertas.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <Segmentado
            nombre="estado"
            etiqueta="Estado"
            valor={filtro}
            onChange={setFiltro}
            claro
            tono="lima"
            opciones={[
              { id: "todas", texto: `Todas ${alertas.length}` },
              { id: "activas", texto: `Activas ${activas}` },
              { id: "pausa", texto: `En pausa ${alertas.length - activas}` },
            ]}
          />
        </div>
      )}

      {visibles.length > 0 ? (
        <ul className="grid grid-cols-1 gap-5 @3xl:grid-cols-2 @6xl:grid-cols-3">
          {visibles.map((a) => (
            <li key={a.id}>
              <TarjetaAlerta alerta={a} nueva={a.id === recien} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-[18px] border border-dashed border-linea bg-white px-6 py-16 text-center">
          <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">
            {alertas.length === 0 ? "Aún no hay alertas" : "Ninguna alerta aquí"}
          </p>
          <p className="max-w-[420px] text-[15px] text-gris">
            {alertas.length === 0
              ? "Crea la primera y Clau empezará a vigilar los portales por ti."
              : "Prueba con otro filtro o crea una nueva."}
          </p>
          <Link href="/panel/alertas/nueva" className="mt-2 rounded-[10px] bg-pino px-5 py-3 text-[15px] font-medium text-white hover:bg-pino-oscuro">
            Nueva alerta
          </Link>
        </div>
      )}

      <p className="text-[13px] text-gris">Prototipo: las alertas se guardan solo en este navegador.</p>
    </main>
  );
}

/* ───────────── Tarjeta de alerta ───────────── */

function TarjetaAlerta({ alerta: a, nueva }: { alerta: AlertaGuardada; nueva: boolean }) {
  const [confirmando, setConfirmando] = useState(false);
  const s = useSupuestos();
  const sim = simular(pisosEncontrados, a, s);
  const numeros = numerosDe(a);
  const imprescindibles = requisitosDe(a);
  const mejor = sim.avisos[0];
  const deseables = deseablesDe(a);

  return (
    <article
      className={`flex h-full flex-col rounded-[18px] border bg-white transition-shadow ${
        nueva ? "border-pino shadow-[0_0_0_1px_var(--color-pino)]" : "border-linea"
      }`}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <h2 className={`truncate text-[15px] font-medium ${a.activa ? "" : "text-gris"}`} title={a.nombre}>
              {a.nombre}
            </h2>
            <span className="text-[13px] text-gris">
              {a.ciudad} · {a.barrios.length ? `${a.barrios.length} ${a.barrios.length === 1 ? "barrio" : "barrios"}` : "toda la ciudad"}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {nueva && <Tag tone="nuevo" className="px-2 py-1 text-xs">Nueva</Tag>}
            <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium">
              <span className={a.activa ? "text-pino" : "text-gris"}>{a.activa ? "Activa" : "En pausa"}</span>
              <input
                type="checkbox"
                role="switch"
                checked={a.activa}
                onChange={() => alertasStore.alternarActiva(a.id)}
                aria-label={`Alerta «${a.nombre}» activa`}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="relative h-6 w-10 shrink-0 rounded-full bg-linea transition-colors peer-checked:bg-pino peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pino after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4"
              />
            </label>
          </div>
        </div>

        <p className={`font-display text-[22px] leading-tight font-extrabold tracking-[-0.02em] ${a.activa ? "" : "text-gris"}`}>
          {zonaTexto(a)} <span className="text-gris">· {precioTexto(a)}</span>
        </p>

        <dl className="flex flex-col gap-2.5 text-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <dt className="mr-1 text-[13px] text-gris">Tus números</dt>
            {numeros.map((t) => (
              <dd key={t}>
                <span className="inline-flex rounded-md bg-tinta px-2 py-1 text-xs font-medium text-lima tabular-nums">{t}</span>
              </dd>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <dt className="mr-1 text-[13px] text-gris">Imprescindible</dt>
            {imprescindibles.map((t) => (
              <dd key={t}>
                <span className="inline-flex rounded-md bg-pino px-2 py-1 text-xs font-medium text-white">{t}</span>
              </dd>
            ))}
          </div>
          {deseables.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <dt className="mr-1 text-[13px] text-gris">Me gustaría</dt>
              {deseables.map((t) => (
                <dd key={t}>
                  <span className="inline-flex rounded-md bg-lima px-2 py-1 text-xs font-medium text-tinta">{t}</span>
                </dd>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-1">
            <dt className="text-[13px] text-gris">Avisa</dt>
            <dd className="text-[13px]">
              {a.avisarSi === "encaja" ? "solo si encaja" : "si encaja o a medias"}
              {a.soloBajoZona && " y bajo zona"} · {FRECUENCIA_TEXTO[a.frecuencia].toLowerCase()} · {CANAL_NOMBRE[a.canal]}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-auto flex flex-col gap-3 border-t border-linea-suave p-5">
        <p className="text-sm">
          {sim.sinDatos ? (
            <span className="text-gris">Sin pisos de ejemplo para medirla todavía.</span>
          ) : (
            <>
              Esta semana:{" "}
              <strong className="font-medium tabular-nums">
                {sim.avisos.length} {sim.avisos.length === 1 ? "oportunidad" : "oportunidades"}
              </strong>
              <span className="text-gris">
                {" "}
                · {sim.encaja} encajan · {sim.medias} a medias
              </span>
              {mejor && (
                <span className="mt-1 block text-[13px] text-gris">
                  La mejor:{" "}
                  <Link href={`/panel/pisos/${mejor.piso.id}`} className="font-medium text-tinta hover:underline">
                    {mejor.piso.calle}
                  </Link>{" "}
                  · <span className="font-medium text-pino">{eurSigno(mejor.analisis.beneficio)}</span> · {pct(mejor.analisis.rentabilidad)}
                </span>
              )}
            </>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/panel/pisos"
            className="rounded-lg bg-tinta px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-noche"
          >
            Ver pisos
          </Link>
          <button
            type="button"
            onClick={() => alertasStore.duplicar(a.id)}
            className="rounded-lg border border-linea px-3.5 py-2 text-sm font-medium transition-colors hover:border-gris-claro"
          >
            Duplicar
          </button>
          <div className="ml-auto">
            {confirmando ? (
              <span className="flex items-center gap-2 text-sm">
                <span className="text-gris">¿Borrarla?</span>
                <button
                  type="button"
                  onClick={() => alertasStore.borrar(a.id)}
                  className="rounded-lg bg-aviso px-3 py-2 font-medium text-white"
                >
                  Sí, borrar
                </button>
                <button type="button" onClick={() => setConfirmando(false)} className="px-2 py-2 font-medium text-gris hover:text-tinta">
                  No
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmando(true)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-aviso hover:bg-aviso-suave"
              >
                Borrar
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
