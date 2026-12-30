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
import { ajustes } from "@/lib/ajustes";

type Errores = { nombre?: string; correo?: string; contrasena?: string; condiciones?: string };

/** 0–4 según largo, mayúsculas y minúsculas, números y símbolos. */
function fuerza(c: string) {
  if (!c) return 0;
  let n = 0;
  if (c.length >= 8) n++;
  if (c.length >= 12) n++;
  if (/[a-z]/.test(c) && /[A-Z]/.test(c)) n++;
  if (/\d/.test(c) && /[^A-Za-z0-9]/.test(c)) n++;
  return Math.max(1, Math.min(4, n));
}

const NIVEL = [
  { texto: "", color: "" },
  { texto: "Débil", color: "bg-aviso" },
  { texto: "Aceptable", color: "bg-[#C9A227]" },
  { texto: "Buena", color: "bg-[#208A6C]" },
  { texto: "Muy buena", color: "bg-pino" },
];

export function FormRegistro() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [condiciones, setCondiciones] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [cargando, setCargando] = useState(false);
  const nivel = fuerza(contrasena);

  function limpiar(k: keyof Errores) {
    if (errores[k]) setErrores((x) => ({ ...x, [k]: undefined }));
  }

  function crear(e: FormEvent) {
    e.preventDefault();
    const nuevos: Errores = {};
    if (!nombre.trim()) nuevos.nombre = "¿Cómo te llamamos?";
    if (!correo.trim()) nuevos.correo = "Escribe tu correo.";
    else if (!correoValido(correo)) nuevos.correo = "Ese correo no parece válido.";
    if (contrasena.length < 8) nuevos.contrasena = "Usa al menos 8 caracteres.";
    if (!condiciones) nuevos.condiciones = "Necesitas aceptarlas para crear la cuenta.";
    setErrores(nuevos);
    const primero = Object.keys(nuevos)[0];
    if (primero) {
      document.getElementById(primero)?.focus();
      return;
    }
    // Prototipo: no se crea ninguna cuenta; guarda el nombre y el correo en Ajustes y entra al panel.
    setCargando(true);
    ajustes.escribir({ ...ajustes.leer(), nombre: nombre.trim(), correo: correo.trim() });
    setTimeout(() => router.push("/panel"), 700);
  }

  return (
    <div className="flex flex-col gap-7">
      <Encabezado
        titulo="Crea tu cuenta"
        texto="Gratis. En dos minutos tienes tu primera alerta buscando oportunidades en los portales."
      />

      <div className="flex flex-col gap-5">
        <BotonGoogle texto="Registrarme con Google" />
        <Separador>o con tu correo</Separador>

        <form onSubmit={crear} noValidate className="flex flex-col gap-4">
          <CampoTexto
            id="nombre"
            etiqueta="Nombre"
            autoComplete="given-name"
            placeholder="Cómo quieres que te llamemos"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              limpiar("nombre");
            }}
            error={errores.nombre}
          />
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
              limpiar("correo");
            }}
            error={errores.correo}
          />
          <div className="flex flex-col gap-2">
            <CampoContrasena
              id="contrasena"
              etiqueta="Contraseña"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              value={contrasena}
              onChange={(e) => {
                setContrasena(e.target.value);
                limpiar("contrasena");
              }}
              error={errores.contrasena}
            />
            {contrasena && (
              <div className="flex items-center gap-3" aria-live="polite">
                <div className="flex flex-1 gap-1" aria-hidden>
                  {[1, 2, 3, 4].map((i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= nivel ? NIVEL[nivel].color : "bg-linea"}`} />
                  ))}
                </div>
                <span className="w-[72px] text-right text-[13px] text-gris">
                  <span className="sr-only">Seguridad de la contraseña: </span>
                  {NIVEL[nivel].texto}
                </span>
              </div>
            )}
          </div>
          <Casilla
            id="condiciones"
            checked={condiciones}
            onChange={(e) => {
              setCondiciones(e.target.checked);
              limpiar("condiciones");
            }}
            error={errores.condiciones}
          >
            Acepto las{" "}
            <Link href="#" className="font-medium text-tinta underline underline-offset-2">
              condiciones
            </Link>{" "}
            y la{" "}
            <Link href="#" className="font-medium text-tinta underline underline-offset-2">
              política de privacidad
            </Link>
            .
          </Casilla>
          <BotonPrincipal cargando={cargando}>{cargando ? "Creando tu cuenta…" : "Crear cuenta"}</BotonPrincipal>
        </form>
      </div>

      <p className="text-center text-[15px] text-gris">
        ¿Ya tienes cuenta?{" "}
        <Link href="/entrar" className="font-medium text-pino underline-offset-4 hover:underline">
          Entra
        </Link>
      </p>
    </div>
  );
}
