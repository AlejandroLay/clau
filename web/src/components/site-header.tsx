import Link from "next/link";
import { ClauLogo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui";

const links = [
  { href: "/#como", label: "Cómo funciona" },
  { href: "/#numeros", label: "Las cuentas" },
  { href: "/#avisos", label: "Avisos" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-linea bg-white/90 backdrop-blur">
      <nav
        aria-label="Principal"
        className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-6 py-4"
      >
        <Link href="/" aria-label="Clau, inicio" className="rounded-md">
          <ClauLogo size={28} />
        </Link>
        <div className="flex items-center gap-7 text-[15px] font-medium">
          <ul className="hidden items-center gap-7 md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-gris transition-colors hover:text-tinta">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/entrar" className="hidden text-tinta sm:inline">
            Entrar
          </Link>
          <ButtonLink href="/registro">Crear cuenta</ButtonLink>
        </div>
      </nav>
    </header>
  );
}
