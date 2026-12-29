"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { ClauSymbol } from "@/components/brand/logo";
import { Tag, euros } from "@/components/ui";
import { Campo, Interruptor, Pastilla, Segmentado, TarjetasOpcion } from "@/components/panel/controles";
import {
  BARRIOS,
  BORRADOR_INICIAL,
  EXTRAS,
  nombreAuto,
  PRECIO,
  lista,
  simular,
  type BorradorAlerta,
  type Canal,
  type Ciudad,
  type Evaluacion,
  type Nivel,
  type Operacion,
} from "@/lib/alertas";
import { PORTALES, difZona, pisosEncontrados } from "@/lib/pisos";
import { alertasStore } from "@/lib/alertas-store";

const fmt = (n: number) => new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(n);

const NIVELES: { id: Nivel; texto: string; activo: string }[] = [
  { id: "da-igual", texto: "Da igual", activo: "peer-checked:bg-white peer-checked:text-tinta peer-checked:shadow-[0_0_0_1px_var(--color-linea)]" },
  { id: "deseable", texto: "Me gustaría", activo: "peer-checked:bg-lima peer-checked:text-tinta" },
  { id: "imprescindible", texto: "Imprescindible", activo: "peer-checked:bg-pino peer-checked:text-white" },
];

const CANAL_TEXTO: Record<Canal, string> = { telegram: "Telegram", correo: "correo", movil: "el móvil" };

export function CreadorAlerta() {
  const router = useRouter();
  const [b, setB] = useState<BorradorAlerta>(BORRADOR_INICIAL);
  const [guardando, setGuardando] = useState(false);

  const set = <K extends keyof BorradorAlerta>(k: K, v: BorradorAlerta[K]) => setB((prev) => ({ ...prev, [k]: v }));
  const alternar = <T,>(l: T[], v: T) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

  const rango = PRECIO[b.operacion];
  const precioTexto = b.operacion === "compra" ? euros(b.precioMax) : `${euros(b.precioMax)}/mes`;
  const sim = simular(pisosEncontrados, b);

  function cambiarOperacion(op: Operacion) {
    setB((prev) => ({ ...prev, operacion: op, precioMax: PRECIO[op].inicial }));
  }
  function cambiarCiudad(c: Ciudad) {
    setB((prev) => ({ ...prev, ciudad: c, barrios: [] }));
  }

  function crear(e: FormEvent) {
    e.preventDefault();
    setGuardando(true);
    alertasStore.crear(b);
    router.push("/panel/alertas");
  }

  return (
    <main className="@container flex flex-col gap-6 px-6 py-8 md:px-10">
      <div className="flex flex-col gap-2">
        <Link href="/panel/alertas" className="w-fit text-sm font-medium text-gris hover:text-tinta">
          ← Mis alertas
        </Link>
        <h1 className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em]">Nueva alerta</h1>
        <p className="max-w-[560px] text-[15px] text-gris">
          Dile a Clau qué buscar y cuándo avisar. A la derecha ves en vivo cómo queda y qué te habría llegado esta semana. Se
          guardará como una alerta más en Mis alertas.
        </p>
      </div>

      <form onSubmit={crear} noValidate className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* 1 · Nombre */}
          <Paso n={1} titulo="Ponle nombre" detalle="Para reconocerla en Mis alertas. Si lo dejas vacío, Clau le pone uno.">
            <div className="flex max-w-[420px] flex-col gap-1.5">
              <label htmlFor="nombre-alerta" className="sr-only">
                Nombre de la alerta
              </label>
              <input
                id="nombre-alerta"
                value={b.nombre}
                onChange={(e) => set("nombre", e.target.value)}
                placeholder={nombreAuto(b)}
                maxLength={60}
                className="h-11 rounded-[10px] border border-linea bg-white px-3 text-[15px] placeholder:text-gris"
              />
            </div>
          </Paso>

          {/* 2 · Dónde */}
          <Paso n={2} titulo="Dónde busca" detalle="Si no marcas barrios, Clau mira toda la ciudad.">
            <div className="grid gap-5 @lg:grid-cols-2">
              <Campo titulo="Operación">
                <Segmentado
                  nombre="operacion"
                  etiqueta="Operación"
                  valor={b.operacion}
                  onChange={cambiarOperacion}
                  opciones={[
                    { id: "compra", texto: "Comprar" },
                    { id: "alquiler", texto: "Alquilar" },
                  ]}
                />
              </Campo>
              <Campo titulo="Ciudad">
                <Segmentado
                  nombre="ciudad"
                  etiqueta="Ciudad"
                  valor={b.ciudad}
                  onChange={cambiarCiudad}
                  opciones={(Object.keys(BARRIOS) as Ciudad[]).map((c) => ({ id: c, texto: c }))}
                />
              </Campo>
            </div>
            <Campo titulo="Barrios" valor={b.barrios.length ? `${b.barrios.length} elegidos` : "Toda la ciudad"}>
              <div className="flex flex-wrap gap-1.5">
                {BARRIOS[b.ciudad].map((barrio) => (
                  <Pastilla key={barrio} activa={b.barrios.includes(barrio)} onClick={() => set("barrios", alternar(b.barrios, barrio))}>
                    {barrio}
                  </Pastilla>
                ))}
              </div>
            </Campo>
          </Paso>

          {/* 3 · Lo básico */}
          <Paso n={3} titulo="Lo básico" detalle="Todo esto cuenta como imprescindible.">
            <div className="grid gap-x-8 gap-y-5 @lg:grid-cols-2">
              <Campo titulo="Precio máximo" valor={b.precioMax >= rango.max ? "Sin límite" : `Hasta ${precioTexto}`}>
                <input
                  type="range"
                  aria-label="Precio máximo"
                  min={rango.min}
                  max={rango.max}
                  step={rango.paso}
                  value={b.precioMax}
                  onChange={(e) => set("precioMax", Number(e.target.value))}
                  className="w-full accent-pino"
                />
                <div className="flex justify-between text-[13px] text-gris tabular-nums">
                  <span>{fmt(rango.min)} €</span>
                  <span>{fmt(rango.max)} €+</span>
                </div>
              </Campo>
              <Campo titulo="Metros mínimos" valor={b.m2Min === 0 ? "Cualquiera" : `Desde ${b.m2Min} m²`}>
                <input
                  type="range"
                  aria-label="Metros mínimos"
                  min={0}
                  max={150}
                  step={5}
                  value={b.m2Min}
                  onChange={(e) => set("m2Min", Number(e.target.value))}
                  className="w-full accent-pino"
                />
                <div className="flex justify-between text-[13px] text-gris tabular-nums">
                  <span>0 m²</span>
                  <span>150 m²</span>
                </div>
              </Campo>
              <Campo titulo="Habitaciones">
                <Segmentado
                  nombre="habitaciones"
                  etiqueta="Habitaciones mínimas"
                  valor={String(b.habMin)}
                  onChange={(v) => set("habMin", Number(v))}
                  opciones={[1, 2, 3, 4].map((n) => ({ id: String(n), texto: `${n}+` }))}
                />
              </Campo>
              <Campo titulo="Baños">
                <Segmentado
                  nombre="banos"
                  etiqueta="Baños mínimos"
                  valor={String(b.banosMin)}
                  onChange={(v) => set("banosMin", Number(v))}
                  opciones={[1, 2, 3].map((n) => ({ id: String(n), texto: `${n}+` }))}
                />
              </Campo>
            </div>
          </Paso>

          {/* 4 · Lo demás */}
          <Paso n={4} titulo="Lo demás" detalle="Decide qué es imprescindible y qué solo suma.">
            <ul className="flex flex-col divide-y divide-linea-suave">
              {EXTRAS.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 first:pt-0 last:pb-0">
                  <span className="text-[15px] font-medium">{e.texto}</span>
                  <Segmentado
                    nombre={`extra-${e.id}`}
                    etiqueta={e.texto}
                    valor={b.extras[e.id]}
                    onChange={(v) => set("extras", { ...b.extras, [e.id]: v })}
                    opciones={NIVELES}
                    compacto
                  />
                </li>
              ))}
            </ul>
            <ReglaEncaje />
          </Paso>

          {/* 5 · Cuándo avisar */}
          <Paso n={5} titulo="Cuándo avisar" detalle="Mejor pocos avisos buenos que muchos regulares.">
            <TarjetasOpcion
              nombre="avisar-si"
              etiqueta="Avisar si"
              valor={b.avisarSi}
              onChange={(v) => set("avisarSi", v)}
              opciones={[
                { id: "encaja", titulo: "Solo si encaja", detalle: "Cumple todo lo imprescindible." },
                { id: "medias", titulo: "También a medias", detalle: "Le falta una sola cosa." },
              ]}
            />
            <div className="flex flex-col gap-3.5">
              <Interruptor activo={b.soloBajoZona} onChange={(v) => set("soloBajoZona", v)} detalle="Que pida menos €/m² que los parecidos del barrio.">
                Solo si está por debajo del precio de la zona
              </Interruptor>
              <Interruptor activo={b.bajadas} onChange={(v) => set("bajadas", v)} detalle="Si un piso que encaja baja de precio, vuelve a avisar.">
                Avisar también de bajadas de precio
              </Interruptor>
            </div>
            <Campo titulo="Con qué frecuencia">
              <Segmentado
                nombre="frecuencia"
                etiqueta="Frecuencia"
                valor={b.frecuencia}
                onChange={(v) => set("frecuencia", v)}
                opciones={[
                  { id: "momento", texto: "Al momento" },
                  { id: "diario", texto: "Resumen diario" },
                  { id: "semanal", texto: "Resumen semanal" },
                ]}
              />
            </Campo>
          </Paso>

          {/* 6 · Por dónde */}
          <Paso n={6} titulo="Por dónde y en qué portales">
            <TarjetasOpcion
              nombre="canal"
              etiqueta="Canal"
              valor={b.canal}
              onChange={(v) => set("canal", v)}
              opciones={[
                { id: "telegram", titulo: "Telegram", detalle: "Un mensaje en tu chat con Clau." },
                { id: "correo", titulo: "Correo", detalle: "Un email con el piso o el resumen." },
                { id: "movil", titulo: "Móvil", detalle: "Notificación en la pantalla." },
              ]}
            />
            <Campo titulo="Portales" valor={b.portales.length === PORTALES.length ? "Todos" : `${b.portales.length} de ${PORTALES.length}`}>
              <div className="flex flex-wrap gap-1.5">
                {PORTALES.map((p) => (
                  <Pastilla
                    key={p}
                    activa={b.portales.includes(p)}
                    onClick={() => {
                      // Siempre queda al menos un portal marcado.
                      if (b.portales.length > 1 || !b.portales.includes(p)) set("portales", alternar(b.portales, p));
                    }}
                  >
                    {p}
                  </Pastilla>
                ))}
              </div>
              <p className="text-[13px] text-gris">Al menos uno. Si un piso sale en varios, Clau lo junta en un solo aviso.</p>
            </Campo>
          </Paso>
        </div>

        {/* Vista previa en vivo */}
        <aside aria-label="Vista previa de la alerta" className="flex flex-col gap-4 @4xl:sticky @4xl:top-6">
          <section className="flex flex-col gap-4 rounded-[18px] bg-tinta p-5 text-white">
            <h2 className="text-[13px] font-medium tracking-[0.08em] text-gris-claro uppercase">Así queda</h2>
            <Resumen b={b} precioTexto={precioTexto} oscuro />
          </section>

          <section className="flex flex-col gap-3.5 rounded-[18px] border border-linea bg-white p-5" aria-live="polite">
            <h2 className="text-[13px] font-medium tracking-[0.08em] text-gris uppercase">Con los pisos de esta semana</h2>
            {sim.sinDatos ? (
              <p className="text-sm text-gris">
                {b.operacion === "alquiler"
                  ? "Aún no hay pisos de alquiler de ejemplo para simular. Cuando el motor esté conectado verás aquí los reales."
                  : `Aún no hay pisos de ejemplo en ${b.ciudad}.`}
              </p>
            ) : (
              <>
                <p className="text-[15px]">
                  Te habrían llegado{" "}
                  <strong className="font-display text-[28px] leading-none font-extrabold tabular-nums">{sim.avisos.length}</strong>{" "}
                  {sim.avisos.length === 1 ? "aviso" : "avisos"} <span className="text-gris">de {sim.total} pisos vistos</span>
                </p>
                <BarraEncaje encaja={sim.encaja} medias={sim.medias} no={sim.no} />
              </>
            )}
          </section>

          <section className="flex flex-col gap-3 rounded-[18px] border border-linea bg-white p-5">
            <h2 className="text-[13px] font-medium tracking-[0.08em] text-gris uppercase">Así te llegará</h2>
            <VistaAviso b={b} avisos={sim.avisos} sinDatos={sim.sinDatos} />
          </section>

          <div className="flex flex-col gap-2.5">
            <button
              type="submit"
              disabled={guardando}
              className="h-12 rounded-[10px] bg-pino text-[15px] font-medium text-white transition-colors hover:bg-pino-oscuro disabled:opacity-60"
            >
              {guardando ? "Creando…" : "Crear alerta"}
            </button>
            <Link href="/panel/alertas" className="text-center text-sm font-medium text-gris hover:text-tinta">
              Cancelar
            </Link>
          </div>
        </aside>
      </form>
    </main>
  );
}

/* ───────────── Resumen en lenguaje normal ───────────── */

function Resumen({ b, precioTexto, oscuro = false }: { b: BorradorAlerta; precioTexto: string; oscuro?: boolean }) {
  const fuerte = oscuro ? "font-medium text-lima" : "font-medium text-pino";
  const imprescindibles = [
    `${b.habMin}+ ${b.habMin === 1 ? "habitación" : "habitaciones"}`,
    ...(b.banosMin > 1 ? [`${b.banosMin}+ baños`] : []),
    ...(b.m2Min > 0 ? [`desde ${b.m2Min} m²`] : []),
    ...EXTRAS.filter((e) => b.extras[e.id] === "imprescindible").map((e) => e.frase),
  ];
  const deseables = EXTRAS.filter((e) => b.extras[e.id] === "deseable").map((e) => e.texto.toLowerCase());
  const sinLimite = b.precioMax >= PRECIO[b.operacion].max;
  const cuando =
    b.frecuencia === "momento" ? "al momento" : b.frecuencia === "diario" ? "en un resumen cada mañana" : "en un resumen los lunes";
  return (
    <div className={`flex flex-col gap-3 text-[15px] leading-relaxed ${oscuro ? "text-menta" : "text-gris"}`}>
      <p>
        Clau te buscará pisos {b.operacion === "compra" ? "en venta" : "de alquiler"}{" "}
        {b.barrios.length ? (
          <>
            en <span className={fuerte}>{lista(b.barrios, "o")}</span> ({b.ciudad})
          </>
        ) : (
          <>
            en <span className={fuerte}>toda {b.ciudad}</span>
          </>
        )}
        {sinLimite ? ", sin tope de precio" : <>, de hasta <span className={fuerte}>{precioTexto}</span></>}, con{" "}
        <span className={fuerte}>{lista(imprescindibles)}</span>.
        {deseables.length > 0 && <> Si además tiene {lista(deseables)}, mejor.</>}
      </p>
      <p>
        Te avisará {b.avisarSi === "encaja" ? "solo cuando encaje" : "cuando encaje o esté a medias"}
        {b.soloBajoZona && " y esté por debajo de la zona"}, {cuando}, por {CANAL_TEXTO[b.canal]}.
        {b.bajadas && " También si baja de precio."}
      </p>
    </div>
  );
}

/* ───────────── Barra de encaje ───────────── */

function BarraEncaje({ encaja, medias, no }: { encaja: number; medias: number; no: number }) {
  const total = Math.max(1, encaja + medias + no);
  const tramos = [
    { n: encaja, color: "bg-lima", texto: "Encaja" },
    { n: medias, color: "bg-pino/35", texto: "A medias" },
    { n: no, color: "bg-gris-claro/60", texto: "No encaja" },
  ];
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-niebla" aria-hidden>
        {tramos.map((t) => t.n > 0 && <span key={t.texto} className={t.color} style={{ width: `${(t.n / total) * 100}%` }} />)}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
        {tramos.map((t) => (
          <li key={t.texto} className="flex items-center gap-1.5">
            <span className={`size-2.5 rounded-full ${t.color}`} aria-hidden />
            {t.texto} <span className="font-medium tabular-nums">{t.n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────── Vista previa del aviso ───────────── */

function lineaPiso(e: Evaluacion) {
  const dif = difZona(e.piso);
  return {
    titulo: `${e.piso.calle} · ${e.piso.barrio}`,
    precio: euros(e.piso.precio),
    zona: dif === 0 ? "= zona" : `${dif < 0 ? "−" : "+"}${Math.abs(dif)} % zona`,
    datos: `${e.piso.habitaciones} hab · ${e.piso.m2} m² · ${e.piso.planta}${e.piso.ascensor ? " con ascensor" : ""}`,
  };
}

function VistaAviso({ b, avisos, sinDatos }: { b: BorradorAlerta; avisos: Evaluacion[]; sinDatos: boolean }) {
  if (sinDatos || avisos.length === 0) {
    return (
      <p className="rounded-[12px] border border-dashed border-linea p-4 text-sm text-gris">
        {sinDatos
          ? "Cuando haya pisos con los que probar, aquí verás el aviso tal cual."
          : "Con estos requisitos no te habría llegado nada esta semana. Prueba a subir el precio o pasar algo de imprescindible a «me gustaría»."}
      </p>
    );
  }

  const primero = avisos[0];
  const l = lineaPiso(primero);
  const resumen = b.frecuencia !== "momento";
  const etiqueta = primero.encaje === "encaja" ? "Encaja contigo" : `A medias · falta ${lista(primero.falta)}`;
  const titular = resumen
    ? `${avisos.length} ${avisos.length === 1 ? "piso nuevo" : "pisos nuevos"} para ti`
    : `${etiqueta}: ${l.titulo}`;

  if (b.canal === "movil") {
    return (
      <div className="flex gap-3 rounded-[18px] bg-tinta p-3.5 text-white">
        <AvatarClau />
        <div className="flex min-w-0 flex-col gap-0.5 text-sm">
          <span className="flex justify-between gap-2 text-[13px] text-gris-claro">
            <span className="font-medium text-white">Clau</span> ahora
          </span>
          <span className="font-medium">{titular}</span>
          <span className="text-menta">
            {resumen ? avisos.slice(0, 3).map((a) => a.piso.calle).join(" · ") : `${l.precio} · ${l.zona} · ${l.datos}`}
          </span>
        </div>
      </div>
    );
  }

  if (b.canal === "correo") {
    return (
      <div className="flex flex-col overflow-hidden rounded-[12px] border border-linea text-sm">
        <div className="flex flex-col gap-0.5 border-b border-linea bg-niebla px-4 py-3">
          <span className="text-[13px] text-gris">De: Clau</span>
          <span className="font-medium">{titular}</span>
        </div>
        <div className="flex flex-col gap-3 p-4">
          {(resumen ? avisos.slice(0, 3) : [primero]).map((a) => (
            <FichaAviso key={a.piso.id} e={a} />
          ))}
          {resumen && avisos.length > 3 && <span className="text-[13px] text-gris">y {avisos.length - 3} más</span>}
        </div>
      </div>
    );
  }

  // Telegram
  return (
    <div className="flex flex-col gap-2 rounded-[14px] bg-brote p-3">
      <div className="flex items-center gap-2 text-[13px] font-medium text-pino">
        <AvatarClau pequeno /> Clau
      </div>
      <div className="flex flex-col gap-2.5 rounded-[12px] rounded-tl-[4px] bg-white p-3.5 text-sm">
        {resumen ? (
          <>
            <span className="font-medium">{titular}</span>
            {avisos.slice(0, 3).map((a) => (
              <FichaAviso key={a.piso.id} e={a} />
            ))}
            {avisos.length > 3 && <span className="text-[13px] text-gris">y {avisos.length - 3} más</span>}
          </>
        ) : (
          <FichaAviso e={primero} grande />
        )}
        <span className="self-end text-xs text-gris">9:41</span>
      </div>
    </div>
  );
}

function FichaAviso({ e, grande = false }: { e: Evaluacion; grande?: boolean }) {
  const l = lineaPiso(e);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <Tag tone={e.encaje === "encaja" ? "encaja" : "medias"} className="px-2 py-0.5 text-xs">
          {e.encaje === "encaja" ? "Encaja contigo" : `A medias · falta ${lista(e.falta)}`}
        </Tag>
        {e.ademas.length > 0 && <span className="text-xs text-pino">+ {lista(e.ademas)}</span>}
      </div>
      <span className="font-medium">{l.titulo}</span>
      <span className="tabular-nums">
        <span className={grande ? "font-display text-xl font-extrabold" : "font-medium"}>{l.precio}</span>{" "}
        <span className="text-gris">· {l.zona}</span>
      </span>
      <span className="text-[13px] text-gris">{l.datos}</span>
      {grande && <span className="mt-1 w-fit rounded-md bg-pino px-3 py-1.5 text-[13px] font-medium text-white">Ver piso</span>}
    </div>
  );
}

function AvatarClau({ pequeno = false }: { pequeno?: boolean }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-[10px] bg-lima text-tinta ${pequeno ? "size-6 rounded-md" : "size-10"}`}>
      <ClauSymbol style={{ height: pequeno ? 13 : 20, width: "auto" }} />
    </span>
  );
}

/* ───────────── Piezas pequeñas ───────────── */

function Paso({ n, titulo, detalle, children }: { n: number; titulo: string; detalle?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 rounded-[18px] border border-linea bg-white p-5 md:p-6">
      <div className="flex items-start gap-3.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brote text-sm font-medium text-pino tabular-nums">
          {n}
        </span>
        <div className="flex flex-col gap-0.5 pt-0.5">
          <h2 id={id} className="text-lg leading-tight font-medium">
            {titulo}
          </h2>
          {detalle && <p className="text-sm text-gris">{detalle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function ReglaEncaje() {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2 rounded-[12px] bg-niebla p-4 text-sm">
      <p className="flex items-center gap-2">
        <Tag tone="encaja" className="px-2 py-0.5 text-xs">Encaja</Tag> cumple todo lo imprescindible
      </p>
      <p className="flex items-center gap-2">
        <Tag tone="medias" className="px-2 py-0.5 text-xs">A medias</Tag> le falta una cosa
      </p>
      <p className="flex items-center gap-2">
        <Tag tone="no" className="px-2 py-0.5 text-xs">No encaja</Tag> le faltan dos o más
      </p>
    </div>
  );
}
