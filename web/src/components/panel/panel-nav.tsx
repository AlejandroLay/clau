"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFavoritos } from "@/lib/favoritos";

const menu = [
  { href: "/panel", label: "Panel" },
  { href: "/panel/alertas", label: "Mis alertas" },
  { href: "/panel/pisos", label: "Pisos encontrados" },
  { href: "/panel/favoritos", label: "Favoritos" },
  { href: "/panel/ajustes", label: "Ajustes" },
];

export function PanelNav() {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const nFavoritos = useFavoritos().length;
  return (
    <nav aria-label="Panel">
      <ul className="flex flex-wrap gap-1 text-[15px] font-medium md:flex-col">
        {menu.map((item) => {
          const activo = item.href === pathname || (item.href !== "/panel" && pathname.startsWith(`${item.href}/`));
          return (
            <li key={item.label}>
              <Link
                href={item.href}
                aria-current={activo ? "page" : undefined}
                className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                  activo ? "bg-lima text-tinta" : "text-menta hover:bg-noche hover:text-white"
                }`}
              >
                {item.label}
                {item.href === "/panel/favoritos" && nFavoritos > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${activo ? "bg-tinta text-lima" : "bg-noche text-menta"}`}
                    aria-label={`${nFavoritos} guardados`}
                  >
                    {nFavoritos}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
