import Link from "next/link";
import { ClauLogo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-linea">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-gris">
        <div className="flex flex-wrap items-center gap-4">
          <ClauLogo size={20} />
          <span>© 2026 Clau. Estimaciones orientativas, no asesoramiento financiero.</span>
        </div>
        <nav aria-label="Pie de página" className="flex gap-5">
          <Link href="#" className="underline-offset-4 hover:underline">Privacidad</Link>
          <Link href="#" className="underline-offset-4 hover:underline">Contacto</Link>
        </nav>
      </div>
    </footer>
  );
}
