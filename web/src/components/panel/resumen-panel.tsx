"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Tag, euros } from "@/components/ui";
import type { Encaje } from "@/lib/ejemplo";
import { simular } from "@/lib/alertas";
import { useAlertas } from "@/lib/alertas-store";
import { useAjustes } from "@/lib/ajustes";
import { ESTADOS, useFavoritos } from "@/lib/favoritos";
import { difZona, haceTexto, pisosEncontrados } from "@/lib/pisos";

const fmt = (n: number) => new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(n);

const TAG_ENCAJE: Record<Encaje, { tone: "encaja" | "medias" | "no"; texto: string }> = {
  encaja: { tone: "encaja", texto: "Encaja" },
  medias: { tone: "medias", texto: "A medias" },
  no: { tone: "no", texto: "No encaja" },
};

/* Actividad de EJEMPLO de los últimos 7 días (el último es hoy). */
const SEMANA = [
  { dia: "L", nombre: "Lunes", vistos: 31, encajan: 1 },
  { dia: "M", nombre: "Martes", vistos: 24, encajan: 0 },
  { dia: "X", nombre: "Miércoles", vistos: 38, encajan: 1 },
  { dia: "J", nombre: "Jueves", vistos: 29, encajan: 0 },
  { dia: "V", nombre: "Viernes", vistos: 42, encajan: 1 },
  { dia: "S", nombre: "Sábado", vistos: 18, encajan: 0 },
  { dia: "D", nombre: "Hoy", vistos: 27, encajan: 2 },
];

/* Colores del gráfico: la serie que importa (validada contra blanco) y el resto como contexto. */
const COLOR_ENCAJAN = "#208A6C";
const COLOR_RESTO = "#C3D9CF";

export function ResumenPanel() {
  const { alertas } = useAlertas();
  const favoritos = useFavoritos();
  const { nombre, ocultarDescartados, horaResumen, silencio, silencioDesde, silencioHasta } = useAjustes();

  const descartados = new Set(favoritos.filter((f) => f.estado === "descartado").map((f) => f.id));
  const pisos = pisosEncontrados.filter((p) => !(ocultarDescartados && descartados.has(p.id)));
  const ultimos = [...pisos].sort((a, b) => a.minutos - b.minutos).slice(0, 4);
  const bajadas = pisos.filter((p) => p.bajada).sort((a, b) => (b.bajada ?? 0) - (a.bajada ?? 0));
  const encajanSemana = SEMANA.reduce((s, d) => s + d.encajan, 0);
  const hoy = SEMANA[SEMANA.length - 1];
  const ayer = SEMANA[SEMANA.length - 2];
  const activas = alertas.filter((a) => a.activa);

  return (
    <main className="@container flex flex-col gap-6 px-6 py-8 md:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em]">Panel</h1>
          <p className="text-[15px] text-gris">
            Hola, {nombre}. Esto es lo que Clau ha encontrado para ti.
          </p>
        </div>
        <Link
          href="/panel/alertas/nueva"
          className="rounded-[10px] bg-pino px-5 py-3 text-[15px] font-medium text-white transition-colors hover:bg-pino-oscuro"
        >
          Nueva alerta
        </Link>
      </div>

      {/* Cifras del día */}
      <ul className="grid grid-cols-2 gap-4 @4xl:grid-cols-4">
        <Cifra titulo="Alertas activas" valor={activas.length} detalle={`de ${alertas.length} alertas`} href="/panel/alertas" />
        <Cifra
          titulo="Pisos nuevos hoy"
          valor={hoy.vistos}
          detalle={`${hoy.vistos >= ayer.vistos ? "+" : "−"}${Math.abs(hoy.vistos - ayer.vistos)} frente a ayer`}
        />
        <Cifra titulo="Encajan contigo" valor={encajanSemana} detalle="esta semana" href="/panel/pisos" destacado />
        <Cifra
          titulo="Bajadas de precio"
          valor={bajadas.length}
          detalle={bajadas[0] ? `hasta −${fmt(bajadas[0].bajada ?? 0)} €` : "esta semana"}
        />
      </ul>

      {/* Semana + alertas */}
      <div className="grid grid-cols-1 gap-5 @5xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Tarjeta titulo="Esta semana" accion={null}>
          <GraficoSemana />
        </Tarjeta>

        <Tarjeta titulo="Tus alertas" accion={<VerTodo href="/panel/alertas">Ver todas</VerTodo>}>
          {alertas.length === 0 ? (
            <p className="text-sm text-gris">
              Aún no tienes alertas.{" "}
              <Link href="/panel/alertas/nueva" className="font-medium text-pino hover:underline">
                Crea la primera
              </Link>
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-linea-suave">
              {alertas.slice(0, 4).map((a) => {
                const sim = simular(pisosEncontrados, a);
                return (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden
                        className={`size-2.5 shrink-0 rounded-full ${a.activa ? "bg-lima shadow-[inset_0_0_0_1px_rgba(15,26,23,0.25)]" : "bg-linea"}`}
                      />
                      <div className="flex min-w-0 flex-col">
                        <span className={`truncate text-[15px] font-medium ${a.activa ? "" : "text-gris"}`}>{a.nombre}</span>
                        <span className="text-[13px] text-gris">
                          {a.activa ? `${a.operacion === "compra" ? "Compra" : "Alquiler"} · ${a.ciudad}` : "En pausa"}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-right text-sm tabular-nums">
                      {sim.sinDatos ? (
                        <span className="text-gris">—</span>
                      ) : (
                        <>
                          <strong className="font-medium">{sim.avisos.length}</strong>{" "}
                          <span className="text-gris">{sim.avisos.length === 1 ? "aviso" : "avisos"}</span>
                        </>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-auto flex flex-col gap-1 rounded-[12px] bg-niebla px-4 py-3 text-[13px]">
            <span>
              <span className="text-gris">Próximo resumen:</span> <span className="font-medium tabular-nums">mañana a las {horaResumen}</span>
            </span>
            {silencio && (
              <span>
                <span className="text-gris">Silencio:</span>{" "}
                <span className="tabular-nums">
                  de {silencioDesde} a {silencioHasta}
                </span>
              </span>
            )}
            <Link href="/panel/ajustes#avisos" className="w-fit font-medium text-pino underline-offset-4 hover:underline">
              Cambiar avisos
            </Link>
          </div>
        </Tarjeta>
      </div>

      {/* Últimos pisos */}
      <section className="flex flex-col gap-3.5" aria-labelledby="ultimos">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="ultimos" className="text-lg font-medium">
            Últimos pisos para ti
          </h2>
          <VerTodo href="/panel/pisos">Ver todos los pisos encontrados</VerTodo>
        </div>
        <ul className="grid grid-cols-1 gap-4 @lg:grid-cols-2 @5xl:grid-cols-4">
          {ultimos.map((p) => {
            const t = TAG_ENCAJE[p.encaje];
            const dif = difZona(p);
            return (
              <li key={p.id}>
                <Link
                  href="/panel/pisos"
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-linea bg-white transition-shadow hover:shadow-[0_12px_32px_-12px_rgba(15,26,23,0.18)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-brote">
                    <Image
                      src={p.foto}
                      alt={`Salón del piso en ${p.calle}, ${p.barrio}`}
                      fill
                      sizes="(min-width: 1400px) 22vw, (min-width: 640px) 45vw, 100vw"
                      placeholder="blur"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                    <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                      <Tag tone={t.tone} className="px-2 py-1 text-xs">{t.texto}</Tag>
                      {p.minutos < 60 && <Tag tone="nuevo" className="px-2 py-1 text-xs">Nuevo</Tag>}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-3.5">
                    <p className="font-display text-[21px] leading-none font-extrabold tracking-[-0.02em] tabular-nums">{euros(p.precio)}</p>
                    <p className="truncate text-sm font-medium">
                      {p.calle} · {p.barrio}
                    </p>
                    <p className="text-[13px] text-gris">
                      {p.habitaciones} hab · {p.m2} m² ·{" "}
                      <span className={dif < 0 ? "text-pino" : dif > 0 ? "text-aviso" : ""}>
                        {dif === 0 ? "= zona" : `${dif < 0 ? "−" : "+"}${Math.abs(dif)} % zona`}
                      </span>
                      <span> · {haceTexto(p.minutos)}</span>
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Bajadas + favoritos */}
      <div className="grid grid-cols-1 gap-5 @4xl:grid-cols-2">
        <Tarjeta titulo="Bajadas de precio" accion={<VerTodo href="/panel/pisos">Ver en pisos</VerTodo>}>
          {bajadas.length === 0 ? (
            <p className="text-sm text-gris">Ninguna bajada esta semana.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-linea-suave">
              {bajadas.slice(0, 3).map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Miniatura src={p.foto} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15px] font-medium">{p.calle}</span>
                    <span className="text-[13px] text-gris">
                      {p.barrio} · ahora {euros(p.precio)}
                    </span>
                  </div>
                  <Tag tone="oscuro" className="shrink-0 px-2 py-1 text-xs">
                    ↓ {fmt(p.bajada ?? 0)} €
                  </Tag>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        <Tarjeta titulo="Tus favoritos" accion={<VerTodo href="/panel/favoritos">Ver favoritos</VerTodo>}>
          {favoritos.length === 0 ? (
            <p className="text-sm text-gris">
              Aún no has guardado ningún piso. Pulsa el corazón en{" "}
              <Link href="/panel/pisos" className="font-medium text-pino hover:underline">
                Pisos encontrados
              </Link>
              .
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              <ul className="flex flex-wrap gap-1.5" aria-label="Favoritos por estado">
                {ESTADOS.map((e) => {
                  const n = favoritos.filter((f) => f.estado === e.id).length;
                  return (
                    <li key={e.id} className="rounded-md bg-niebla px-2.5 py-1.5 text-[13px]">
                      {e.texto} <span className="font-medium tabular-nums">{n}</span>
                    </li>
                  );
                })}
              </ul>
              <ul className="flex flex-col divide-y divide-linea-suave">
                {favoritos
                  .filter((f) => f.estado === "visita" || f.estado === "por-ver")
                  .sort((a, b) => (a.estado === "visita" ? -1 : 0) - (b.estado === "visita" ? -1 : 0))
                  .slice(0, 2)
                  .flatMap((f) => {
                    const p = pisosEncontrados.find((x) => x.id === f.id);
                    if (!p) return [];
                    return [
                      <li key={f.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                        <Miniatura src={p.foto} />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-[15px] font-medium">
                            {p.calle} · {euros(p.precio)}
                          </span>
                          <span className="truncate text-[13px] text-gris">
                            {f.nota || (f.estado === "visita" ? "Visita pedida" : "Pendiente de ver")}
                          </span>
                        </div>
                        <Tag tone={f.estado === "visita" ? "encaja" : "no"} className="shrink-0 px-2 py-1 text-xs">
                          {ESTADOS.find((e) => e.id === f.estado)?.texto}
                        </Tag>
                      </li>,
                    ];
                  })}
              </ul>
            </div>
          )}
        </Tarjeta>
      </div>

      <p className="text-[13px] text-gris">Datos de ejemplo: el motor de búsqueda aún no está conectado.</p>
    </main>
  );
}

/* ───────────── Gráfico de la semana ───────────── */

function GraficoSemana() {
  const [tabla, setTabla] = useState(false);
  const [activo, setActivo] = useState<number | null>(null);
  const max = Math.max(...SEMANA.map((d) => d.vistos));
  const total = SEMANA.reduce((s, d) => s + d.vistos, 0);
  const encajan = SEMANA.reduce((s, d) => s + d.encajan, 0);
  const ALTO = 150;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm text-gris">
          <strong className="font-display text-[28px] leading-none font-extrabold text-tinta tabular-nums">{total}</strong> pisos vistos ·{" "}
          <span className="font-medium text-tinta tabular-nums">{encajan}</span> encajan contigo
        </p>
        <div className="flex items-center gap-4 text-[13px]">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: COLOR_ENCAJAN }} /> Encajan
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: COLOR_RESTO }} /> Resto vistos
          </span>
          <button
            type="button"
            onClick={() => setTabla((v) => !v)}
            aria-pressed={tabla}
            className="font-medium text-pino underline-offset-4 hover:underline"
          >
            {tabla ? "Ver gráfico" : "Ver tabla"}
          </button>
        </div>
      </div>

      {tabla ? (
        <table className="w-full text-sm tabular-nums">
          <caption className="sr-only">Pisos vistos y que encajan, por día</caption>
          <thead>
            <tr className="text-left text-[13px] text-gris">
              <th scope="col" className="py-1.5 font-medium">Día</th>
              <th scope="col" className="py-1.5 text-right font-medium">Vistos</th>
              <th scope="col" className="py-1.5 text-right font-medium">Encajan</th>
            </tr>
          </thead>
          <tbody>
            {SEMANA.map((d) => (
              <tr key={d.dia} className="border-t border-linea-suave">
                <th scope="row" className="py-1.5 text-left font-normal">{d.nombre}</th>
                <td className="py-1.5 text-right">{d.vistos}</td>
                <td className="py-1.5 text-right">{d.encajan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="relative flex items-end gap-1 border-b border-linea" style={{ height: ALTO + 70 }}>
            {SEMANA.map((d, i) => {
              const hEncajan = (d.encajan / max) * ALTO;
              const hResto = ((d.vistos - d.encajan) / max) * ALTO;
              const esHoy = i === SEMANA.length - 1;
              return (
                <div
                  key={d.dia}
                  tabIndex={0}
                  role="img"
                  aria-label={`${d.nombre}: ${d.vistos} pisos vistos, ${d.encajan} encajan`}
                  onMouseEnter={() => setActivo(i)}
                  onMouseLeave={() => setActivo(null)}
                  onFocus={() => setActivo(i)}
                  onBlur={() => setActivo(null)}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end rounded-md outline-none focus-visible:outline-2 focus-visible:outline-pino"
                >
                  {esHoy && <span className="mb-1 text-[13px] font-medium tabular-nums">{d.vistos}</span>}
                  <div className="flex w-full max-w-[44px] flex-col items-stretch gap-[2px]">
                    <span
                      className={`block rounded-t-[4px] transition-opacity ${activo !== null && activo !== i ? "opacity-50" : ""}`}
                      style={{ height: hResto, background: COLOR_RESTO }}
                    />
                    {d.encajan > 0 && (
                      <span
                        className={`block transition-opacity ${activo !== null && activo !== i ? "opacity-50" : ""}`}
                        style={{ height: Math.max(hEncajan, 4), background: COLOR_ENCAJAN }}
                      />
                    )}
                  </div>
                  {activo === i && (
                    <div
                      style={{ bottom: hResto + Math.max(d.encajan > 0 ? hEncajan : 0, 0) + (esHoy ? 30 : 10) }}
                      className="pointer-events-none absolute left-1/2 z-10 w-max -translate-x-1/2 rounded-[10px] border border-linea bg-white px-3 py-2 text-[13px] shadow-[0_8px_24px_-8px_rgba(15,26,23,0.25)]">
                      <p className="font-medium">{d.nombre}</p>
                      <p className="tabular-nums">
                        {d.vistos} vistos · {d.encajan} {d.encajan === 1 ? "encaja" : "encajan"}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex gap-1 text-center text-[13px] text-gris" aria-hidden>
            {SEMANA.map((d, i) => (
              <span key={d.dia} className={`flex-1 ${i === SEMANA.length - 1 ? "font-medium text-tinta" : ""}`}>
                {i === SEMANA.length - 1 ? "Hoy" : d.dia}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────── Piezas ───────────── */

function Cifra({
  titulo,
  valor,
  detalle,
  href,
  destacado = false,
}: {
  titulo: string;
  valor: number;
  detalle: string;
  href?: string;
  destacado?: boolean;
}) {
  const contenido = (
    <>
      <span className={`flex justify-between gap-2 text-sm ${destacado ? "text-tinta" : "text-gris"}`}>
        {titulo}
        {href && (
          <span className="text-pino opacity-0 transition-opacity group-hover:opacity-100" aria-hidden>
            →
          </span>
        )}
      </span>
      <strong className="font-display text-[34px] leading-none font-extrabold tabular-nums">{valor}</strong>
      <span className={`text-[13px] ${destacado ? "text-tinta/70" : "text-gris"}`}>{detalle}</span>
    </>
  );
  const clases = `group flex h-full flex-col gap-1.5 rounded-2xl p-5 transition-colors ${
    destacado ? "bg-lima" : "border border-linea bg-white"
  } ${href && !destacado ? "hover:border-pino" : ""} ${href && destacado ? "hover:bg-[#c9e85a]" : ""}`;
  return <li>{href ? <Link href={href} className={clases}>{contenido}</Link> : <div className={clases}>{contenido}</div>}</li>;
}

function Tarjeta({ titulo, accion, children }: { titulo: string; accion: ReactNode; children: ReactNode }) {
  return (
    <section className="flex h-full min-w-0 flex-col gap-4 rounded-[18px] border border-linea bg-white p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-medium">{titulo}</h2>
        {accion}
      </div>
      {children}
    </section>
  );
}

function VerTodo({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-sm font-medium text-pino underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}

function Miniatura({ src }: { src: (typeof pisosEncontrados)[number]["foto"] }) {
  return (
    <span className="relative size-12 shrink-0 overflow-hidden rounded-[10px] bg-brote">
      <Image src={src} alt="" fill sizes="48px" className="object-cover" />
    </span>
  );
}
