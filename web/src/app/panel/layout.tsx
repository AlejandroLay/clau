import type { ReactNode } from "react";
import Link from "next/link";
import { ClauLogo } from "@/components/brand/logo";
import { MenuUsuario } from "@/components/panel/menu-usuario";
import { PanelNav } from "@/components/panel/panel-nav";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap bg-niebla">
      <aside className="flex w-full flex-col gap-7 bg-tinta px-4 py-6 text-white md:sticky md:top-0 md:h-screen md:w-[240px]">
        <Link href="/" className="rounded-md px-2" aria-label="Clau, inicio">
          <ClauLogo variant="dark" size={26} />
        </Link>
        <PanelNav />
        <div className="mt-auto hidden flex-col gap-1.5 rounded-xl bg-noche p-3.5 md:flex">
          <span className="flex items-center gap-2 text-[13px] font-medium">
            <span className="size-2 rounded-full bg-lima" aria-hidden />
            Vigilando
          </span>
          <span className="text-[13px] text-gris-claro">Última pasada hace 4 min · 4 portales</span>
        </div>
        <MenuUsuario />
      </aside>
      <div className="flex min-w-0 flex-[999_1_560px] flex-col">{children}</div>
    </div>
  );
}
