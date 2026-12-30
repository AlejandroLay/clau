"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Tag } from "@/components/ui";
import { IconoCorazon } from "@/components/panel/iconos";
import { TAG_ENCAJE } from "@/components/panel/pisos-explorer";
import { EXTRAS, lista } from "@/lib/alertas";
import { useAlertas } from "@/lib/alertas-store";
import { useSupuestos } from "@/lib/ajustes";
import { favoritosAcciones, useFavoritos } from "@/lib/favoritos";
import { ESTADOS_PISO, analizar, eur, eurSigno, mesesOperacion, pct, reformaPorM2 } from "@/lib/inversion";
import { oportunidadDe } from "@/lib/oportunidades";
import { diasTexto, difZona, pisoPorId, type PisoEncontrado } from "@/lib/pisos";

const fmt = (n: number) => new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(Math.round(n));

export function FichaPiso({ id }: { id: string }) {
  const p = pisoPorId(id);
  if (!p) {
    return (
      <main className="flex flex-col items-start gap-4 px-6 py-8 md:px-10">
        <h1 className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em]">Este piso ya no está</h1>
        <Link href="/panel/pisos" className="font-medium text-pino hover:underline">
          Volver a Pisos encontrados
        </Link>
      </main>
    );
  }
  return <Ficha p={p} />;
}

function Ficha({ p }: { p: PisoEncontrado }) {
  const s = useSupuestos();
  const { alertas } = useAlertas();
  const favoritos = useFavoritos();
  const o = oportunidadDe(p, alertas, s);
  const favorito = favoritos.some((f) => f.id === p.id);
  const estado = ESTADOS_PISO.find((e) => e.id === p.estado)!;
  const t = TAG_ENCAJE[o.encaje];

  /* Calculadora: valores editables (null = usar la estimación) */
  const [precio, setPrecio] = useState<number | null>(null);
  const [reformaM2, setReformaM2] = useState<number | null>(null);
  const [ventaM2, setVentaM2] = useState<number | null>(null);
  const [meses, setMeses] = useState<number | null>(null);

  const vPrecio = precio ?? p.precio;
  const vReformaM2 = reformaM2 ?? reformaPorM2(p.estado, s);
  const vVentaM2 = ventaM2 ?? p.eurM2Venta;
  const vMeses = meses ?? mesesOperacion(p.estado, s);
  const tocado = precio !== null || reformaM2 !== null || ventaM2 !== null || meses !== null;

  const calcular = (venta = vVentaM2) =>
    analizar(p, s, { precio: vPrecio, reforma: p.m2 * vReformaM2 * (1 + s.imprevistos / 100), venta: p.m2 * venta, meses: vMeses });
  const a = calcular();
  const escenarios = [-10, -5, 0, 5].map((d) => ({ d, a: calcular(vVentaM2 * (1 + d / 100)) }));
  const margen = a.precioMaximo - vPrecio;

  return (
    <main className="@container flex flex-col gap-6 px-6 py-8 md:px-10">
      <Link href="/panel/pisos" className="w-fit text-sm font-medium text-gris hover:text-tinta">
        ← Pisos encontrados
      </Link>

      {/* Cabecera */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Tag tone={t.tone}>{t.texto}</Tag>
            <Tag tone="oscuro">{estado.corto}</Tag>
            {p.bajada && <Tag tone="oscuro">↓ Bajó {fmt(p.bajada)} €</Tag>}
            <Tag tone="no">{diasTexto(p.dias)}</Tag>
          </div>
          <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] leading-none font-extrabold tracking-[-0.03em]">{p.calle}</h1>
          <p className="text-[15px] text-gris">
            {p.barrio}, {p.ciudad} · {p.portales.join(", ")}
            {o.alerta && (
              <>
                {" "}
                · encontrado por <span className="font-medium text-tinta">{o.alerta.nombre}</span>
              </>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => favoritosAcciones.alternar(p.id)}
            aria-pressed={favorito}
            className={`flex h-11 items-center gap-2 rounded-[10px] px-4 text-[15px] font-medium transition-colors ${
              favorito ? "bg-brote text-pino" : "border border-linea bg-white hover:border-gris-claro"
            }`}
          >
            <IconoCorazon lleno={favorito} className="size-5" />
            {favorito ? "En favoritos" : "Guardar"}
          </button>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex h-11 items-center rounded-[10px] bg-tinta px-4 text-[15px] font-medium text-white hover:bg-noche"
            title="Prototipo: aún no enlaza al anuncio real"
          >
            Ver anuncio ↗
          </a>
        </div>
      </div>

      <div className="grid items-start gap-6 @5xl:grid-cols-[minmax(0,1fr)_420px]">
        {/* Columna izquierda */}
        <div className="flex min-w-0 flex-col gap-5">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[18px] bg-brote">
            <Image src={p.foto} alt={`Salón del piso en ${p.calle}, ${p.barrio}`} fill sizes="(min-width: 1280px) 60vw, 100vw" placeholder="blur" className="object-cover" preload />
          </div>

          <Caja titulo="El piso">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] @xl:grid-cols-4">
              <Dato titulo="Precio">{eur(p.precio)}</Dato>
              <Dato titulo="Superficie">{p.m2} m²</Dato>
              <Dato titulo="€/m²">{fmt(p.precio / p.m2)} €</Dato>
              <Dato titulo="Habitaciones">
                {p.habitaciones} · {p.banos} {p.banos === 1 ? "baño" : "baños"}
              </Dato>
              <Dato titulo="Planta">{p.planta}</Dato>
              <Dato titulo="Ascensor">{p.ascensor ? "Sí" : "No"}</Dato>
              <Dato titulo="Exterior">{p.exterior ? "Sí" : "No, interior"}</Dato>
              <Dato titulo="Terraza">{p.terraza ? "Sí" : "No"}</Dato>
            </dl>
          </Caja>

          <Caja titulo="La zona" detalle={`Precio por m² en ${p.barrio}`}>
            <BarrasZona p={p} />
          </Caja>

          <Caja titulo={o.alerta ? `Frente a «${o.alerta.nombre}»` : "Frente a tu objetivo"}>
            <Criterios o={o} />
          </Caja>
        </div>

        {/* Calculadora */}
        <aside aria-label="Calculadora de la operación" className="flex flex-col gap-4 @5xl:sticky @5xl:top-6">
          <section className="flex flex-col gap-4 rounded-[18px] bg-tinta p-5 text-white">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[13px] font-medium tracking-[0.08em] text-gris-claro uppercase">La operación</h2>
              {tocado && (
                <button
                  type="button"
                  onClick={() => {
                    setPrecio(null);
                    setReformaM2(null);
                    setVentaM2(null);
                    setMeses(null);
                  }}
                  className="text-[13px] font-medium text-lima underline-offset-4 hover:underline"
                >
                  Volver a la estimación
                </button>
              )}
            </div>
            <div className="flex flex-col gap-1" aria-live="polite">
              <span className="text-sm text-menta">Beneficio estimado</span>
              <strong className={`font-display text-[44px] leading-none font-extrabold tracking-[-0.02em] tabular-nums ${a.beneficio < 0 ? "text-[#FF9C85]" : "text-lima"}`}>
                {eurSigno(a.beneficio)}
              </strong>
              <span className="text-sm text-menta tabular-nums">
                {pct(a.rentabilidad)} sobre lo invertido · {pct(a.anual)} al año · {a.meses} meses
              </span>
            </div>
            <div className={`rounded-[12px] px-4 py-3 text-sm ${margen >= 0 ? "bg-noche" : "bg-[#3A1A12]"}`}>
              {margen >= 0 ? (
                <>
                  Para tu {s.objetivo} % puedes pagar hasta <strong className="font-medium text-white tabular-nums">{eur(a.precioMaximo)}</strong>.
                  <span className="block text-menta">Te quedan {eur(margen)} de margen.</span>
                </>
              ) : (
                <>
                  Para tu {s.objetivo} % tendrías que comprarlo por <strong className="font-medium text-white tabular-nums">{eur(a.precioMaximo)}</strong>.
                  <span className="block text-[#FFB9A8]">Negocia una rebaja de {eur(-margen)}.</span>
                </>
              )}
            </div>
          </section>

          <section className="flex flex-col gap-5 rounded-[18px] border border-linea bg-white p-5">
            <h2 className="text-lg font-medium">Ajusta los números</h2>
            <Deslizador
              id="calc-precio"
              titulo="Precio de compra"
              valor={vPrecio}
              texto={eur(vPrecio)}
              min={Math.round((p.precio * 0.75) / 1000) * 1000}
              max={p.precio}
              paso={1000}
              onChange={setPrecio}
              nota={vPrecio < p.precio ? `${pct(((p.precio - vPrecio) / p.precio) * 100)} menos que lo que piden` : "Lo que piden"}
            />
            <Deslizador
              id="calc-reforma"
              titulo="Reforma"
              valor={vReformaM2}
              texto={`${fmt(vReformaM2)} €/m²`}
              min={0}
              max={1500}
              paso={10}
              onChange={setReformaM2}
              nota={`${eur(a.reforma)} con un ${s.imprevistos} % de imprevistos`}
            />
            <Deslizador
              id="calc-venta"
              titulo="Precio de venta reformado"
              valor={vVentaM2}
              texto={`${fmt(vVentaM2)} €/m²`}
              min={Math.round((p.eurM2Venta * 0.8) / 50) * 50}
              max={Math.round((p.eurM2Venta * 1.15) / 50) * 50}
              paso={50}
              onChange={setVentaM2}
              nota={`${eur(a.venta)} · la zona vende reformado a ${fmt(p.eurM2Venta)} €/m²`}
            />
            <Deslizador
              id="calc-meses"
              titulo="Plazo hasta vender"
              valor={vMeses}
              texto={`${vMeses} meses`}
              min={2}
              max={18}
              paso={1}
              onChange={setMeses}
              nota={`${eur(a.tenencia)} de gastos mientras es tuyo`}
            />
          </section>

          <section className="flex flex-col gap-3 rounded-[18px] border border-linea bg-white p-5">
            <h2 className="text-lg font-medium">Las cuentas</h2>
            <table className="w-full text-sm tabular-nums">
              <caption className="sr-only">Desglose de la operación</caption>
              <tbody>
                <Linea titulo="Compra" valor={eur(a.compra)} />
                <Linea titulo={`Gastos de compra (${pct(s.gastosCompra)})`} valor={eur(a.gastosCompra)} />
                <Linea titulo="Reforma" valor={eur(a.reforma)} />
                <Linea titulo={`Gastos ${a.meses} meses`} valor={eur(a.tenencia)} />
                <Linea titulo="Inversión total" valor={eur(a.inversion)} fuerte />
                <Linea titulo="Venta estimada" valor={eur(a.venta)} separador />
                <Linea titulo={`Gastos de venta (${pct(s.gastosVenta)})`} valor={`−${eur(a.gastosVenta)}`} />
                <Linea titulo="Beneficio antes de impuestos" valor={eurSigno(a.beneficio)} fuerte tono={a.beneficio < 0 ? "text-aviso" : "text-pino"} />
              </tbody>
            </table>
          </section>

          <section className="flex flex-col gap-3 rounded-[18px] border border-linea bg-white p-5">
            <h2 className="text-lg font-medium">Si vendes por…</h2>
            <ul className="flex flex-col divide-y divide-linea-suave text-sm tabular-nums">
              {escenarios.map(({ d, a: e }) => (
                <li key={d} className={`flex items-center justify-between gap-3 py-2 ${d === 0 ? "font-medium" : ""}`}>
                  <span className="text-gris">{d === 0 ? "Lo estimado" : `${d > 0 ? "+" : "−"}${Math.abs(d)} % sobre lo estimado`}</span>
                  <span>
                    <span className={e.beneficio < 0 ? "text-aviso" : ""}>{eurSigno(e.beneficio)}</span>
                    <span className="text-gris"> · {pct(e.rentabilidad)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-[13px] text-gris">
              Estimación antes del impuesto sobre el beneficio. Cambia los supuestos en{" "}
              <Link href="/panel/ajustes#numeros" className="font-medium text-pino hover:underline">
                Ajustes
              </Link>
              .
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}

/* ───────────── Piezas ───────────── */

function Caja({ titulo, detalle, children }: { titulo: string; detalle?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-[18px] border border-linea bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-medium">{titulo}</h2>
        {detalle && <span className="text-[13px] text-gris">{detalle}</span>}
      </div>
      {children}
    </section>
  );
}

function Dato({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[13px] text-gris">{titulo}</dt>
      <dd className="font-medium tabular-nums">{children}</dd>
    </div>
  );
}

function BarrasZona({ p }: { p: PisoEncontrado }) {
  const este = p.precio / p.m2;
  const filas = [
    { texto: "Este piso", valor: este, color: "bg-pino" },
    { texto: "Lo que piden en la zona", valor: p.eurM2Zona, color: "bg-gris-claro" },
    { texto: "Reformados en venta", valor: p.eurM2Venta, color: "bg-lima" },
  ];
  const max = Math.max(...filas.map((f) => f.valor));
  const dif = difZona(p);
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2.5">
        {filas.map((f) => (
          <li key={f.texto} className="grid grid-cols-[150px_minmax(0,1fr)_80px] items-center gap-3 text-sm">
            <span className="text-gris">{f.texto}</span>
            <span className="h-3 overflow-hidden rounded-full bg-niebla" aria-hidden>
              <span className={`block h-full rounded-full ${f.color}`} style={{ width: `${(f.valor / max) * 100}%` }} />
            </span>
            <span className="text-right font-medium tabular-nums">{fmt(f.valor)} €</span>
          </li>
        ))}
      </ul>
      <p className="text-sm">
        {dif < 0 ? (
          <>
            Pide un <span className="font-medium text-pino">{Math.abs(dif)} % menos</span> que la media del barrio y, reformado, se vendería a{" "}
            <span className="font-medium">{fmt(p.eurM2Venta - este)} €/m² más</span> de lo que cuesta.
          </>
        ) : (
          <>
            Pide un <span className="font-medium text-aviso">{dif} % más</span> que la media del barrio.
          </>
        )}
      </p>
    </div>
  );
}

function Criterios({ o }: { o: ReturnType<typeof oportunidadDe> }) {
  const { alerta, analisis: a, piso: p } = o;
  if (!alerta) {
    return (
      <p className="text-sm text-gris">
        La alerta que lo encontró ya no existe. Se compara con tu rentabilidad objetivo: {o.falta.length ? "no la alcanza" : "la alcanza"}.
      </p>
    );
  }
  const filas: { texto: string; ok: boolean; detalle: string }[] = [
    { texto: "Zona", ok: !alerta.barrios.length || alerta.barrios.includes(p.barrio), detalle: p.barrio },
    { texto: "Presupuesto", ok: p.precio <= alerta.precioMax, detalle: `${eur(p.precio)} de ${eur(alerta.precioMax)}` },
    { texto: "Rentabilidad", ok: a.rentabilidad >= alerta.rentMin, detalle: `${pct(a.rentabilidad)} de ${alerta.rentMin} %` },
    ...(alerta.benefMin > 0
      ? [{ texto: "Beneficio", ok: a.beneficio >= alerta.benefMin, detalle: `${eur(a.beneficio)} de ${eur(alerta.benefMin)}` }]
      : []),
    {
      texto: "Estado",
      ok: !alerta.estados.length || alerta.estados.includes(p.estado),
      detalle: ESTADOS_PISO.find((e) => e.id === p.estado)!.corto,
    },
    { texto: "Habitaciones", ok: p.habitaciones >= alerta.habMin, detalle: `${p.habitaciones} de ${alerta.habMin}+` },
    ...EXTRAS.filter((e) => alerta.extras[e.id] === "imprescindible").map((e) => ({
      texto: e.texto,
      ok: !o.falta.includes(e.texto.toLowerCase()),
      detalle: !o.falta.includes(e.texto.toLowerCase()) ? "Sí" : "No",
    })),
  ];
  return (
    <div className="flex flex-col gap-3">
      <ul className="grid gap-x-6 gap-y-2 text-sm @xl:grid-cols-2">
        {filas.map((f) => (
          <li key={f.texto} className="flex items-center justify-between gap-3 border-b border-linea-suave py-1.5">
            <span className="flex items-center gap-2">
              <span
                aria-hidden
                className={`flex size-5 items-center justify-center rounded-full text-xs font-medium ${f.ok ? "bg-lima text-tinta" : "bg-aviso-suave text-aviso"}`}
              >
                {f.ok ? "✓" : "✕"}
              </span>
              {f.texto}
              <span className="sr-only">{f.ok ? "cumple" : "no cumple"}</span>
            </span>
            <span className="text-gris tabular-nums">{f.detalle}</span>
          </li>
        ))}
      </ul>
      {o.ademas.length > 0 && <p className="text-sm text-pino">Además tiene {lista(o.ademas)}, que te gustaría.</p>}
    </div>
  );
}

function Deslizador({
  id,
  titulo,
  valor,
  texto,
  min,
  max,
  paso,
  onChange,
  nota,
}: {
  id: string;
  titulo: string;
  valor: number;
  texto: string;
  min: number;
  max: number;
  paso: number;
  onChange: (v: number) => void;
  nota: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {titulo}
        </label>
        <span className="text-sm font-medium tabular-nums">{texto}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={paso}
        value={valor}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-pino"
      />
      <span className="text-[13px] text-gris tabular-nums">{nota}</span>
    </div>
  );
}

function Linea({ titulo, valor, fuerte, separador, tono }: { titulo: string; valor: string; fuerte?: boolean; separador?: boolean; tono?: string }) {
  return (
    <tr className={separador ? "border-t-8 border-transparent" : ""}>
      <th scope="row" className={`py-1.5 text-left font-normal ${fuerte ? "border-t border-linea font-medium text-tinta" : "text-gris"}`}>
        {titulo}
      </th>
      <td className={`py-1.5 text-right ${fuerte ? `border-t border-linea font-medium ${tono ?? ""}` : ""}`}>{valor}</td>
    </tr>
  );
}
