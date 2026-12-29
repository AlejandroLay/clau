"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Tag, euros } from "@/components/ui";
import { Campo, Interruptor, Pastilla } from "@/components/panel/controles";
import { IconoCorazon } from "@/components/panel/iconos";
import { useAjustes } from "@/lib/ajustes";
import { favoritosAcciones, useFavoritos } from "@/lib/favoritos";
import type { Encaje } from "@/lib/ejemplo";
import { imprescindiblesDe, precioTexto, zonaTexto } from "@/lib/alertas";
import { useAlertas } from "@/lib/alertas-store";
import {
  PORTALES,
  difZona,
  haceTexto,
  pisosEncontrados,
  type PisoEncontrado,
  type Portal,
} from "@/lib/pisos";

/* ───────────── Tipos y estado de los filtros ───────────── */

type EncajeFiltro = "todos" | Encaje;
type Orden = "recientes" | "precio-asc" | "precio-desc" | "zona" | "encaje";
type Extra = "ascensor" | "terraza" | "exterior";

type Filtros = {
  texto: string;
  encaje: EncajeFiltro;
  precioMax: number; // PRECIO_TOPE = sin límite
  habMin: number;
  m2Min: number;
  extras: Extra[];
  portales: Portal[];
  soloBajadas: boolean;
  soloBajoZona: boolean;
};

const PRECIO_MIN = 150000;
const PRECIO_TOPE = 400000;

const INICIALES: Filtros = {
  texto: "",
  encaje: "todos",
  precioMax: PRECIO_TOPE,
  habMin: 0,
  m2Min: 0,
  extras: [],
  portales: [],
  soloBajadas: false,
  soloBajoZona: false,
};

const ORDENES: { id: Orden; texto: string }[] = [
  { id: "recientes", texto: "Más recientes" },
  { id: "encaje", texto: "Mejor encaje" },
  { id: "zona", texto: "Más baratos frente a la zona" },
  { id: "precio-asc", texto: "Precio: de menor a mayor" },
  { id: "precio-desc", texto: "Precio: de mayor a menor" },
];

const ENCAJES: { id: EncajeFiltro; texto: string }[] = [
  { id: "todos", texto: "Todos" },
  { id: "encaja", texto: "Encaja" },
  { id: "medias", texto: "A medias" },
  { id: "no", texto: "No encaja" },
];

const PESO_ENCAJE: Record<Encaje, number> = { encaja: 0, medias: 1, no: 2 };

function pasaFiltros(p: PisoEncontrado, f: Filtros, ignorarEncaje = false) {
  const q = f.texto.trim().toLowerCase();
  if (q && !`${p.calle} ${p.barrio} ${p.ciudad}`.toLowerCase().includes(q)) return false;
  if (!ignorarEncaje && f.encaje !== "todos" && p.encaje !== f.encaje) return false;
  if (f.precioMax < PRECIO_TOPE && p.precio > f.precioMax) return false;
  if (p.habitaciones < f.habMin) return false;
  if (p.m2 < f.m2Min) return false;
  if (f.extras.some((e) => !p[e])) return false;
  if (f.portales.length && !p.portales.some((x) => f.portales.includes(x))) return false;
  if (f.soloBajadas && !p.bajada) return false;
  if (f.soloBajoZona && difZona(p) >= 0) return false;
  return true;
}

function ordenar(lista: PisoEncontrado[], orden: Orden) {
  const l = [...lista];
  switch (orden) {
    case "precio-asc":
      return l.sort((a, b) => a.precio - b.precio);
    case "precio-desc":
      return l.sort((a, b) => b.precio - a.precio);
    case "zona":
      return l.sort((a, b) => difZona(a) - difZona(b));
    case "encaje":
      return l.sort((a, b) => PESO_ENCAJE[a.encaje] - PESO_ENCAJE[b.encaje] || a.minutos - b.minutos);
    default:
      return l.sort((a, b) => a.minutos - b.minutos);
  }
}

/** Cuántos filtros del panel desplegable están activos (para el botón «Filtros»). */
function cuentaAvanzados(f: Filtros) {
  return (
    Number(f.precioMax < PRECIO_TOPE) +
    Number(f.habMin > 0) +
    Number(f.m2Min > 0) +
    f.extras.length +
    f.portales.length +
    Number(f.soloBajadas) +
    Number(f.soloBajoZona)
  );
}

const fmt = (n: number) => new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(n);

/* ───────────── Componente principal ───────────── */

export function PisosExplorer() {
  const { alertas } = useAlertas();
  const [elegida, setElegida] = useState<string | null>(null);
  // Por defecto, la primera alerta que ya tenga pisos encontrados.
  const busqueda =
    (elegida && alertas.some((a) => a.id === elegida) ? elegida : null) ??
    alertas.find((a) => pisosEncontrados.some((p) => p.busqueda === a.id))?.id ??
    alertas[0]?.id ??
    "";
  const alerta = alertas.find((a) => a.id === busqueda);
  const [f, setF] = useState<Filtros>(INICIALES);
  const [orden, setOrden] = useState<Orden>("recientes");
  const [panelAbierto, setPanelAbierto] = useState(true);
  const favoritos = useFavoritos();
  const { ocultarDescartados } = useAjustes();
  const descartados = new Set(favoritos.filter((x) => x.estado === "descartado").map((x) => x.id));

  const set = <K extends keyof Filtros>(k: K, v: Filtros[K]) => setF((prev) => ({ ...prev, [k]: v }));
  const alternar = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v]);

  const deEstaBusqueda = pisosEncontrados.filter(
    (p) => p.busqueda === busqueda && !(ocultarDescartados && descartados.has(p.id)),
  );
  const sinEncaje = deEstaBusqueda.filter((p) => pasaFiltros(p, f, true));
  const resultados = ordenar(
    sinEncaje.filter((p) => f.encaje === "todos" || p.encaje === f.encaje),
    orden,
  );
  const cuenta = (e: EncajeFiltro) => (e === "todos" ? sinEncaje.length : sinEncaje.filter((p) => p.encaje === e).length);
  const nAvanzados = cuentaAvanzados(f);
  const hayFiltros = nAvanzados > 0 || f.texto !== "" || f.encaje !== "todos";
  const resumenBusqueda = alerta && [zonaTexto(alerta), precioTexto(alerta), ...imprescindiblesDe(alerta)].join(" · ");

  return (
    <main className="@container flex flex-col gap-6 px-6 py-8 md:px-10">
      {/* Cabecera */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em]">Pisos encontrados</h1>
          <p className="text-[15px] text-gris">Todo lo que Clau ha encontrado para tus alertas, medido contra lo que pides.</p>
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
      {resumenBusqueda && (
        <p className="-mt-2 text-sm text-gris">
          Pides: <span className="text-tinta">{resumenBusqueda}</span>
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
                    activo ? (e.id === "encaja" ? "bg-lima text-tinta" : "bg-white text-tinta shadow-[0_0_0_1px_var(--color-linea)]") : "text-gris hover:text-tinta"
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
            <Campo titulo="Precio máximo" valor={f.precioMax >= PRECIO_TOPE ? "Sin límite" : `Hasta ${fmt(f.precioMax)} €`}>
              <input
                type="range"
                aria-label="Precio máximo"
                min={PRECIO_MIN}
                max={PRECIO_TOPE}
                step={5000}
                value={f.precioMax}
                onChange={(e) => set("precioMax", Number(e.target.value))}
                className="w-full accent-pino"
              />
            </Campo>

            <Campo titulo="Metros mínimos" valor={f.m2Min === 0 ? "Cualquiera" : `Desde ${f.m2Min} m²`}>
              <input
                type="range"
                aria-label="Metros mínimos"
                min={0}
                max={120}
                step={5}
                value={f.m2Min}
                onChange={(e) => set("m2Min", Number(e.target.value))}
                className="w-full accent-pino"
              />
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

            <Campo titulo="Tiene que tener">
              <div className="flex flex-wrap gap-1.5">
                {(["ascensor", "terraza", "exterior"] as Extra[]).map((e) => (
                  <Pastilla key={e} activa={f.extras.includes(e)} onClick={() => set("extras", alternar(f.extras, e))}>
                    {e === "ascensor" ? "Ascensor" : e === "terraza" ? "Terraza" : "Exterior"}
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

            <Campo titulo="Oportunidades">
              <div className="flex flex-col gap-2.5">
                <Interruptor activo={f.soloBajoZona} onChange={(v) => set("soloBajoZona", v)}>
                  Solo por debajo de la zona
                </Interruptor>
                <Interruptor activo={f.soloBajadas} onChange={(v) => set("soloBajadas", v)}>
                  Solo con bajada de precio
                </Interruptor>
              </div>
            </Campo>
          </div>
        )}
      </section>

      {/* Resultado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px]" aria-live="polite">
          <strong className="font-medium tabular-nums">{resultados.length}</strong>{" "}
          {resultados.length === 1 ? "piso" : "pisos"}
          <span className="text-gris"> · de {deEstaBusqueda.length} encontrados para esta alerta</span>
        </p>
        {hayFiltros && (
          <button
            type="button"
            onClick={() => setF(INICIALES)}
            className="text-[15px] font-medium text-pino underline-offset-4 hover:underline"
          >
            Quitar filtros
          </button>
        )}
      </div>

      {resultados.length > 0 ? (
        <ul className="grid grid-cols-1 gap-5 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4">
          {resultados.map((p) => (
            <li key={p.id}>
              <TarjetaPiso
                piso={p}
                favorito={favoritos.some((x) => x.id === p.id)}
                onFavorito={() => favoritosAcciones.alternar(p.id)}
              />
            </li>
          ))}
        </ul>
      ) : deEstaBusqueda.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[18px] border border-dashed border-linea bg-white px-6 py-16 text-center">
          <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">
            {alerta ? "Aún no hay pisos para esta alerta" : "Aún no tienes alertas"}
          </p>
          <p className="max-w-[420px] text-[15px] text-gris">
            {alerta
              ? "Clau la está vigilando. En cuanto aparezca un piso que encaje, saldrá aquí y te avisará."
              : "Crea una alerta y Clau empezará a buscar pisos para ti."}
          </p>
          {!alerta && (
            <Link href="/panel/alertas/nueva" className="mt-2 rounded-[10px] bg-pino px-5 py-3 text-[15px] font-medium text-white hover:bg-pino-oscuro">
              Nueva alerta
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-[18px] border border-dashed border-linea bg-white px-6 py-16 text-center">
          <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">Ningún piso con estos filtros</p>
          <p className="max-w-[420px] text-[15px] text-gris">
            Prueba a subir el precio o quitar algún requisito. Clau seguirá vigilando y te avisará si aparece uno.
          </p>
          <button
            type="button"
            onClick={() => setF(INICIALES)}
            className="mt-2 rounded-[10px] bg-pino px-5 py-3 text-[15px] font-medium text-white hover:bg-pino-oscuro"
          >
            Quitar filtros
          </button>
        </div>
      )}

      <p className="text-[13px] text-gris">Datos de ejemplo: el motor de búsqueda aún no está conectado.</p>
    </main>
  );
}

/* ───────────── Tarjeta de piso ───────────── */

const TAG_ENCAJE: Record<Encaje, { tone: "encaja" | "medias" | "no"; texto: string }> = {
  encaja: { tone: "encaja", texto: "Encaja contigo" },
  medias: { tone: "medias", texto: "A medias" },
  no: { tone: "no", texto: "No encaja" },
};

function TarjetaPiso({ piso: p, favorito, onFavorito }: { piso: PisoEncontrado; favorito: boolean; onFavorito: () => void }) {
  const dif = difZona(p);
  const t = TAG_ENCAJE[p.encaje];
  const nuevo = p.minutos < 60;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-linea bg-white transition-shadow hover:shadow-[0_12px_32px_-12px_rgba(15,26,23,0.18)]">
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
          <Tag tone={t.tone}>
            {t.texto}
          </Tag>
        </div>
        <button
          type="button"
          onClick={onFavorito}
          aria-pressed={favorito}
          aria-label={favorito ? `Quitar ${p.calle} de favoritos` : `Guardar ${p.calle} en favoritos`}
          className="absolute top-2.5 right-2.5 flex size-10 items-center justify-center rounded-full bg-white/95 text-tinta transition-colors hover:bg-white"
        >
          <IconoCorazon lleno={favorito} className={`size-5 ${favorito ? "text-pino" : ""}`} />
        </button>
        {(p.bajada || nuevo) && (
          <div className="absolute bottom-3 left-3 flex gap-1.5">
            {p.bajada && <Tag tone="oscuro">↓ Bajó {fmt(p.bajada)} €</Tag>}
            {nuevo && <Tag tone="nuevo">Nuevo</Tag>}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-display text-[26px] leading-none font-extrabold tracking-[-0.02em] tabular-nums">{euros(p.precio)}</p>
          <p className="text-[13px] text-gris tabular-nums">{fmt(Math.round(p.precio / p.m2))} €/m²</p>
        </div>
        <h3 className="truncate text-[15px] font-medium" title={`${p.calle} · ${p.barrio}`}>
          {p.calle} · {p.barrio}
        </h3>
        <p className="text-sm text-gris">
          {p.habitaciones} hab · {p.banos} {p.banos === 1 ? "baño" : "baños"} · {p.m2} m² · {p.planta}
        </p>
        <ul className="flex flex-wrap gap-1.5 pt-0.5" aria-label="Características">
          <li>
            <Tag tone={dif < 0 ? "brote" : dif > 0 ? "aviso" : "no"} className="px-2 py-1 text-xs">
              {dif === 0 ? "= zona" : `${dif < 0 ? "−" : "+"}${Math.abs(dif)} % zona`}
            </Tag>
          </li>
          <li><Caracteristica si={p.ascensor}>Ascensor</Caracteristica></li>
          {p.terraza && <li><Caracteristica si>Terraza</Caracteristica></li>}
          {!p.exterior && <li><Caracteristica si={false}>Interior</Caracteristica></li>}
        </ul>
        {p.falta && <p className="text-[13px] text-gris">Le falta: <span className="text-tinta">{p.falta}</span></p>}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-linea-suave pt-3 text-[13px] text-gris">
          <span className="truncate">{p.portales.join(" · ")}</span>
          <span className="shrink-0">{haceTexto(p.minutos)}</span>
        </div>
      </div>
    </article>
  );
}

/* ───────────── Piezas pequeñas ───────────── */

function Caracteristica({ si, children }: { si: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${si ? "bg-niebla text-tinta" : "bg-niebla text-gris line-through decoration-gris-claro"}`}>
      {children}
    </span>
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
