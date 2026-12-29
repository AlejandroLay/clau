"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Tag } from "@/components/ui";
import { Interruptor, Segmentado } from "@/components/panel/controles";
import { ajustes as almacenAjustes, useAjustes, type Ajustes } from "@/lib/ajustes";
import { alertasStore } from "@/lib/alertas-store";
import { favoritos as almacenFavoritos } from "@/lib/favoritos";

const SECCIONES = [
  { id: "cuenta", texto: "Tu cuenta" },
  { id: "avisos", texto: "Avisos" },
  { id: "busqueda", texto: "Búsqueda" },
  { id: "datos", texto: "Privacidad y datos" },
];

const HORAS = Array.from({ length: 15 }, (_, i) => `${String(i + 7).padStart(2, "0")}:00`);

export function MisAjustes() {
  const router = useRouter();
  const guardado = useAjustes();
  const [borrador, setBorrador] = useState<Ajustes | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [vinculando, setVinculando] = useState(false);
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);

  // Telegram se conecta y desconecta al momento: no espera a «Guardar cambios».
  const a: Ajustes = { ...(borrador ?? guardado), telegram: guardado.telegram };
  const hayCambios = borrador !== null && JSON.stringify(a) !== JSON.stringify(guardado);

  const set = <K extends keyof Ajustes>(k: K, v: Ajustes[K]) => setBorrador({ ...a, [k]: v });

  function avisar(texto: string) {
    setAviso(texto);
    setTimeout(() => setAviso((actual) => (actual === texto ? null : actual)), 3500);
  }
  function guardar() {
    almacenAjustes.escribir(a);
    setBorrador(null);
    avisar("Cambios guardados");
  }
  function telegram(conectado: boolean) {
    almacenAjustes.escribir({ ...guardado, telegram: { ...guardado.telegram, conectado } });
    setVinculando(false);
    avisar(conectado ? "Telegram conectado" : "Telegram desconectado");
  }
  function exportar() {
    const datos = {
      exportado: new Date().toISOString(),
      ajustes: guardado,
      alertas: JSON.parse(localStorage.getItem("clau:alertas:v2") ?? "null"),
      favoritos: almacenFavoritos.leer(),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "clau-mis-datos.json";
    enlace.click();
    URL.revokeObjectURL(url);
  }
  function borrarTodo() {
    almacenAjustes.reiniciar();
    almacenFavoritos.reiniciar();
    alertasStore.reiniciar();
    router.push("/");
  }

  return (
    <main className="@container flex flex-col gap-6 px-6 py-8 md:px-10">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[40px] leading-none font-extrabold tracking-[-0.03em]">Ajustes</h1>
        <p className="text-[15px] text-gris">Tu cuenta y cómo quieres que Clau te avise.</p>
      </div>

      <div className="grid items-start gap-6 @4xl:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Secciones de ajustes" className="hidden @4xl:sticky @4xl:top-6 @4xl:block">
          <ul className="flex flex-col gap-0.5 text-[15px]">
            {SECCIONES.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block rounded-lg px-3 py-2 text-gris transition-colors hover:bg-white hover:text-tinta">
                  {s.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex max-w-[780px] min-w-0 flex-col gap-5">
          {/* Cuenta */}
          <Seccion id="cuenta" titulo="Tu cuenta">
            <div className="grid gap-4 @xl:grid-cols-2">
              <Texto id="nombre" etiqueta="Nombre" valor={a.nombre} onChange={(v) => set("nombre", v)} autoComplete="name" />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="correo" className="text-sm font-medium">
                  Correo
                </label>
                <div className="relative">
                  <input
                    id="correo"
                    type="email"
                    value={a.correo}
                    onChange={(e) => set("correo", e.target.value)}
                    autoComplete="email"
                    aria-describedby="correo-verificado"
                    className="h-11 w-full rounded-[10px] border border-linea bg-white pr-28 pl-3 text-[15px]"
                  />
                  <Tag tone="brote" className="absolute top-1/2 right-2 -translate-y-1/2 px-2 py-0.5 text-xs">
                    <span id="correo-verificado">Verificado</span>
                  </Tag>
                </div>
              </div>
            </div>
            <Fila titulo="Contraseña" detalle="Te mandamos un enlace al correo para cambiarla.">
              <button
                type="button"
                onClick={() => avisar(`Enlace enviado a ${guardado.correo}`)}
                className="rounded-[10px] border border-linea bg-white px-4 py-2.5 text-sm font-medium hover:border-gris-claro"
              >
                Cambiar contraseña
              </button>
            </Fila>
          </Seccion>

          {/* Avisos */}
          <Seccion id="avisos" titulo="Avisos" detalle="Por dónde te llegan y cuándo. Cada alerta elige su canal entre los que tengas activos.">
            <ul className="flex flex-col divide-y divide-linea-suave rounded-[14px] border border-linea">
              <Canal
                nombre="Telegram"
                estado={a.telegram.conectado ? `Conectado como ${a.telegram.usuario}` : "Sin conectar"}
                activo={a.telegram.conectado}
              >
                {a.telegram.conectado ? (
                  <button type="button" onClick={() => telegram(false)} className="text-sm font-medium text-gris hover:text-aviso">
                    Desconectar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setVinculando(true)}
                    aria-expanded={vinculando}
                    className="rounded-[10px] bg-pino px-4 py-2.5 text-sm font-medium text-white hover:bg-pino-oscuro"
                  >
                    Conectar
                  </button>
                )}
              </Canal>
              {vinculando && !a.telegram.conectado && (
                <li className="flex flex-col gap-3 bg-niebla px-4 py-4 text-sm">
                  <ol className="flex list-decimal flex-col gap-1.5 pl-5">
                    <li>Abre el bot de Clau en Telegram.</li>
                    <li>
                      Envíale este código: <code className="rounded-md bg-white px-2 py-1 font-medium tracking-[0.08em] text-pino">CLAU-4821</code>
                    </li>
                    <li>Vuelve aquí y confirma.</li>
                  </ol>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => telegram(true)} className="rounded-[10px] bg-pino px-4 py-2.5 font-medium text-white hover:bg-pino-oscuro">
                      Ya lo he enviado
                    </button>
                    <button type="button" onClick={() => setVinculando(false)} className="px-2 font-medium text-gris hover:text-tinta">
                      Cancelar
                    </button>
                  </div>
                </li>
              )}
              <Canal nombre="Correo" estado={`Llegan a ${guardado.correo}`} activo>
                <Tag tone="no" className="px-2 py-1 text-xs">Siempre activo</Tag>
              </Canal>
              <Canal nombre="Móvil" estado={a.movil ? "Notificaciones activadas en este dispositivo" : "Desactivado"} activo={a.movil}>
                <Interruptor activo={a.movil} onChange={(v) => set("movil", v)}>
                  <span className="sr-only">Notificaciones en el móvil</span>
                </Interruptor>
              </Canal>
            </ul>

            <div className="flex flex-col gap-3">
              <Interruptor
                activo={a.silencio}
                onChange={(v) => set("silencio", v)}
                detalle="Lo que llegue de noche te espera por la mañana, todo junto."
              >
                Horas de silencio
              </Interruptor>
              {a.silencio && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <label htmlFor="silencio-desde" className="text-gris">De</label>
                  <input
                    id="silencio-desde"
                    type="time"
                    value={a.silencioDesde}
                    onChange={(e) => set("silencioDesde", e.target.value)}
                    className="h-10 rounded-[10px] border border-linea bg-white px-3 tabular-nums"
                  />
                  <label htmlFor="silencio-hasta" className="text-gris">a</label>
                  <input
                    id="silencio-hasta"
                    type="time"
                    value={a.silencioHasta}
                    onChange={(e) => set("silencioHasta", e.target.value)}
                    className="h-10 rounded-[10px] border border-linea bg-white px-3 tabular-nums"
                  />
                </div>
              )}
            </div>

            <Fila titulo="Hora del resumen diario" detalle="Para las alertas que avisan en resumen.">
              <label htmlFor="hora-resumen" className="sr-only">Hora del resumen diario</label>
              <select
                id="hora-resumen"
                value={a.horaResumen}
                onChange={(e) => set("horaResumen", e.target.value)}
                className="h-10 rounded-[10px] border border-linea bg-white px-3 text-[15px] tabular-nums"
              >
                {HORAS.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </Fila>

            <Fila titulo="Máximo de avisos al día" detalle="Si se pasa, el resto te llega en el resumen.">
              <Segmentado
                nombre="max-avisos"
                etiqueta="Máximo de avisos al día"
                valor={a.maxAvisos}
                onChange={(v) => set("maxAvisos", v)}
                compacto
                opciones={[
                  { id: "5", texto: "5" },
                  { id: "10", texto: "10" },
                  { id: "20", texto: "20" },
                  { id: "sin", texto: "Sin límite" },
                ]}
              />
            </Fila>
          </Seccion>

          {/* Búsqueda */}
          <Seccion id="busqueda" titulo="Búsqueda" detalle="Cómo mide Clau los pisos para ti.">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="margen" className="text-sm font-medium">Qué cuenta como «barato para la zona»</label>
                <span className="text-sm font-medium tabular-nums">{a.margenZona === 0 ? "Cualquiera bajo zona" : `${a.margenZona} % o más`}</span>
              </div>
              <input
                id="margen"
                type="range"
                min={0}
                max={20}
                step={1}
                value={a.margenZona}
                onChange={(e) => set("margenZona", Number(e.target.value))}
                className="w-full accent-pino"
              />
              <p className="text-[13px] text-gris">
                Un piso es barato si pide al menos un {a.margenZona} % menos por m² que los parecidos de su barrio.
              </p>
            </div>
            <Interruptor
              activo={a.ocultarDescartados}
              onChange={(v) => set("ocultarDescartados", v)}
              detalle="Los que marques como «Descartado» en Favoritos no vuelven a salir en Pisos encontrados."
            >
              Ocultar pisos descartados
            </Interruptor>
            <Interruptor
              activo={a.agruparPortales}
              onChange={(v) => set("agruparPortales", v)}
              detalle="Si el mismo piso sale en varios portales, recibes un solo aviso."
            >
              Juntar el mismo piso de varios portales
            </Interruptor>
          </Seccion>

          {/* Datos */}
          <Seccion id="datos" titulo="Privacidad y datos">
            <Fila titulo="Descargar mis datos" detalle="Tus ajustes, alertas y favoritos en un archivo.">
              <button
                type="button"
                onClick={exportar}
                className="rounded-[10px] border border-linea bg-white px-4 py-2.5 text-sm font-medium hover:border-gris-claro"
              >
                Descargar
              </button>
            </Fila>
            <div className="flex flex-col gap-3 rounded-[14px] border border-aviso-suave bg-aviso-suave/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-medium text-aviso">Borrar mi cuenta</span>
                  <span className="text-[13px] text-gris">Se borran tus alertas, favoritos y ajustes. No se puede deshacer.</span>
                </div>
                {!confirmarBorrado && (
                  <button
                    type="button"
                    onClick={() => setConfirmarBorrado(true)}
                    className="rounded-[10px] border border-aviso px-4 py-2.5 text-sm font-medium text-aviso hover:bg-aviso hover:text-white"
                  >
                    Borrar cuenta
                  </button>
                )}
              </div>
              {confirmarBorrado && (
                <div className="flex flex-wrap items-center gap-3 text-sm" role="alert">
                  <span>¿Seguro? En el prototipo vuelve todo a los datos de ejemplo.</span>
                  <button type="button" onClick={borrarTodo} className="rounded-[10px] bg-aviso px-4 py-2.5 font-medium text-white">
                    Sí, borrar todo
                  </button>
                  <button type="button" onClick={() => setConfirmarBorrado(false)} className="px-2 font-medium text-gris hover:text-tinta">
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          </Seccion>

          <p className="text-[13px] text-gris">Prototipo: los ajustes se guardan solo en este navegador.</p>
        </div>
      </div>

      {/* Barra de guardar */}
      {hayCambios && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-tinta px-5 py-3.5 text-white shadow-[0_12px_32px_-8px_rgba(15,26,23,0.4)]">
          <span className="text-[15px]">Tienes cambios sin guardar</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setBorrador(null)} className="px-3 py-2 text-sm font-medium text-menta hover:text-white">
              Descartar
            </button>
            <button type="button" onClick={guardar} className="rounded-[10px] bg-lima px-4 py-2.5 text-sm font-medium text-tinta hover:bg-[#c9e85a]">
              Guardar cambios
            </button>
          </div>
        </div>
      )}
      {aviso && !hayCambios && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-[12px] bg-tinta px-5 py-3.5 text-[15px] text-white shadow-[0_12px_32px_-8px_rgba(15,26,23,0.4)]"
        >
          {aviso}
        </div>
      )}
    </main>
  );
}

/* ───────────── Piezas ───────────── */

function Seccion({ id, titulo, detalle, children }: { id: string; titulo: string; detalle?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="flex scroll-mt-6 flex-col gap-5 rounded-[18px] border border-linea bg-white p-5 md:p-6">
      <div className="flex flex-col gap-0.5">
        <h2 id={`${id}-titulo`} className="text-lg font-medium">
          {titulo}
        </h2>
        {detalle && <p className="text-sm text-gris">{detalle}</p>}
      </div>
      {children}
    </section>
  );
}

function Fila({ titulo, detalle, children }: { titulo: string; detalle?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm">{titulo}</span>
        {detalle && <span className="text-[13px] text-gris">{detalle}</span>}
      </div>
      {children}
    </div>
  );
}

function Texto({ id, etiqueta, valor, onChange, autoComplete }: { id: string; etiqueta: string; valor: string; onChange: (v: string) => void; autoComplete?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {etiqueta}
      </label>
      <input
        id={id}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="h-11 rounded-[10px] border border-linea bg-white px-3 text-[15px]"
      />
    </div>
  );
}

function Canal({ nombre, estado, activo, children }: { nombre: string; estado: string; activo: boolean; children: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
      <div className="flex items-center gap-3">
        <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${activo ? "bg-lima shadow-[inset_0_0_0_1px_rgba(15,26,23,0.25)]" : "bg-linea"}`} />
        <div className="flex flex-col">
          <span className="text-[15px] font-medium">{nombre}</span>
          <span className="text-[13px] text-gris">{estado}</span>
        </div>
      </div>
      {children}
    </li>
  );
}
