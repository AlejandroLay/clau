"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  BotonGoogle,
  BotonPrincipal,
  CampoContrasena,
  CampoTexto,
  Casilla,
  Encabezado,
  Separador,
  correoValido,
} from "@/components/cuenta/formulario";

type Errores = { correo?: string; contrasena?: string };

export function FormEntrar() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [errores, setErrores] = useState<Errores>({});
  const [cargando, setCargando] = useState(false);

  function entrar(e: FormEvent) {
    e.preventDefault();
    const nuevos: Errores = {};
    if (!correo.trim()) nuevos.correo = "Escribe tu correo.";
    else if (!correoValido(correo)) nuevos.correo = "Ese correo no parece válido.";
    if (!contrasena) nuevos.contrasena = "Escribe tu contraseña.";
    setErrores(nuevos);
    const primero = Object.keys(nuevos)[0];
    if (primero) {
      document.getElementById(primero)?.focus();
      return;
    }
    // Prototipo: todavía no se comprueba la cuenta; entra directamente al panel.
    setCargando(true);
    setTimeout(() => router.push("/panel"), 700);
  }

  return (
    <div className="flex flex-col gap-7">
      <Encabezado titulo="Entra en Clau" texto="Tus alertas, tus oportunidades y tus números te esperan." />

      <div className="flex flex-col gap-5">
        <BotonGoogle />
        <Separador>o con tu correo</Separador>

        <form onSubmit={entrar} noValidate className="flex flex-col gap-4">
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
              if (errores.correo) setErrores((x) => ({ ...x, correo: undefined }));
            }}
            error={errores.correo}
          />
          <CampoContrasena
            id="contrasena"
            etiqueta="Contraseña"
            autoComplete="current-password"
            value={contrasena}
            onChange={(e) => {
              setContrasena(e.target.value);
              if (errores.contrasena) setErrores((x) => ({ ...x, contrasena: undefined }));
            }}
            error={errores.contrasena}
            extra={
              <Link href="/recuperar" className="text-[13px] font-medium text-pino underline-offset-4 hover:underline">
                ¿La has olvidado?
              </Link>
            }
          />
          <Casilla id="recordarme" defaultChecked>
            Mantener la sesión iniciada
          </Casilla>
          <BotonPrincipal cargando={cargando}>{cargando ? "Entrando…" : "Entrar"}</BotonPrincipal>
        </form>
      </div>

      <p className="text-center text-[15px] text-gris">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/registro" className="font-medium text-pino underline-offset-4 hover:underline">
          Créala gratis
        </Link>
      </p>
    </div>
  );
}
