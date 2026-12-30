"use client";

import Link from "next/link";
import { useAjustes } from "@/lib/ajustes";

/** Quién ha entrado, al pie de la barra lateral. Prototipo: «Cerrar sesión» solo lleva a /entrar. */
export function MenuUsuario() {
  const { nombre, correo } = useAjustes();
  const inicial = nombre.replace(/[^\p{L}]/gu, "").charAt(0).toUpperCase() || "?";
  return (
    <div className="hidden flex-col gap-3 border-t border-noche-linea pt-4 md:flex">
      <Link href="/panel/ajustes" className="flex items-center gap-3 rounded-lg px-1 py-1 transition-colors hover:bg-noche">
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lima font-display text-base font-extrabold text-tinta">
          {inicial}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{nombre}</span>
          <span className="truncate text-[13px] text-gris-claro">{correo}</span>
        </span>
      </Link>
      <Link href="/entrar" className="px-1 text-[13px] font-medium text-gris-claro transition-colors hover:text-white">
        Cerrar sesión
      </Link>
    </div>
  );
}
