import Image from "next/image";
import salonLuminoso from "@/assets/salon-luminoso.jpg";
import { ClauSymbol } from "@/components/brand/logo";
import { ButtonLink, Eyebrow, SectionTitle, Tag } from "@/components/ui";
import { ESTADOS_PISO, SUPUESTOS_INICIALES, analizar, eur, eurSigno, pct, reformaPorM2 } from "@/lib/inversion";
import { difZona, pisoPorId } from "@/lib/pisos";

/* El ejemplo de la web: un piso de los datos de prueba, con sus cuentas hechas por el mismo motor del panel. */
const piso = pisoPorId("verdi")!;
const OBJETIVO = 15;
const supuestos = { ...SUPUESTOS_INICIALES, objetivo: OBJETIVO };
const cuentas = analizar(piso, supuestos);
const estado = ESTADOS_PISO.find((e) => e.id === piso.estado)!;

const eurM2 = (n: number) => `${new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(Math.round(n))} €/m²`;

/* ───────────── Hero ───────────── */

export function Hero() {
  const dif = difZona(piso);
  return (
    <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-14 px-6 pt-20 pb-20 md:pt-24">
      <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-7">
        <Tag className="self-start px-3 py-2 text-sm whitespace-normal!">
          Idealista, Fotocasa, Habitaclia y pisos.com, con las cuentas hechas
        </Tag>
        <h1 className="font-display text-[clamp(3rem,6.4vw,5.25rem)] leading-[0.95] font-extrabold tracking-[-0.035em]">
          Tu próxima inversión, antes que{" "}
          <span className="rounded-lg bg-lima px-2.5 [box-decoration-break:clone]">nadie.</span>
        </h1>
        <p className="max-w-[540px] text-[19px] leading-relaxed text-gris">
          Clau vigila los portales, calcula lo que te costaría comprar, reformar y vender cada piso, y solo te avisa
          cuando los números salen.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/registro" size="lg">
            Crear mi primera alerta
          </ButtonLink>
          <ButtonLink href="#numeros" size="lg" tone="contorno">
            Ver cómo calcula
          </ButtonLink>
        </div>
      </div>

      <div className="flex min-w-0 flex-[1_1_420px] justify-center">
        <div className="flex w-full max-w-[460px] flex-col gap-3.5 rounded-3xl bg-pino p-7">
          <article className="overflow-hidden rounded-2xl bg-white">
            <div className="relative h-[200px] bg-brote">
              <Image
                src={salonLuminoso}
                placeholder="blur"
                alt="Salón luminoso con sofás claros, mesa de madera y un olivo junto a la ventana"
                fill
                sizes="(min-width: 1024px) 404px, 100vw"
                className="object-cover"
                preload
              />
              <div className="absolute top-3 left-3 flex gap-1.5">
                <Tag tone="encaja">Oportunidad</Tag>
                <Tag tone="oscuro">{estado.corto}</Tag>
              </div>
            </div>
            <div className="flex flex-col gap-3.5 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-medium">
                    {piso.calle}, {piso.barrio}
                  </h3>
                  <p className="text-sm text-gris">
                    {piso.habitaciones} hab · {piso.m2} m² · {piso.planta} con ascensor
                  </p>
                </div>
                <p className="font-display text-2xl font-extrabold whitespace-nowrap tabular-nums">{eur(piso.precio)}</p>
              </div>
              <dl className="grid grid-cols-2 gap-2">
                <Metrica titulo="Inversión total" valor={eur(cuentas.inversion)} />
                <Metrica titulo="Venta estimada" valor={eur(cuentas.venta)} />
                <Metrica titulo="Beneficio" valor={eurSigno(cuentas.beneficio)} destacado />
                <Metrica titulo="Rentabilidad" valor={`${pct(cuentas.rentabilidad)} · ${cuentas.meses} meses`} destacado />
              </dl>
            </div>
          </article>
          <div className="flex items-center gap-3 rounded-[14px] bg-pino-oscuro px-4 py-3.5 text-white">
            <ClauSymbol color="var(--color-lima)" className="h-[22px] w-auto shrink-0" />
            <p className="text-sm leading-snug text-[#D5E6DF]">
              <strong className="font-medium text-white">{Math.abs(dif)} % por debajo de la zona.</strong> Para sacar un{" "}
              {OBJETIVO} %, no pagues más de {eur(cuentas.precioMaximo)}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Metrica({ titulo, valor, destacado = false }: { titulo: string; valor: string; destacado?: boolean }) {
  return (
    <div className={`flex flex-col gap-0.5 rounded-xl p-3 ${destacado ? "bg-lima" : "bg-niebla"}`}>
      <dt className={`text-xs ${destacado ? "text-tinta/70" : "text-gris"}`}>{titulo}</dt>
      <dd className="text-[15px] font-medium whitespace-nowrap tabular-nums">{valor}</dd>
    </div>
  );
}

/* ───────────── Cómo funciona ───────────── */

const pasos = [
  {
    titulo: "Marca tus números",
    texto:
      "Dónde quieres invertir, cuánto puedes pagar, qué rentabilidad y qué beneficio mínimo pides, y si buscas pisos para reformar entero o solo retocar.",
  },
  {
    titulo: "Rastrea todos los portales",
    texto:
      "Anuncios nuevos, bajadas de precio y pisos que llevan meses publicados, que suelen dejar margen para negociar. Si sale en tres portales, lo ves una vez.",
  },
  {
    titulo: "Te avisa cuando salen las cuentas",
    texto:
      "Solo cuando un piso cumple tus números y lo imprescindible. Con el beneficio estimado y el precio máximo que deberías pagar.",
  },
];

export function ComoFunciona() {
  return (
    <section id="como" className="scroll-mt-20 border-y border-linea bg-niebla">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-6 py-22">
        <div className="flex max-w-[680px] flex-col gap-3.5">
          <Eyebrow>CÓMO FUNCIONA</Eyebrow>
          <SectionTitle>Tú pones los números. Clau busca la operación.</SectionTitle>
        </div>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="flex flex-col gap-3.5 rounded-[18px] border border-linea bg-white p-8">
              <span
                aria-hidden
                className="flex size-11 items-center justify-center rounded-[10px] bg-lima font-display text-[22px] font-extrabold"
              >
                {i + 1}
              </span>
              <h3 className="text-xl font-medium">{p.titulo}</h3>
              <p className="leading-relaxed text-gris">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── Las cuentas ───────────── */

export function LasCuentas() {
  const filas = [
    { t: "Precio de compra", v: eur(cuentas.compra) },
    { t: `Gastos de compra (${pct(supuestos.gastosCompra)})`, d: "ITP, notaría y registro", v: eur(cuentas.gastosCompra) },
    {
      t: `${estado.corto} (${eurM2(reformaPorM2(piso.estado, supuestos))})`,
      d: `con un ${supuestos.imprevistos} % para imprevistos`,
      v: eur(cuentas.reforma),
    },
    { t: `${cuentas.meses} meses de gastos`, d: "IBI, comunidad y suministros", v: eur(cuentas.tenencia) },
  ];
  return (
    <section id="numeros" className="mx-auto flex max-w-[1200px] scroll-mt-20 flex-wrap items-center gap-14 px-6 py-24">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
        <Eyebrow>LAS CUENTAS</Eyebrow>
        <SectionTitle>Cada piso, con la operación calculada.</SectionTitle>
        <p className="text-[17px] leading-relaxed text-gris">
          Clau suma la compra, los gastos, la reforma según el estado del piso y lo que te cuesta mientras es tuyo. Lo
          compara con el precio al que se venden los pisos ya reformados de la zona y te dice cuánto ganarías.
        </p>
        <p className="text-[17px] leading-relaxed text-gris">
          Y al revés: cuánto puedes pagar como mucho para sacar la rentabilidad que buscas. Con eso vas a negociar.
        </p>
        <p className="text-[15px] leading-relaxed text-gris">
          Tú decides los supuestos: gastos, coste de reforma por m², meses de la operación. Son estimaciones orientativas
          antes de impuestos, no una tasación ni asesoramiento financiero.
        </p>
      </div>

      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5 rounded-[20px] border border-linea p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-[17px] font-medium">
              {piso.calle} · {piso.m2} m²
            </h3>
            <p className="text-sm text-gris">
              {estado.corto} · se venden reformados a {eurM2(piso.eurM2Venta)}
            </p>
          </div>
          <Tag tone="encaja" className="text-sm">
            Oportunidad
          </Tag>
        </div>

        <dl>
          {filas.map((f) => (
            <div key={f.t} className="flex justify-between gap-4 border-b border-linea-suave py-2.5 text-[15px]">
              <dt className="flex flex-col">
                {f.t}
                {f.d && <span className="text-[13px] text-gris">{f.d}</span>}
              </dt>
              <dd className="font-medium whitespace-nowrap tabular-nums">{f.v}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-b border-linea py-2.5 text-[15px] font-medium">
            <dt>Inversión total</dt>
            <dd className="tabular-nums">{eur(cuentas.inversion)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-linea-suave py-2.5 text-[15px]">
            <dt className="flex flex-col">
              Venta estimada
              <span className="text-[13px] text-gris">menos un {pct(supuestos.gastosVenta)} de agencia y plusvalía</span>
            </dt>
            <dd className="font-medium whitespace-nowrap tabular-nums">{eur(cuentas.venta - cuentas.gastosVenta)}</dd>
          </div>
        </dl>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1 rounded-xl bg-lima p-3.5">
            <span className="text-[13px] text-tinta/70">Beneficio · rentabilidad</span>
            <strong className="text-lg font-medium whitespace-nowrap tabular-nums">
              {eurSigno(cuentas.beneficio)} · {pct(cuentas.rentabilidad)}
            </strong>
          </div>
          <div className="flex flex-col gap-1 rounded-xl bg-niebla p-3.5">
            <span className="text-[13px] text-gris">Precio máximo para un {OBJETIVO} %</span>
            <strong className="text-lg font-medium whitespace-nowrap tabular-nums">{eur(cuentas.precioMaximo)}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── A tu medida ───────────── */

const chipsImprescindibles = ["Gràcia · Sant Antoni", "≤ 250.000 €", "≥ 15 % rentabilidad", "≥ 30.000 € beneficio", "Para reformar", "2+ hab"];

export function ATuMedida() {
  return (
    <section className="bg-tinta text-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-14 px-6 py-24">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
          <Eyebrow dark>A TU MEDIDA</Eyebrow>
          <SectionTitle>
            Cada estrategia tiene su <span className="text-lima">llave.</span>
          </SectionTitle>
          <p className="text-[17px] leading-relaxed text-menta">
            Reformas integrales en barrios que suben, pisos grandes con más margen o compras pequeñas para empezar.
            Escríbelo con tus palabras: Clau lo convierte en filtros y separa lo imprescindible de lo deseable.
          </p>
        </div>
        <figure className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
          <figcaption className="text-sm text-gris-claro">Así se escribe una búsqueda</figcaption>
          <blockquote className="rounded-[14px] border border-noche-linea bg-noche p-5 text-[17px] leading-normal">
            «Pisos para reformar en Gràcia o Sant Antoni, de 2 habitaciones o más, por menos de 250.000 €, que den al menos
            un 15 % y 30.000 € de beneficio. Si tiene ascensor, mejor.»
          </blockquote>
          <ul className="flex flex-wrap gap-2" aria-label="Filtros que entiende Clau">
            {chipsImprescindibles.map((c) => (
              <li key={c}>
                <Tag tone="encaja" className="px-3 py-2 text-sm">
                  {c}
                </Tag>
              </li>
            ))}
            <li>
              <Tag tone="noche" className="px-3 py-2 text-sm">
                Ascensor · deseable
              </Tag>
            </li>
          </ul>
        </figure>
      </div>
    </section>
  );
}

/* ───────────── Avisos ───────────── */

const avisos = [
  {
    titulo: "Al momento",
    texto: "Por Telegram o en el móvil en cuanto aparece una oportunidad. Las buenas duran poco en los portales.",
  },
  {
    titulo: "Resumen diario",
    texto: "Un correo por la mañana con lo nuevo, las bajadas de precio y los pisos que se están quedando sin vender.",
  },
  {
    titulo: "Ficha de la operación",
    texto:
      "Mueve el precio de compra, la reforma o la venta y mira cómo cambia el beneficio. Con escenarios por si vendes por menos.",
  },
];

export function Avisos() {
  return (
    <section id="avisos" className="mx-auto flex max-w-[1200px] scroll-mt-20 flex-col gap-11 px-6 py-24">
      <div className="flex max-w-[680px] flex-col gap-3.5">
        <Eyebrow>AVISOS</Eyebrow>
        <SectionTitle>Menos ruido. Solo lo que sale a cuenta.</SectionTitle>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {avisos.map((a) => (
          <li key={a.titulo} className="flex flex-col gap-2.5 rounded-[18px] border border-linea p-7">
            <h3 className="text-[19px] font-medium">{a.titulo}</h3>
            <p className="text-[15px] leading-relaxed text-gris">{a.texto}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────── Llamada final ───────────── */

export function LlamadaFinal() {
  return (
    <section id="empezar" className="mx-auto w-full max-w-[1200px] px-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-8 rounded-3xl bg-pino px-8 py-16 text-white md:px-12">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
          <h2 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[0.95] font-extrabold tracking-[-0.03em]">
            Deja que Clau encuentre tu próxima operación.
          </h2>
          <p className="text-[17px] text-[#D5E6DF]">Marca tus números y crea tu primera alerta en dos minutos.</p>
        </div>
        <ButtonLink href="/registro" tone="lima" size="lg" className="text-[17px]">
          Crear mi primera alerta
        </ButtonLink>
      </div>
    </section>
  );
}
