import type { Metadata } from "next";
import Link from "next/link";
import { ClauLogo } from "@/components/brand/logo";
import { Tag, euros } from "@/components/ui";
import { alertas, difZona, ultimosPisos, type Encaje } from "@/lib/ejemplo";

export const metadata: Metadata = { title: "Panel de alertas" };

const menu = ["Alertas", "Pisos encontrados", "Favoritos", "Personas", "Portales", "Ajustes"];

const tagEncaje: Record<Encaje, { tone: "encaja" | "medias" | "no"; texto: string }> = {
  encaja: { tone: "encaja", texto: "Encaja" },
  medias: { tone: "medias", texto: "A medias" },
  no: { tone: "no", texto: "No encaja" },
};

function Dif({ valor }: { valor: number }) {
  if (valor === 0) return <span className="text-gris">· = zona</span>;
  const signo = valor > 0 ? "+" : "−";
  return (
    <span className={valor < 0 ? "text-pino" : "text-aviso"}>
      · {signo}
      {Math.abs(valor)} % zona
    </span>
  );
}

export default function PanelPage() {
  const resumen = [
    { label: "Alertas activas", valor: alertas.filter((a) => a.activa).length },
    { label: "Pisos nuevos hoy", valor: 27 },
    { label: "Encajan con alguien", valor: 4, destacado: true },
    { label: "Bajadas de precio", valor: 6 },
  ];

  return (
    <div className="flex min-h-screen flex-wrap bg-niebla">
      <aside className="flex w-full flex-col gap-7 bg-tinta px-4 py-6 text-white md:min-h-screen md:w-[240px]">
        <Link href="/" className="rounded-md px-2" aria-label="Clau, inicio">
          <ClauLogo variant="dark" size={26} />
        </Link>
        <nav aria-label="Panel">
          <ul className="flex flex-wrap gap-1 text-[15px] font-medium md:flex-col">
            {menu.map((item, i) => (
              <li key={item}>
                <Link
                  href="#"
                  aria-current={i === 0 ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2.5 transition-colors ${
                    i === 0 ? "bg-lima text-tinta" : "text-menta hover:bg-noche hover:text-white"
                  }`}
                >
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto hidden flex-col gap-1.5 rounded-xl bg-noche p-3.5 md:flex">
          <span className="flex items-center gap-2 text-[13px] font-medium">
            <span className="size-2 rounded-full bg-lima" aria-hidden />
            Vigilando
          </span>
          <span className="text-[13px] text-gris-claro">Última pasada hace 4 min · 4 portales</span>
        </div>
      </aside>

      <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-7 px-6 py-8 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em]">Alertas</h1>
            <p className="text-[15px] text-gris">Qué busca cada persona y cuándo le avisa Clau.</p>
          </div>
          <button
            type="button"
            className="rounded-[10px] bg-pino px-5 py-3 text-[15px] font-medium text-white transition-colors hover:bg-pino-oscuro"
          >
            Nueva alerta
          </button>
        </div>

        <ul className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
          {resumen.map((r) => (
            <li
              key={r.label}
              className={`flex flex-col gap-1.5 rounded-2xl p-5 ${r.destacado ? "bg-lima" : "border border-linea bg-white"}`}
            >
              <span className={`text-sm ${r.destacado ? "text-tinta" : "text-gris"}`}>{r.label}</span>
              <strong className="font-display text-[34px] leading-none font-extrabold tabular-nums">{r.valor}</strong>
            </li>
          ))}
        </ul>

        <div className="overflow-x-auto rounded-[18px] border border-linea bg-white">
          <table className="w-full min-w-[760px] border-collapse text-[15px]">
            <caption className="sr-only">Alertas por persona</caption>
            <thead>
              <tr className="text-left text-[13px] text-gris">
                {["Persona", "Imprescindible", "Deseable", "Avisar si", "Canal", "Estado"].map((h) => (
                  <th key={h} scope="col" className="border-b border-linea px-5 py-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alertas.map((a) => (
                <tr key={a.id} className="border-b border-linea-suave last:border-0">
                  <th scope="row" className="px-5 py-4 text-left font-medium">{a.persona}</th>
                  <td className="px-5 py-4">{a.imprescindible}</td>
                  <td className="px-5 py-4">{a.deseable}</td>
                  <td className="px-5 py-4">{a.avisarSi}</td>
                  <td className="px-5 py-4">{a.canal}</td>
                  <td className="px-5 py-4">
                    <Tag tone={a.activa ? "encaja" : "no"}>{a.activa ? "Activa" : "En pausa"}</Tag>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="flex flex-col gap-3.5" aria-labelledby="ultimos">
          <h2 id="ultimos" className="text-lg font-medium">Últimos pisos para «Tú»</h2>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
            {ultimosPisos.map((p) => {
              const t = tagEncaje[p.encaje];
              return (
                <li key={p.id} className="flex flex-col gap-2.5 rounded-2xl border border-linea bg-white p-[18px]">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[15px] font-medium">
                      {p.calle} · {p.barrio}
                    </h3>
                    <Tag tone={t.tone} className="px-2 py-1 text-xs">{t.texto}</Tag>
                  </div>
                  <p className="text-sm text-gris">
                    {p.habitaciones} hab · {p.m2} m² · {p.planta} {p.ascensor ? "con ascensor" : "sin ascensor"}
                  </p>
                  <p className="font-medium tabular-nums">
                    {euros(p.precio)} <Dif valor={difZona(p)} />
                  </p>
                  <p className="text-[13px] text-gris">
                    {p.nota ?? `En ${p.portales} portales · avisado ${p.hace}`}
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="text-[13px] text-gris">Datos de ejemplo: el motor de búsqueda aún no está conectado.</p>
        </section>
      </main>
    </div>
  );
}
