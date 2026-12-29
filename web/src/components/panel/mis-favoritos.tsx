"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { Tag, euros } from "@/components/ui";
import { Segmentado } from "@/components/panel/controles";
import { IconoCorazon } from "@/components/panel/iconos";
import type { Encaje } from "@/lib/ejemplo";
import { ESTADOS, favoritos as almacenFavoritos, favoritosAcciones, useFavoritos, type EstadoFavorito, type Favorito } from "@/lib/favoritos";
import { difZona, haceTexto, pisosEncontrados, type PisoEncontrado } from "@/lib/pisos";

type Vista = "tarjetas" | "comparar";
type FiltroEstado = "todos" | EstadoFavorito;
type Guardado = { fav: Favorito; piso: PisoEncontrado };

const fmt = (n: number) => new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(n);

const TAG_ENCAJE: Record<Encaje, { tone: "encaja" | "medias" | "no"; texto: string }> = {
  encaja: { tone: "encaja", texto: "Encaja contigo" },
  medias: { tone: "medias", texto: "A medias" },
  no: { tone: "no", texto: "No encaja" },
};

/** Color del punto de cada estado de seguimiento. */
const PUNTO: Record<EstadoFavorito, string> = {
  "por-ver": "bg-gris-claro",
  visita: "bg-lima shadow-[inset_0_0_0_1px_rgba(15,26,23,0.25)]",
  visto: "bg-pino",
  descartado: "bg-aviso",
};

export function MisFavoritos() {
  const favs = useFavoritos();
  const [vista, setVista] = useState<Vista>("tarjetas");
  const [filtro, setFiltro] = useState<FiltroEstado>("todos");
  const [quitado, setQuitado] = useState<Favorito | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined);

  const guardados: Guardado[] = [...favs]
    .sort((a, b) => b.guardado - a.guardado)
    .flatMap((fav) => {
      const piso = pisosEncontrados.find((p) => p.id === fav.id);
      return piso ? [{ fav, piso }] : [];
    });
  const visibles = guardados.filter((g) => filtro === "todos" || g.fav.estado === filtro);
  const cuenta = (e: FiltroEstado) => (e === "todos" ? guardados.length : guardados.filter((g) => g.fav.estado === e).length);

  function quitar(fav: Favorito) {
    favoritosAcciones.alternar(fav.id);
    setQuitado(fav);
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setQuitado(null), 6000);
  }
  function deshacer() {
    if (!quitado) return;
    const f = quitado;
    almacenFavoritos.actualizar((l) => (l.some((x) => x.id === f.id) ? l : [f, ...l]));
    setQuitado(null);
  }

  return (
    <main className="@container flex flex-col gap-6 px-6 py-8 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em]">Favoritos</h1>
          <p className="text-[15px] text-gris">Tu lista corta. Apunta en qué punto está cada piso y compáralos para decidir.</p>
        </div>
        {guardados.length > 0 && (
          <Segmentado
            nombre="vista"
            etiqueta="Vista"
            valor={vista}
            onChange={setVista}
            claro
            tono="pino"
            opciones={[
              { id: "tarjetas", texto: "Tarjetas" },
              { id: "comparar", texto: "Comparar" },
            ]}
          />
        )}
      </div>

      {guardados.length === 0 ? (
        <Vacio
          titulo="Aún no has guardado ningún piso"
          texto="Pulsa el corazón de un piso en «Pisos encontrados» y aparecerá aquí para seguirlo y compararlo."
          accion={
            <Link href="/panel/pisos" className="mt-2 rounded-[10px] bg-pino px-5 py-3 text-[15px] font-medium text-white hover:bg-pino-oscuro">
              Ver pisos encontrados
            </Link>
          }
        />
      ) : (
        <>
          <Segmentado
            nombre="estado"
            etiqueta="Estado"
            valor={filtro}
            onChange={setFiltro}
            claro
            tono="lima"
            opciones={[{ id: "todos" as FiltroEstado, texto: `Todos ${cuenta("todos")}` }, ...ESTADOS.map((e) => ({ id: e.id, texto: `${e.texto} ${cuenta(e.id)}` }))]}
          />

          {visibles.length === 0 ? (
            <Vacio
              titulo="Nada en este estado"
              texto="Cambia el estado de un favorito desde su tarjeta y aparecerá aquí."
              accion={
                <button type="button" onClick={() => setFiltro("todos")} className="mt-2 text-[15px] font-medium text-pino underline-offset-4 hover:underline">
                  Ver todos
                </button>
              }
            />
          ) : vista === "tarjetas" ? (
            <ul className="grid grid-cols-1 gap-5 @3xl:grid-cols-2 @6xl:grid-cols-3">
              {visibles.map((g) => (
                <li key={g.fav.id}>
                  <TarjetaFavorito g={g} onQuitar={() => quitar(g.fav)} />
                </li>
              ))}
            </ul>
          ) : (
            <Comparador guardados={visibles} />
          )}
        </>
      )}

      <p className="text-[13px] text-gris">Prototipo: los favoritos se guardan solo en este navegador.</p>

      {quitado && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-5 rounded-[12px] bg-tinta px-5 py-3.5 text-[15px] text-white shadow-[0_12px_32px_-8px_rgba(15,26,23,0.4)]"
        >
          Quitado de favoritos
          <button type="button" onClick={deshacer} className="font-medium text-lima underline-offset-4 hover:underline">
            Deshacer
          </button>
        </div>
      )}
    </main>
  );
}

/* ───────────── Tarjeta ───────────── */

function TarjetaFavorito({ g, onQuitar }: { g: Guardado; onQuitar: () => void }) {
  const { fav, piso: p } = g;
  const dif = difZona(p);
  const t = TAG_ENCAJE[p.encaje];
  const descartado = fav.estado === "descartado";
  const idNota = `nota-${fav.id}`;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[18px] border border-linea bg-white">
      <div className="relative aspect-[16/10] overflow-hidden bg-brote">
        <Image
          src={p.foto}
          alt={`Salón del piso en ${p.calle}, ${p.barrio}`}
          fill
          sizes="(min-width: 1400px) 30vw, (min-width: 900px) 45vw, 100vw"
          placeholder="blur"
          className={`object-cover transition-[filter] ${descartado ? "grayscale" : ""}`}
        />
        <div className="absolute top-3 left-3">
          <Tag tone={t.tone}>{t.texto}</Tag>
        </div>
        <button
          type="button"
          onClick={onQuitar}
          aria-label={`Quitar ${p.calle} de favoritos`}
          className="absolute top-2.5 right-2.5 flex size-10 items-center justify-center rounded-full bg-white/95 text-pino transition-colors hover:bg-white"
        >
          <IconoCorazon lleno className="size-5" />
        </button>
        {p.bajada && (
          <div className="absolute bottom-3 left-3">
            <Tag tone="oscuro">↓ Bajó {fmt(p.bajada)} €</Tag>
          </div>
        )}
      </div>

      <div className={`flex flex-1 flex-col gap-3 p-4 ${descartado ? "text-gris" : ""}`}>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className={`font-display text-[26px] leading-none font-extrabold tracking-[-0.02em] tabular-nums ${descartado ? "line-through decoration-2" : ""}`}>
              {euros(p.precio)}
            </p>
            <p className="text-[13px] text-gris tabular-nums">{fmt(Math.round(p.precio / p.m2))} €/m²</p>
          </div>
          <h2 className="truncate text-[15px] font-medium" title={`${p.calle} · ${p.barrio}`}>
            {p.calle} · {p.barrio}
          </h2>
          <p className="text-sm text-gris">
            {p.habitaciones} hab · {p.banos} {p.banos === 1 ? "baño" : "baños"} · {p.m2} m² · {p.planta}
            {p.ascensor ? " · ascensor" : ""}
          </p>
          <p className={`text-sm font-medium ${dif < 0 ? "text-pino" : dif > 0 ? "text-aviso" : "text-gris"}`}>
            {dif === 0 ? "Al precio de la zona" : `${Math.abs(dif)} % ${dif < 0 ? "más barato" : "más caro"} que la zona`}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`estado-${fav.id}`} className="text-[13px] font-medium text-gris">
            Estado
          </label>
          <div className="relative">
            <span aria-hidden className={`pointer-events-none absolute top-1/2 left-3 size-2.5 -translate-y-1/2 rounded-full ${PUNTO[fav.estado]}`} />
            <select
              id={`estado-${fav.id}`}
              value={fav.estado}
              onChange={(e) => favoritosAcciones.cambiar(fav.id, { estado: e.target.value as EstadoFavorito })}
              className="h-10 w-full rounded-[10px] border border-linea bg-white pr-3 pl-8 text-[15px] font-medium text-tinta"
            >
              {ESTADOS.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.texto}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={idNota} className="text-[13px] font-medium text-gris">
            Tu nota
          </label>
          <textarea
            id={idNota}
            value={fav.nota}
            onChange={(e) => favoritosAcciones.cambiar(fav.id, { nota: e.target.value })}
            rows={2}
            maxLength={280}
            placeholder="Qué te gustó, a quién llamar, dudas…"
            className="resize-none rounded-[10px] border border-transparent bg-niebla px-3 py-2.5 text-sm text-tinta placeholder:text-gris focus:border-linea focus:bg-white"
          />
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-linea-suave pt-3 text-[13px] text-gris">
          <span className="truncate">{p.portales.join(" · ")}</span>
          <span className="shrink-0">Encontrado {haceTexto(p.minutos)}</span>
        </div>
      </div>
    </article>
  );
}

/* ───────────── Comparador ───────────── */

type Fila = {
  titulo: string;
  valor: (g: Guardado) => ReactNode;
  /** Número para elegir el mejor; sin esto la fila no se resalta. */
  puntua?: (g: Guardado) => number;
  mejor?: "menor" | "mayor";
};

const si = (v: boolean) => (v ? "Sí" : "No");
const PESO_ENCAJE: Record<Encaje, number> = { encaja: 2, medias: 1, no: 0 };

const FILAS: Fila[] = [
  { titulo: "Precio", valor: (g) => euros(g.piso.precio), puntua: (g) => g.piso.precio, mejor: "menor" },
  { titulo: "€/m²", valor: (g) => `${fmt(Math.round(g.piso.precio / g.piso.m2))} €`, puntua: (g) => g.piso.precio / g.piso.m2, mejor: "menor" },
  {
    titulo: "Frente a la zona",
    valor: (g) => {
      const d = difZona(g.piso);
      return d === 0 ? "= zona" : `${d < 0 ? "−" : "+"}${Math.abs(d)} %`;
    },
    puntua: (g) => difZona(g.piso),
    mejor: "menor",
  },
  { titulo: "Metros", valor: (g) => `${g.piso.m2} m²`, puntua: (g) => g.piso.m2, mejor: "mayor" },
  { titulo: "Habitaciones", valor: (g) => g.piso.habitaciones, puntua: (g) => g.piso.habitaciones, mejor: "mayor" },
  { titulo: "Baños", valor: (g) => g.piso.banos, puntua: (g) => g.piso.banos, mejor: "mayor" },
  { titulo: "Planta", valor: (g) => g.piso.planta },
  { titulo: "Ascensor", valor: (g) => si(g.piso.ascensor), puntua: (g) => Number(g.piso.ascensor), mejor: "mayor" },
  { titulo: "Terraza", valor: (g) => si(g.piso.terraza), puntua: (g) => Number(g.piso.terraza), mejor: "mayor" },
  { titulo: "Exterior", valor: (g) => si(g.piso.exterior), puntua: (g) => Number(g.piso.exterior), mejor: "mayor" },
  {
    titulo: "Encaje",
    valor: (g) => {
      const t = TAG_ENCAJE[g.piso.encaje];
      return <Tag tone={t.tone} className="px-2 py-0.5 text-xs">{t.texto}</Tag>;
    },
    puntua: (g) => PESO_ENCAJE[g.piso.encaje],
    mejor: "mayor",
  },
  {
    titulo: "Estado",
    valor: (g) => (
      <span className="inline-flex items-center gap-2">
        <span aria-hidden className={`size-2.5 rounded-full ${PUNTO[g.fav.estado]}`} />
        {ESTADOS.find((e) => e.id === g.fav.estado)?.texto}
      </span>
    ),
  },
  { titulo: "Portales", valor: (g) => g.piso.portales.join(", ") },
];

function Comparador({ guardados }: { guardados: Guardado[] }) {
  return (
    <div className="flex flex-col gap-3">
      {/* relative: contiene los textos solo para lector (absolutos) dentro del scroll, sin ensanchar la página */}
      <div className="relative overflow-x-auto rounded-[18px] border border-linea bg-white">
        <table className="w-full border-collapse text-[15px]">
          <caption className="sr-only">Comparación de tus pisos favoritos</caption>
          <thead>
            <tr>
              <td className="sticky left-0 z-[1] w-[150px] min-w-[150px] border-b border-linea bg-white" />
              {guardados.map((g) => (
                <th key={g.fav.id} scope="col" className="min-w-[190px] border-b border-linea p-3 text-left align-top font-medium">
                  <div className="relative mb-2.5 aspect-[16/10] overflow-hidden rounded-[10px] bg-brote">
                    <Image src={g.piso.foto} alt="" fill sizes="200px" placeholder="blur" className="object-cover" />
                  </div>
                  <span className="block text-sm leading-snug">{g.piso.calle}</span>
                  <span className="block text-[13px] font-normal text-gris">{g.piso.barrio}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FILAS.map((f) => {
              const puntos = f.puntua ? guardados.map(f.puntua) : [];
              const objetivo = f.mejor === "menor" ? Math.min(...puntos) : Math.max(...puntos);
              const hayDiferencia = puntos.length > 1 && new Set(puntos).size > 1;
              return (
                <tr key={f.titulo} className="border-b border-linea-suave last:border-0">
                  <th scope="row" className="sticky left-0 z-[1] bg-white px-4 py-3 text-left text-sm font-medium text-gris">
                    {f.titulo}
                  </th>
                  {guardados.map((g, i) => {
                    const esMejor = hayDiferencia && puntos[i] === objetivo;
                    return (
                      <td key={g.fav.id} className="px-3 py-1.5 tabular-nums">
                        <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 ${esMejor ? "bg-lima font-medium" : ""}`}>
                          {f.valor(g)}
                          {esMejor && <span className="sr-only">(el mejor)</span>}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="flex items-center gap-2 text-[13px] text-gris">
        <span aria-hidden className="inline-block size-3 rounded-sm bg-lima" /> El mejor valor de cada fila entre los que comparas.
      </p>
    </div>
  );
}

/* ───────────── Vacío ───────────── */

function Vacio({ titulo, texto, accion }: { titulo: string; texto: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[18px] border border-dashed border-linea bg-white px-6 py-16 text-center">
      <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">{titulo}</p>
      <p className="max-w-[420px] text-[15px] text-gris">{texto}</p>
      {accion}
    </div>
  );
}
