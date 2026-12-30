import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import salon1 from "@/assets/pisos/salon-1.jpg";
import salon2 from "@/assets/pisos/salon-2.jpg";
import { ClauLogo, ClauSymbol } from "@/components/brand/logo";
import { Tag } from "@/components/ui";
import { SUPUESTOS_INICIALES, analizar, eur, eurSigno, pct } from "@/lib/inversion";
import { difZona, pisoPorId } from "@/lib/pisos";

/* Pantallas de cuenta (entrar, registro, recuperar): formulario a la izquierda, marca a la derecha. */
export default function CuentaLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex min-w-0 flex-1 flex-col px-6 py-6 md:px-12 md:py-8">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="Clau, inicio" className="rounded-md">
            <ClauLogo size={28} />
          </Link>
          <Link href="/" className="text-sm font-medium text-gris transition-colors hover:text-tinta">
            ← Volver a la web
          </Link>
        </header>

        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">{children}</main>

        <footer className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-gris">
          <span>© 2026 Clau</span>
          <Link href="#" className="hover:text-tinta">Privacidad</Link>
          <Link href="#" className="hover:text-tinta">Condiciones</Link>
          <Link href="#" className="hover:text-tinta">Ayuda</Link>
        </footer>
      </div>

      <PanelMarca />
    </div>
  );
}

function PanelMarca() {
  const verdi = pisoPorId("verdi")!;
  const borrell = pisoPorId("comte-borrell")!;
  const a = analizar(verdi, SUPUESTOS_INICIALES);
  const b = analizar(borrell, SUPUESTOS_INICIALES);
  return (
    <aside
      aria-hidden
      className="relative hidden w-[46%] max-w-[720px] flex-col justify-between overflow-hidden bg-tinta p-12 text-white lg:flex"
    >
      {/* Bocallave grande de fondo */}
      <ClauSymbol color="var(--color-noche)" className="pointer-events-none absolute -right-24 -bottom-24 h-[520px] w-auto opacity-70" />

      <div className="relative flex flex-col gap-5">
        <span className="text-[13px] font-medium tracking-[0.08em] text-gris-claro uppercase">Mientras tú trabajas, Clau hace las cuentas</span>
        <p className="max-w-[460px] font-display text-[clamp(2.5rem,3.6vw,3.5rem)] leading-[0.98] font-extrabold tracking-[-0.03em]">
          Tu próxima inversión, antes que{" "}
          <span className="rounded-lg bg-lima px-2 text-tinta [box-decoration-break:clone]">nadie.</span>
        </p>
      </div>

      <div className="relative flex max-w-[420px] flex-col gap-3">
        <Aviso foto={salon1} hora="9:41">
          <Tag tone="encaja" className="px-2 py-0.5 text-xs">Oportunidad · {pct(a.rentabilidad)}</Tag>
          <span className="font-medium">
            {verdi.calle} · {verdi.barrio}
          </span>
          <span className="text-sm text-gris tabular-nums">
            <span className="font-display text-lg font-extrabold text-tinta">{eur(verdi.precio)}</span> ·{" "}
            <span className="text-pino">{eurSigno(a.beneficio)}</span> · {difZona(verdi)} % zona
          </span>
        </Aviso>
        <div className="ml-10">
          <Aviso foto={salon2} hora="11:02">
            <Tag tone="oscuro" className="px-2 py-0.5 text-xs">↓ Bajó {eur(borrell.bajada ?? 0)}</Tag>
            <span className="font-medium">{borrell.calle}</span>
            <span className="text-sm text-gris tabular-nums">
              Ahora {eur(borrell.precio)} · rentab. {pct(b.rentabilidad)}
            </span>
          </Aviso>
        </div>
      </div>

      <ul className="relative flex flex-wrap gap-x-6 gap-y-2 text-sm text-menta">
        <li className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-lima" /> 4 portales a la vez
        </li>
        <li>Compra, reforma y venta calculadas</li>
        <li>Solo te avisa si sale a cuenta</li>
      </ul>
    </aside>
  );
}

function Aviso({ foto, hora, children }: { foto: StaticImageData; hora: string; children: ReactNode }) {
  return (
    <div className="flex gap-3.5 rounded-[16px] bg-white p-3.5 text-tinta shadow-[0_20px_40px_-16px_rgba(0,0,0,0.5)]">
      <span className="relative size-[76px] shrink-0 overflow-hidden rounded-[12px] bg-brote">
        <Image src={foto} alt="" fill sizes="76px" placeholder="blur" className="object-cover" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">{children}</div>
      <span className="flex shrink-0 flex-col items-end justify-between text-xs text-gris">
        <span className="flex size-6 items-center justify-center rounded-md bg-lima">
          <ClauSymbol className="h-3 w-auto" />
        </span>
        {hora}
      </span>
    </div>
  );
}
