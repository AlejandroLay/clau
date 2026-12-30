"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BotonPrincipal, CampoTexto, Encabezado, correoValido } from "@/components/cuenta/formulario";

export function FormRecuperar() {
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState<string>();
  const [cargando, setCargando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!correoValido(correo)) {
      setError(correo.trim() ? "Ese correo no parece válido." : "Escribe tu correo.");
      document.getElementById("correo")?.focus();
      return;
    }
    // Prototipo: no se envía nada todavía.
    setCargando(true);
    setTimeout(() => {
      setCargando(false);
      setEnviado(true);
    }, 700);
  }

  if (enviado) {
    return (
      <div className="flex flex-col gap-7" role="status">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-lima">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-7" aria-hidden>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
        </span>
        <Encabezado
          titulo="Revisa tu correo"
          texto={
            <>
              Si hay una cuenta con <span className="font-medium text-tinta">{correo.trim()}</span>, te llegará un enlace para
              elegir una contraseña nueva. Caduca en 30 minutos.
            </>
          }
        />
        <div className="flex flex-col gap-3">
          <Link
            href="/entrar"
            className="flex h-12 items-center justify-center rounded-[10px] bg-pino text-[15px] font-medium text-white hover:bg-pino-oscuro"
          >
            Volver a entrar
          </Link>
          <p className="text-center text-sm text-gris">
            ¿No te llega? Mira en spam o{" "}
            <button type="button" onClick={() => setEnviado(false)} className="font-medium text-pino underline-offset-4 hover:underline">
              prueba con otro correo
            </button>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <Link href="/entrar" className="w-fit text-sm font-medium text-gris hover:text-tinta">
        ← Entrar
      </Link>
      <Encabezado titulo="¿Olvidaste tu contraseña?" texto="Escribe tu correo y te mandamos un enlace para elegir otra." />
      <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
        <CampoTexto
          id="correo"
          etiqueta="Correo"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="tu@correo.com"
          value={correo}
          onChange={(e) => {
            setCorreo(e.target.value);
            setError(undefined);
          }}
          error={error}
        />
        <BotonPrincipal cargando={cargando}>{cargando ? "Enviando…" : "Enviar enlace"}</BotonPrincipal>
      </form>
    </div>
  );
}
