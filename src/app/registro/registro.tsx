"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Formulario } from "./formulario";
import { PagoMovil } from "./pago-movil";

export type Tipo = "recenso" | "nuevo-ingreso";
export type Recibo = { referencia: string; tipo: Tipo; estado?: string; requierePago: boolean };

const clave = "apertesuforaven.registro.pendiente";

function escucharCambios(notificar: () => void) {
  window.addEventListener("registro-actualizado", notificar);
  return () => window.removeEventListener("registro-actualizado", notificar);
}

function leerSesion() {
  try { return sessionStorage.getItem(clave); } catch { return null; }
}

function guardarSesion(recibo: Recibo | null) {
  try {
    if (recibo) sessionStorage.setItem(clave, JSON.stringify(recibo));
    else sessionStorage.removeItem(clave);
    window.dispatchEvent(new Event("registro-actualizado"));
  } catch { /* La solicitud también queda disponible en memoria. */ }
}

function interpretarRecibo(texto: string | null): Recibo | null {
  if (!texto) return null;
  try {
    const valor = JSON.parse(texto);
    return valor && (valor.tipo === "recenso" || valor.tipo === "nuevo-ingreso") && typeof valor.referencia === "string" && valor.referencia
      && typeof valor.requierePago === "boolean"
      ? { tipo: valor.tipo, referencia: valor.referencia, estado: valor.estado, requierePago: false }
      : null;
  } catch { return null; }
}

function RetomarPago({ continuar }: { continuar: (recibo: Recibo) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [referencia, setReferencia] = useState("");
  const [error, setError] = useState("");
  const [buscando, setBuscando] = useState(false);
  const peticion = useRef<AbortController | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => () => peticion.current?.abort(), []);

  async function buscar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (peticion.current) return;
    const controlador = new AbortController();
    peticion.current = controlador;
    setError("");
    setBuscando(true);
    try {
      const respuesta = await fetch("/api/registro/retomar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referencia }),
        signal: controlador.signal,
      });
      const datos = await respuesta.json();
      if (!respuesta.ok || datos.referencia !== referencia || !(datos.tipo === "recenso" || datos.tipo === "nuevo-ingreso")) {
        setError(datos.error || "No pudimos recuperar la solicitud. Comprueba la referencia y vuelve a intentarlo.");
        return;
      }
      continuar({ referencia, tipo: datos.tipo, requierePago: false, estado: datos.estadoPago });
    } catch {
      if (!controlador.signal.aborted) setError("No pudimos consultar la referencia. Revisa tu conexión y vuelve a intentarlo.");
    } finally {
      peticion.current = null;
      if (!controlador.signal.aborted) setBuscando(false);
    }
  }

  return (
    <div className="registro-retomar">
      <button type="button" className="registro-enlace" aria-expanded={abierto} aria-controls="retomar-pago" disabled={buscando} onClick={() => {
        setAbierto(!abierto);
        if (!abierto) requestAnimationFrame(() => campo.current?.focus());
      }}>Consultar mi solicitud con la referencia</button>
      <div id="retomar-pago">
        {abierto && <form onSubmit={buscar}>
          <label className="registro-campo">
            <span>Referencia de solicitud</span>
            <input ref={campo} value={referencia} autoComplete="off" autoCapitalize="characters" spellCheck={false}
              onChange={(event) => { setReferencia(event.target.value.trim().toUpperCase()); setError(""); }}
              pattern="APF-[0-9A-F]{16}" title="APF- seguido de 16 letras de la A a la F o números."
              required readOnly={buscando} aria-describedby="referencia-ayuda" />
            <small id="referencia-ayuda">Copia el código que recibiste al guardar tu ficha. Empieza por APF- y tiene 16 caracteres después del guion.</small>
          </label>
          {error && <p className="registro-error" role="alert">{error}</p>}
          <button type="submit" className="registro-accion" disabled={buscando}>{buscando ? "Buscando solicitud…" : "Consultar solicitud"}</button>
        </form>}
      </div>
    </div>
  );
}

function ConfirmacionCenso({ recibo: { referencia, estado, tipo }, reiniciar }: { recibo: Recibo; reiniciar: () => void }) {
  return (
    <section className="registro-pago" aria-live="polite">
      <h2>{estado === "rechazado" ? "Solicitud rechazada" : estado === "aprobado" ? "Solicitud aprobada" : tipo === "recenso" ? "Tu censo quedó registrado" : "Solicitud en revisión"}</h2>
      <p>Este trámite es gratuito. Conserva tu referencia de solicitud <strong>{referencia}</strong> por si necesitas consultarla.</p>
      <button type="button" className="registro-accion" onClick={reiniciar}>Iniciar otro censo</button>
    </section>
  );
}

export function Registro() {
  const [reciboActual, setReciboActual] = useState<Recibo | null>(null);
  const sesion = useSyncExternalStore(escucharCambios, leerSesion, () => null);
  const recibo = reciboActual ?? interpretarRecibo(sesion);
  const paso = recibo ? 2 : 1;
  const titulo = useRef<HTMLHeadingElement>(null);

  function enfocarTitulo() {
    requestAnimationFrame(() => {
      titulo.current?.focus({ preventScroll: true });
      titulo.current?.scrollIntoView({ block: "start" });
    });
  }

  function continuar(nuevo: Recibo) {
    setReciboActual(nuevo);
    guardarSesion(nuevo);
    enfocarTitulo();
  }

  function reiniciar() {
    guardarSesion(null);
    setReciboActual(null);
    enfocarTitulo();
  }

  return (
    <section className="registro">
      <ol className="registro-pasos" aria-label="Pasos del censo">
        {["Ficha del censo", "Confirmación"].map((nombre, index) => (
          <li key={nombre} aria-current={paso === index + 1 ? "step" : undefined} data-activo={paso >= index + 1}>
            <span>{index + 1}</span>{nombre}
          </li>
        ))}
      </ol>
      <h1 ref={titulo} tabIndex={-1}>{recibo ? (recibo.requierePago ? "Pago de la solicitud" : "Censo recibido") : "Censo gremial"}</h1>
      {recibo ? (
        recibo.requierePago
          ? <PagoMovil recibo={recibo} reiniciar={reiniciar} />
          : <ConfirmacionCenso recibo={recibo} reiniciar={reiniciar} />
      ) : (
        <>
          <p className="registro-intro">
            <strong>Por ahora, el nuevo ingreso y el recenso son gratuitos.</strong> Aún no hay una cuenta disponible para recibir pagos.
          </p>
          <p className="registro-intro">
            La inscripción habitual de <strong>USD 5</strong> está temporalmente exonerada.
            La cuota mensual de sostenimiento es de <strong>USD 2</strong>. Ambos importes se calculan en bolívares a la tasa del BCV del día.
          </p>
          <Formulario recibido={continuar} />
          <RetomarPago continuar={continuar} />
        </>
      )}
    </section>
  );
}
