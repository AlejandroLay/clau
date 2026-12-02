import Image from "next/image";
import salonLuminoso from "@/assets/salon-luminoso.jpg";
import { ClauSymbol } from "@/components/brand/logo";
import { ButtonLink, Eyebrow, SectionTitle, Tag, euros } from "@/components/ui";
import { difZona, encajeTexto, pisoDestacado as piso } from "@/lib/ejemplo";

const eurM2 = (n: number) =>
  `${new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(Math.round(n))} €/m²`;

/* ───────────── Hero ───────────── */

export function Hero() {
  const dif = difZona(piso);
  return (
    <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-14 px-6 pt-20 pb-20 md:pt-24">
      <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-7">
        <Tag className="self-start px-3 py-2 text-sm whitespace-normal">
          Idealista, Fotocasa, Habitaclia y pisos.com en un solo sitio
        </Tag>
        <h1 className="font-display text-[clamp(3rem,6.4vw,5.25rem)] leading-[0.95] font-extrabold tracking-[-0.035em]">
          Tu próximo piso, antes que{" "}
          <span className="rounded-lg bg-lima px-2.5 [box-decoration-break:clone]">nadie.</span>
        </h1>
        <p className="max-w-[540px] text-[19px] leading-relaxed text-gris">
          Clau vigila los portales por ti, mide cada anuncio contra lo que tú pides y solo te avisa
          cuando un piso encaja contigo.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/panel" size="lg">
            Crear mi primera alerta
          </ButtonLink>
          <ButtonLink href="#encaje" size="lg" tone="contorno">
            Ver cómo decide
          </ButtonLink>
        </div>
      </div>

      <div className="flex min-w-0 flex-[1_1_420px] justify-center">
        <div className="flex w-full max-w-[460px] flex-col gap-3.5 rounded-3xl bg-pino p-7">
          <article className="overflow-hidden rounded-2xl bg-white">
            <div className="relative h-[220px] bg-brote">
              <Image
                src={salonLuminoso}
                placeholder="blur"
                alt="Salón luminoso con sofás claros, mesa de madera y un olivo junto a la ventana"
                fill
                sizes="(min-width: 1024px) 404px, 100vw"
                className="object-cover"
                preload
              />
            </div>
            <div className="flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-medium">
                    {piso.calle}, {piso.barrio}
                  </h3>
                  <p className="text-sm text-gris">
                    {piso.habitaciones} hab · {piso.banos} baño · {piso.m2} m² · {piso.planta} con ascensor
                  </p>
                </div>
                <Tag tone="encaja">{encajeTexto[piso.encaje]}</Tag>
              </div>
              <p className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-display text-3xl font-extrabold tabular-nums">{euros(piso.precio)}</span>
                <span className="text-sm text-gris tabular-nums">{eurM2(piso.precio / piso.m2)}</span>
              </p>
              <ul className="flex flex-wrap gap-2">
                <li><Tag>✓ Ascensor</Tag></li>
                <li><Tag>✓ Menos de 350.000 €</Tag></li>
                <li><Tag>✓ Metro a 5 min</Tag></li>
              </ul>
            </div>
          </article>
          <div className="flex items-center gap-3 rounded-[14px] bg-pino-oscuro px-4 py-3.5 text-white">
            <ClauSymbol color="var(--color-lima)" className="h-[22px] w-auto shrink-0" />
            <p className="text-sm leading-snug text-[#D5E6DF]">
              <strong className="font-medium text-white">{Math.abs(dif)} % por debajo de la zona.</strong>{" "}
              Los pisos parecidos del barrio piden de media {eurM2(piso.eurM2Zona)}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Cómo funciona ───────────── */

const pasos = [
  {
    titulo: "Cuéntale qué necesitas",
    texto:
      "Zona, presupuesto, metros y lo que no negocias: ascensor, terraza, cerca del metro o del cole. Con tus palabras.",
  },
  {
    titulo: "Rastrea todos los portales",
    texto:
      "Revisa los anuncios nuevos y las bajadas de precio. Si el mismo piso sale en tres portales, lo ves una sola vez.",
  },
  {
    titulo: "Te avisa si encaja",
    texto:
      "Solo cuando un piso cumple lo que pediste y su precio tiene sentido. El resto, Clau se lo calla.",
  },
];

export function ComoFunciona() {
  return (
    <section id="como" className="scroll-mt-20 border-y border-linea bg-niebla">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-6 py-22">
        <div className="flex max-w-[680px] flex-col gap-3.5">
          <Eyebrow>CÓMO FUNCIONA</Eyebrow>
          <SectionTitle>Tú dices qué buscas. Clau hace la guardia.</SectionTitle>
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

/* ───────────── El encaje ───────────── */

export function ElEncaje() {
  const dif = difZona(piso);
  return (
    <section id="encaje" className="mx-auto flex max-w-[1200px] scroll-mt-20 flex-wrap items-center gap-14 px-6 py-24">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
        <Eyebrow>EL ENCAJE</Eyebrow>
        <SectionTitle>Cada piso, medido contra lo que tú pides.</SectionTitle>
        <p className="text-[17px] leading-relaxed text-gris">
          Nada de notas genéricas. Clau repasa tu lista punto por punto, compara el precio con pisos
          parecidos de la zona, cruza los metros con el Catastro y te dice lo que te costaría de verdad.
        </p>
        <p className="text-[15px] leading-relaxed text-gris">
          Es una valoración orientativa con datos públicos, no una tasación oficial.
        </p>
      </div>

      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5 rounded-[20px] border border-linea p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-[17px] font-medium">
              {piso.calle} · {piso.m2} m²
            </h3>
            <p className="text-sm text-gris tabular-nums">{euros(piso.precio)} · pedido</p>
          </div>
          <Tag tone="encaja" className="text-sm">{encajeTexto[piso.encaje]}</Tag>
        </div>

        <div className="flex flex-col">
          <Eyebrow>LO QUE PEDISTE</Eyebrow>
          <dl className="mt-1.5">
            {piso.criterios?.map((c) => (
              <div key={c.texto} className="flex justify-between gap-4 border-b border-linea-suave py-2.5 text-[15px] last:border-0">
                <dt>
                  {c.texto}
                  {c.tipo === "deseable" && <span className="text-gris"> (deseable)</span>}
                </dt>
                <dd className={`font-medium ${c.cumple ? "text-pino" : "text-gris"}`}>
                  {c.cumple ? "Sí" : "No"}
                  {c.detalle && ` · ${c.detalle}`}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1 rounded-xl bg-niebla p-3.5">
            <span className="text-[13px] text-gris">Frente a la zona</span>
            <strong className="text-lg font-medium tabular-nums">{dif > 0 ? `+${dif}` : `−${Math.abs(dif)}`} %</strong>
          </div>
          <div className="flex flex-col gap-1 rounded-xl bg-niebla p-3.5">
            <span className="text-[13px] text-gris">Cuota hipoteca (80 %, 30 años)</span>
            <strong className="text-lg font-medium whitespace-nowrap tabular-nums">≈ 1.120 €/mes</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── A tu medida ───────────── */

const chipsImprescindibles = ["Gràcia · Sant Antoni", "2+ hab", "≤ 350.000 €", "Ascensor", "Metro ≤ 10 min"];

export function ATuMedida() {
  return (
    <section className="bg-tinta text-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-14 px-6 py-24">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
          <Eyebrow dark>A TU MEDIDA</Eyebrow>
          <SectionTitle>
            Cada búsqueda tiene su <span className="text-lima">llave.</span>
          </SectionTitle>
          <p className="text-[17px] leading-relaxed text-menta">
            Escríbelo como se lo dirías a un amigo. Clau lo convierte en filtros y separa lo
            imprescindible de lo deseable.
          </p>
        </div>
        <figure className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
          <figcaption className="text-sm text-gris-claro">Así se escribe una búsqueda</figcaption>
          <blockquote className="rounded-[14px] border border-noche-linea bg-noche p-5 text-[17px] leading-normal">
            «Un piso de 2 habitaciones en Gràcia o Sant Antoni, con ascensor, por menos de 350.000 € y a
            10 minutos del metro. Si tiene terraza, mejor.»
          </blockquote>
          <ul className="flex flex-wrap gap-2" aria-label="Filtros que entiende Clau">
            {chipsImprescindibles.map((c) => (
              <li key={c}>
                <Tag tone="encaja" className="px-3 py-2 text-sm">{c}</Tag>
              </li>
            ))}
            <li>
              <Tag tone="noche" className="px-3 py-2 text-sm">Terraza · deseable</Tag>
            </li>
          </ul>
        </figure>
      </div>
    </section>
  );
}

/* ───────────── Avisos ───────────── */

const avisos = [
  { titulo: "Al momento", texto: "Por Telegram o en el móvil en cuanto aparece un piso que encaja contigo." },
  { titulo: "Resumen diario", texto: "Un correo por la mañana con lo nuevo, las bajadas de precio y lo que ya se ha vendido." },
  { titulo: "Informe completo", texto: "Del piso que te guste, un informe con pisos parecidos, números y qué ofrecer." },
];

export function Avisos() {
  return (
    <section id="avisos" className="mx-auto flex max-w-[1200px] scroll-mt-20 flex-col gap-11 px-6 py-24">
      <div className="flex max-w-[680px] flex-col gap-3.5">
        <Eyebrow>AVISOS</Eyebrow>
        <SectionTitle>Menos ruido. Solo lo que encaja.</SectionTitle>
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
            Deja que Clau haga la guardia.
          </h2>
          <p className="text-[17px] text-[#D5E6DF]">Crea tu primera alerta en dos minutos.</p>
        </div>
        <ButtonLink href="/panel" tone="lima" size="lg" className="text-[17px]">
          Crear mi primera alerta
        </ButtonLink>
      </div>
    </section>
  );
}
