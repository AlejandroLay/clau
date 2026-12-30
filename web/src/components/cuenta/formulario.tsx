"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";

/* Piezas de los formularios de cuenta (entrar, registro, recuperar). */

export function Encabezado({ titulo, texto }: { titulo: string; texto: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="font-display text-[40px] leading-[1] font-extrabold tracking-[-0.03em]">{titulo}</h1>
      <p className="text-[15px] leading-relaxed text-gris">{texto}</p>
    </div>
  );
}

type CampoProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  etiqueta: string;
  error?: string;
  extra?: ReactNode;
};

export function CampoTexto({ id, etiqueta, error, extra, className, ...props }: CampoProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {etiqueta}
        </label>
        {extra}
      </div>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-12 rounded-[10px] border bg-white px-3.5 text-[15px] transition-colors placeholder:text-gris-claro focus:border-pino ${
          error ? "border-aviso" : "border-linea"
        } ${className ?? ""}`}
        {...props}
      />
      {error && <MensajeError id={`${id}-error`}>{error}</MensajeError>}
    </div>
  );
}

export function CampoContrasena({
  id,
  etiqueta,
  error,
  extra,
  ...props
}: Omit<CampoProps, "type">) {
  const [ver, setVer] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {etiqueta}
        </label>
        {extra}
      </div>
      <div className="relative">
        <input
          id={id}
          type={ver ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-12 w-full rounded-[10px] border bg-white pr-12 pl-3.5 text-[15px] transition-colors placeholder:text-gris-claro focus:border-pino ${
            error ? "border-aviso" : "border-linea"
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVer((v) => !v)}
          aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={ver}
          className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-gris transition-colors hover:bg-niebla hover:text-tinta"
        >
          <IconoOjo tachado={ver} />
        </button>
      </div>
      {error && <MensajeError id={`${id}-error`}>{error}</MensajeError>}
    </div>
  );
}

export function MensajeError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-center gap-1.5 text-[13px] text-aviso">
      <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="currentColor" aria-hidden>
        <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm-.75 3.5h1.5v4.5h-1.5V4.5Zm0 5.75h1.5v1.5h-1.5v-1.5Z" />
      </svg>
      {children}
    </p>
  );
}

export function BotonPrincipal({ cargando, children }: { cargando: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={cargando}
      className="flex h-12 items-center justify-center gap-2 rounded-[10px] bg-pino text-[15px] font-medium text-white transition-colors hover:bg-pino-oscuro disabled:cursor-wait disabled:opacity-80"
    >
      {cargando && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
      {children}
    </button>
  );
}

export function BotonGoogle({ texto = "Continuar con Google" }: { texto?: string }) {
  return (
    <button
      type="button"
      className="flex h-12 items-center justify-center gap-3 rounded-[10px] border border-linea bg-white text-[15px] font-medium transition-colors hover:border-gris-claro hover:bg-niebla"
    >
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81Z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.92l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
        <path fill="#FBBC05" d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.28a12 12 0 0 0 0 10.76l4.01-3.1Z" />
        <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.28 6.62l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77Z" />
      </svg>
      {texto}
    </button>
  );
}

export function Separador({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-[13px] text-gris">
      <span className="h-px flex-1 bg-linea" aria-hidden />
      {children}
      <span className="h-px flex-1 bg-linea" aria-hidden />
    </div>
  );
}

export function Casilla({ id, children, error, ...props }: InputHTMLAttributes<HTMLInputElement> & { id: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-sm text-gris">
        <input
          id={id}
          type="checkbox"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-[18px] shrink-0 cursor-pointer rounded accent-pino"
          {...props}
        />
        <span>{children}</span>
      </label>
      {error && <MensajeError id={`${id}-error`}>{error}</MensajeError>}
    </div>
  );
}

export const correoValido = (c: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.trim());

function IconoOjo({ tachado }: { tachado: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {tachado && <path d="m3 3 18 18" />}
    </svg>
  );
}
