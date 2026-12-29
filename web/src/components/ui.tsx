import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/* Piezas pequeñas reutilizables con el estilo de Clau. */

type ButtonLinkProps = ComponentProps<typeof Link> & {
  tone?: "pino" | "lima" | "blanco" | "contorno";
  size?: "md" | "lg";
};

const tones = {
  pino: "bg-pino text-white hover:bg-pino-oscuro",
  lima: "bg-lima text-tinta hover:bg-[#c9e85a]",
  blanco: "bg-white text-tinta hover:bg-niebla",
  contorno: "border border-linea bg-white text-tinta hover:border-gris-claro",
} as const;

export function ButtonLink({ tone = "pino", size = "md", className, ...props }: ButtonLinkProps) {
  const sizing = size === "lg" ? "px-6 py-4 text-base" : "px-[18px] py-[11px] text-[15px]";
  return (
    <Link
      className={`inline-flex items-center justify-center rounded-[10px] font-medium transition-colors ${sizing} ${tones[tone]} ${className ?? ""}`}
      {...props}
    />
  );
}

type TagProps = {
  tone?: "encaja" | "medias" | "no" | "brote" | "aviso" | "noche" | "oscuro" | "nuevo";
  children: ReactNode;
  className?: string;
};

const tagTones = {
  encaja: "bg-lima text-tinta",
  medias: "bg-brote text-pino",
  no: "bg-apagado text-gris",
  brote: "bg-brote text-pino",
  aviso: "bg-aviso-suave text-aviso",
  noche: "border border-noche-linea text-menta",
  oscuro: "bg-tinta text-white",
  nuevo: "bg-tinta text-lima",
} as const;

export function Tag({ tone = "brote", children, className }: TagProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap ${tagTones[tone]} ${className ?? ""}`}
    >
      {children}
    </span>
  );
}

export function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <span className={`text-[13px] font-medium tracking-[0.08em] ${dark ? "text-gris-claro" : "text-gris"}`}>
      {children}
    </span>
  );
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2
      className={`font-display text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[0.98] font-extrabold tracking-[-0.03em] ${className ?? ""}`}
    >
      {children}
    </h2>
  );
}

/** Formato español: 329.000 € */
export function euros(n: number) {
  return `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" }).format(n)} €`;
}
