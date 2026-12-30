"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Tag } from "@/components/ui";
import { Campo, Interruptor, Pastilla } from "@/components/panel/controles";
import { IconoCorazon } from "@/components/panel/iconos";
import { useAjustes, useSupuestos } from "@/lib/ajustes";
import { favoritosAcciones, useFavoritos } from "@/lib/favoritos";
import type { Encaje } from "@/lib/ejemplo";
import { lista, numerosDe, precioTexto, zonaTexto } from "@/lib/alertas";
import { useAlertas } from "@/lib/alertas-store";
import { ESTADOS_PISO, eur, eurSigno, miles, pct, type EstadoPiso } from "@/lib/inversion";
import { useOportunidades, type Oportunidad } from "@/lib/oportunidades";
import { PORTALES, diasTexto, difZona, haceTexto, type Portal } from "@/lib/pisos";

/* ───────────── Tipos y estado de los filtros ───────────── */

type EncajeFiltro = "todos" | Encaje;
type Orden = "rentabilidad" | "beneficio" | "recientes" | "precio-asc" | "dias";

type Filtros = {
  texto: string;
  encaje: EncajeFiltro;
  precioMax: number; // PRECIO_TOPE = sin límite
  rentMin: number;
  estados: EstadoPiso[];
  habMin: number;
  portales: Portal[];
  soloBajadas: boolean;
  soloBajoZona: boolean;
  soloNegociables: boolean;
};

const PRECIO_MIN = 50000;
const PRECIO_TOPE = 400000;
/** Días publicado a partir de los que suele haber margen para negociar */
const DIAS_NEGOCIABLE = 30;

const INICIALES: Filtros = {
  texto: "",
  encaje: "todos",
  precioMax: PRECIO_TOPE,
  rentMin: 0,
  estados: [],
  habMin: 0,
  portales: [],
  soloBajadas: false,
  soloBajoZona: false,
  soloNegociables: false,
};

const ORDENES: { id: Orden; texto: string }[] = [
  { id: "rentabilidad", texto: "Más rentables" },
  { id: "beneficio", texto: "Más beneficio" },
  { id: "recientes", texto: "Más recientes" },
  { id: "precio-asc", texto: "Compra más barata" },
  { id: "dias", texto: "Más tiempo publicados" },
];

const ENCAJES: { id: EncajeFiltro; texto: string }[] = [
  { id: "todos", texto: "Todos" },
  { id: "encaja", texto: "Encaja" },
  { id: "medias", texto: "A medias" },
  { id: "no", texto: "No encaja" },
];

function pasaFiltros(o: Oportunidad, f: Filtros, ignorarEncaje = false) {
  const p = o.piso;
  const q = f.texto.trim().toLowerCase();
  if (q && !`${p.calle} ${p.barrio} ${p.ciudad}`.toLowerCase().includes(q)) return false;
  if (!ignorarEncaje && f.encaje !== "todos" && o.encaje !== f.encaje) return false;
  if (f.precioMax < PRECIO_TOPE && p.precio > f.precioMax) return false;
  if (o.analisis.rentabilidad < f.rentMin) return false;
  if (f.estados.length && !f.estados.includes(p.estado)) return false;
  if (p.habitaciones < f.habMin) return false;
  if (f.portales.length && !p.portales.some((x) => f.portales.includes(x))) return false;
  if (f.soloBajadas && !p.bajada) return false;
  if (f.soloBajoZona && difZona(p) >= 0) return false;
  if (f.soloNegociables && p.dias < DIAS_NEGOCIABLE) return false;
  return true;
}

function ordenar(l: Oportunidad[], orden: Orden) {
  const c = [...l];
  switch (orden) {
    case "beneficio":
      return c.sort((a, b) => b.analisis.beneficio - a.analisis.beneficio);
    case "recientes":
      return c.sort((a, b) => a.piso.minutos - b.piso.minutos);
    case "precio-asc":
      return c.sort((a, b) => a.piso.precio - b.piso.precio);
    case "dias":
      return c.sort((a, b) => b.piso.dias - a.piso.dias);
    default:
      return c.sort((a, b) => b.analisis.rentabilidad - a.analisis.rentabilidad);
  }
}

function cuentaAvanzados(f: Filtros) {
  return (
    Number(f.precioMax < PRECIO_TOPE) +
    Number(f.rentMin > 0) +
    f.estados.length +
    Number(f.habMin > 0) +
    f.portales.length +
    Number(f.soloBajadas) +
    Number(f.soloBajoZona) +
    Number(f.soloNegociables)
  );
}

const fmt = (n: number) => new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(n);

/* ───────────── Componente principal ───────────── */

export function PisosExplorer() {
  const { alertas } = useAlertas();
  const oportunidades = useOportunidades();
  const s = useSupuestos();
  const favoritos = useFavoritos();
  const { ocultarDescartados } = useAjustes();
  const [elegida, setElegida] = useState<string | null>(null);
  const [f, setF] = useState<Filtros>(INICIALES);
  const [orden, setOrden] = useState<Orden>("rentabilidad");
  const [panelAbierto, setPanelAbierto] = useState(true);

  const set = <K extends keyof Filtros>(k: K, v: Filtros[K]) => setF((prev) => ({ ...prev, [k]: v }));
  const alternar = <T,>(l: T[], v: T) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

  // Por defecto, la primera alerta que ya tenga pisos encontrados.
  const busqueda =
    (elegida && alertas.some((a) => a.id === elegida) ? elegida : null) ??
    alertas.find((a) => oportunidades.some((o) => o.piso.busqueda === a.id))?.id ??
    alertas[0]?.id ??
    "";
  const alerta = alertas.find((a) => a.id === busqueda);
  const descartados = new Set(favoritos.filter((x) => x.estado === "descartado").map((x) => x.id));

  const deEstaAlerta = oportunidades.filter(
    (o) => o.piso.busqueda === busqueda && !(ocultarDescartados && descartados.has(o.piso.id)),
  );
  const sinEncaje = deEstaAlerta.filter((o) => pasaFiltros(o, f, true));
  const resultados = ordenar(
    sinEncaje.filter((o) => f.encaje === "todos" || o.encaje === f.encaje),
    orden,
  );
  const cuenta = (e: EncajeFiltro) => (e === "todos" ? sinEncaje.length : sinEncaje.filter((o) => o.encaje === e).length);
  const nAvanzados = cuentaAvanzados(f);
  const hayFiltros = nAvanzados > 0 || f.texto !== "" || f.encaje !== "todos";
  const resumen = alerta && [zonaTexto(alerta), precioTexto(alerta), ...numerosDe(alerta)].join(" · ");
  const beneficioTotal = resultados.filter((o) => o.encaje === "encaja").reduce((t, o) => t + o.analisis.beneficio, 0);

  return (
    <main className="@container flex flex-col gap-6 px-6 py-8 md:px-10">
      {/* Cabecera */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em]">Pisos encontrados</h1>
          <p className="text-[15px] text-gris">Cada piso, con los números de comprarlo, reformarlo y venderlo.</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="busqueda" className="text-[13px] font-medium text-gris">
            Alerta
          </label>
          <select
            id="busqueda"
            value={busqueda}
            onChange={(e) => setElegida(e.target.value)}
            className="h-11 max-w-[320px] min-w-[220px] rounded-[10px] border border-linea bg-white px-3 text-[15px] font-medium"
          >
            {alertas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
                {a.activa ? "" : " (en pausa)"}
              </option>
            ))}
          </select>
        </div>
      </div>
      {resumen && (
        <p className="-mt-2 text-sm text-gris">
          Buscas: <span className="text-tinta">{resumen}</span>
        </p>
      )}

      {/* Barra de filtros */}
      <section aria-label="Filtros" className="flex flex-col rounded-[18px] border border-linea bg-white">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[220px] flex-[1_1_260px]">
            <IconoLupa className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-gris" />
            <label htmlFor="texto" className="sr-only">
              Buscar por calle o barrio
            </label>
            <input
              id="texto"
              type="search"
              value={f.texto}
              onChange={(e) => set("texto", e.target.value)}
              placeholder="Buscar calle o barrio"
              className="h-11 w-full rounded-[10px] border border-linea bg-niebla pr-3 pl-10 text-[15px] placeholder:text-gris"
            />
          </div>

          <div role="group" aria-label="Encaje" className="flex flex-wrap gap-1 rounded-[12px] bg-niebla p-1">
            {ENCAJES.map((e) => {
              const activo = f.encaje === e.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => set("encaje", e.id)}
                  className={`flex h-9 items-center gap-1.5 rounded-[9px] px-3 text-sm font-medium transition-colors ${
                    activo
                      ? e.id === "encaja"
                        ? "bg-lima text-tinta"
                        : "bg-white text-tinta shadow-[0_0_0_1px_var(--color-linea)]"
                      : "text-gris hover:text-tinta"
                  }`}
                >
                  {e.texto}
                  <span className="tabular-nums opacity-70">{cuenta(e.id)}</span>
                </button>
              );
            })}
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-3">
            <label htmlFor="orden" className="sr-only">
              Ordenar
            </label>
            <select
              id="orden"
              value={orden}
              onChange={(e) => setOrden(e.target.value as Orden)}
              className="h-11 rounded-[10px] border border-linea bg-white px-3 text-[15px]"
            >
              {ORDENES.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.texto}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-expanded={panelAbierto}
              aria-controls="filtros-avanzados"
              onClick={() => setPanelAbierto((v) => !v)}
              className={`flex h-11 items-center gap-2 rounded-[10px] px-4 text-[15px] font-medium transition-colors ${
                panelAbierto ? "bg-tinta text-white" : "border border-linea bg-white text-tinta hover:border-gris-claro"
              }`}
            >
              <IconoAjustes className="size-[18px]" />
              Filtros
              {nAvanzados > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-lima text-xs text-tinta tabular-nums">
                  {nAvanzados}
                </span>
              )}
            </button>
          </div>
        </div>

        {panelAbierto && (
          <div
            id="filtros-avanzados"
            className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-8 gap-y-6 border-t border-linea p-5"
          >
            <Campo titulo="Precio de compra" valor={f.precioMax >= PRECIO_TOPE ? "Sin límite" : `Hasta ${fmt(f.precioMax)} €`}>
              <input
                type="range"
                aria-label="Precio máximo de compra"
                min={PRECIO_MIN}
                max={PRECIO_TOPE}
                step={5000}
                value={f.precioMax}
                onChange={(e) => set("precioMax", Number(e.target.value))}
                className="w-full accent-pino"
              />
            </Campo>

            <Campo titulo="Rentabilidad mínima" valor={f.rentMin === 0 ? "Cualquiera" : `Desde ${f.rentMin} %`}>
              <input
                type="range"
                aria-label="Rentabilidad mínima"
                min={0}
                max={30}
                step={1}
                value={f.rentMin}
                onChange={(e) => set("rentMin", Number(e.target.value))}
                className="w-full accent-pino"
              />
            </Campo>

            <Campo titulo="Estado del piso">
              <div className="flex flex-wrap gap-1.5">
                {ESTADOS_PISO.map((e) => (
                  <Pastilla key={e.id} activa={f.estados.includes(e.id)} onClick={() => set("estados", alternar(f.estados, e.id))}>
                    {e.corto}
                  </Pastilla>
                ))}
              </div>
            </Campo>

            <Campo titulo="Habitaciones">
              <div role="group" aria-label="Habitaciones mínimas" className="flex gap-1.5">
                {[0, 1, 2, 3, 4].map((n) => (
                  <Pastilla key={n} activa={f.habMin === n} onClick={() => set("habMin", n)}>
                    {n === 0 ? "Todas" : `${n}+`}
                  </Pastilla>
                ))}
              </div>
            </Campo>

            <Campo titulo="Portales">
              <div className="flex flex-wrap gap-1.5">
                {PORTALES.map((p) => (
                  <Pastilla key={p} activa={f.portales.includes(p)} onClick={() => set("portales", alternar(f.portales, p))}>
                    {p}
                  </Pastilla>
                ))}
              </div>
            </Campo>

            <Campo titulo="Para negociar">
              <div className="flex flex-col gap-2.5">
                <Interruptor activo={f.soloBajoZona} onChange={(v) => set("soloBajoZona", v)}>
                  Por debajo del precio de la zona
                </Interruptor>
                <Interruptor activo={f.soloBajadas} onChange={(v) => set("soloBajadas", v)}>
                  Con bajada de precio
                </Interruptor>
                <Interruptor activo={f.soloNegociables} onChange={(v) => set("soloNegociables", v)}>
                  Más de {DIAS_NEGOCIABLE} días publicado
                </Interruptor>
              </div>
            </Campo>
          </div>
        )}
      </section>

      {/* Resultado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px]" aria-live="polite">
          <strong className="font-medium tabular-nums">{resultados.length}</strong> {resultados.length === 1 ? "piso" : "pisos"}
          <span className="text-gris"> · de {deEstaAlerta.length} encontrados para esta alerta</span>
          {beneficioTotal > 0 && (
            <span className="text-gris">
              {" "}
              · los que encajan suman <span className="font-medium text-pino">{eurSigno(beneficioTotal)}</span> de beneficio estimado
            </span>
          )}
        </p>
        {hayFiltros && (
          <button type="button" onClick={() => setF(INICIALES)} className="text-[15px] font-medium text-pino underline-offset-4 hover:underline">
            Quitar filtros
          </button>
        )}
      </div>

      {resultados.length > 0 ? (
        <ul className="grid grid-cols-1 gap-5 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4">
          {resultados.map((o) => (
            <li key={o.piso.id}>
              <TarjetaPiso
                o={o}
                objetivo={s.objetivo}
                favorito={favoritos.some((x) => x.id === o.piso.id)}
                onFavorito={() => favoritosAcciones.alternar(o.piso.id)}
              />
            </li>
          ))}
        </ul>
      ) : deEstaAlerta.length === 0 ? (
        <Vacio
          titulo={alerta ? "Aún no hay pisos para esta alerta" : "Aún no tienes alertas"}
          texto={
            alerta
              ? "Clau la está vigilando. En cuanto aparezca una oportunidad, saldrá aquí y te avisará."
              : "Crea una alerta con tus números y Clau empezará a buscar oportunidades."
          }
          accion={
            !alerta && (
              <Link href="/panel/alertas/nueva" className="mt-2 rounded-[10px] bg-pino px-5 py-3 text-[15px] font-medium text-white hover:bg-pino-oscuro">
                Nueva alerta
              </Link>
            )
          }
        />
      ) : (
        <Vacio
          titulo="Ningún piso con estos filtros"
          texto="Prueba a bajar la rentabilidad mínima o quitar algún filtro. Clau seguirá vigilando."
          accion={
            <button type="button" onClick={() => setF(INICIALES)} className="mt-2 rounded-[10px] bg-pino px-5 py-3 text-[15px] font-medium text-white hover:bg-pino-oscuro">
              Quitar filtros
            </button>
          }
        />
      )}

      <p className="text-[13px] text-gris">
        Estimaciones antes de impuestos con tus supuestos de{" "}
        <Link href="/panel/ajustes#numeros" className="font-medium text-pino underline-offset-4 hover:underline">
          Ajustes
        </Link>
        . Datos de ejemplo: el motor aún no está conectado.
      </p>
    </main>
  );
}

/* ───────────── Tarjeta de piso ───────────── */

export const TAG_ENCAJE: Record<Encaje, { tone: "encaja" | "medias" | "no"; texto: string }> = {
  encaja: { tone: "encaja", texto: "Encaja" },
  medias: { tone: "medias", texto: "A medias" },
  no: { tone: "no", texto: "No encaja" },
};

function TarjetaPiso({ o, objetivo, favorito, onFavorito }: { o: Oportunidad; objetivo: number; favorito: boolean; onFavorito: () => void }) {
  const { piso: p, analisis: a } = o;
  const t = TAG_ENCAJE[o.encaje];
  const nuevo = p.minutos < 60;
  const estado = ESTADOS_PISO.find((e) => e.id === p.estado)!;
  const margenNegociar = a.precioMaximo - p.precio;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[18px] border border-linea bg-white transition-shadow hover:shadow-[0_12px_32px_-12px_rgba(15,26,23,0.18)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-brote">
        <Image
          src={p.foto}
          alt={`Salón del piso en ${p.calle}, ${p.barrio}`}
          fill
          sizes="(min-width: 1400px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          placeholder="blur"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Tag tone={t.tone}>{t.texto}</Tag>
          {nuevo && <Tag tone="nuevo">Nuevo</Tag>}
        </div>
        <button
          type="button"
          onClick={onFavorito}
          aria-pressed={favorito}
          aria-label={favorito ? `Quitar ${p.calle} de favoritos` : `Guardar ${p.calle} en favoritos`}
          className="absolute top-2.5 right-2.5 z-10 flex size-10 items-center justify-center rounded-full bg-white/95 text-tinta transition-colors hover:bg-white"
        >
          <IconoCorazon lleno={favorito} className={`size-5 ${favorito ? "text-pino" : ""}`} />
        </button>
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
          <Tag tone="oscuro">{estado.corto}</Tag>
          {p.bajada && <Tag tone="oscuro">↓ {fmt(p.bajada)} €</Tag>}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-display text-[26px] leading-none font-extrabold tracking-[-0.02em] tabular-nums">{eur(p.precio)}</p>
            <p className="text-[13px] text-gris tabular-nums">{fmt(Math.round(p.precio / p.m2))} €/m²</p>
          </div>
          <h3 className="truncate text-[15px] font-medium" title={`${p.calle} · ${p.barrio}`}>
            {/* El enlace cubre toda la tarjeta; el corazón queda por encima */}
            <Link href={`/panel/pisos/${p.id}`} className="after:absolute after:inset-0 after:content-['']">
              {p.calle} · {p.barrio}
            </Link>
          </h3>
          <p className="text-sm text-gris">
            {p.habitaciones} hab · {p.m2} m² · {p.planta}
            {p.ascensor ? " · ascensor" : ""}
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-[12px] bg-linea text-center">
          <Metrica titulo="Beneficio" valor={miles(a.beneficio)} tono={a.beneficio < 0 ? "text-aviso" : "text-tinta"} />
          <Metrica titulo="Rentab." valor={pct(a.rentabilidad)} tono={a.rentabilidad < 0 ? "text-aviso" : a.rentabilidad >= objetivo ? "text-pino" : "text-tinta"} />
          <Metrica titulo="Venta est." valor={miles(a.venta)} tono="text-tinta" />
        </dl>

        <p className="text-[13px] text-gris">
          {margenNegociar >= 0 ? (
            <>
              Para tu {objetivo} %, hasta <span className="font-medium text-tinta">{eur(a.precioMaximo)}</span>
            </>
          ) : (
            <>
              Para tu {objetivo} % habría que bajarlo <span className="font-medium text-aviso">{eur(-margenNegociar)}</span>
            </>
          )}
        </p>
        {o.falta.length > 0 && (
          <p className="text-[13px] text-gris">
            Le falta: <span className="text-tinta">{lista(o.falta)}</span>
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-linea-suave pt-3 text-[13px] text-gris">
          <span className={p.dias >= DIAS_NEGOCIABLE ? "font-medium text-tinta" : ""}>{diasTexto(p.dias)}</span>
          <span className="shrink-0">{haceTexto(p.minutos)}</span>
        </div>
      </div>
    </article>
  );
}

function Metrica({ titulo, valor, tono }: { titulo: string; valor: string; tono: string }) {
  return (
    <div className="flex flex-col gap-0.5 bg-niebla px-2 py-2">
      <dt className="text-[11px] tracking-[0.04em] text-gris uppercase">{titulo}</dt>
      <dd className={`text-[15px] font-medium tabular-nums ${tono}`}>{valor}</dd>
    </div>
  );
}

function Vacio({ titulo, texto, accion }: { titulo: string; texto: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[18px] border border-dashed border-linea bg-white px-6 py-16 text-center">
      <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">{titulo}</p>
      <p className="max-w-[420px] text-[15px] text-gris">{texto}</p>
      {accion}
    </div>
  );
}

function IconoLupa({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className} aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function IconoAjustes({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className} aria-hidden>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}
