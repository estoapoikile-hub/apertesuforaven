"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Formulario } from "./formulario";
import { PagoMovil } from "./pago-movil";

const tramites = {
  recenso: { nombre: "Recenso", descripcion: "Ya soy parte de la asociación y quiero actualizar mi ficha." },
  "nuevo-ingreso": { nombre: "Nuevo ingreso", descripcion: "Quiero incorporarme a la asociación por primera vez." },
};
export type Tipo = keyof typeof tramites;
export type Recibo = { referencia: string; tipo: Tipo };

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
      ? { tipo: valor.tipo, referencia: valor.referencia }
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
      continuar({ referencia, tipo: datos.tipo });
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
      }}>Retomar un pago con mi referencia</button>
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
          <button type="submit" className="registro-accion" disabled={buscando}>{buscando ? "Buscando solicitud…" : "Continuar al pago"}</button>
        </form>}
      </div>
    </div>
  );
}

export function Registro({ tipoInicial = null }: { tipoInicial?: Tipo | null }) {
  const [tipo, setTipo] = useState<Tipo | null>(tipoInicial);
  const [reciboActual, setReciboActual] = useState<Recibo | null>(null);
  const sesion = useSyncExternalStore(escucharCambios, leerSesion, () => null);
  const recibo = reciboActual ?? (tipoInicial ? null : interpretarRecibo(sesion));
  const paso = recibo ? 3 : tipo ? 2 : 1;
  const titulo = useRef<HTMLHeadingElement>(null);

  function enfocarTitulo() {
    requestAnimationFrame(() => {
      titulo.current?.focus({ preventScroll: true });
      titulo.current?.scrollIntoView({ block: "start" });
    });
  }

  function elegir(tramite: Tipo) {
    setTipo(tramite);
    enfocarTitulo();
  }

  function continuarAlPago(nuevo: Recibo) {
    setReciboActual(nuevo);
    guardarSesion(nuevo);
    enfocarTitulo();
  }

  return (
    <section className="registro">
      <ol className="registro-pasos" aria-label="Pasos del registro">
        {["Trámite", "Ficha gremial", "Pago Móvil"].map((nombre, index) => (
          <li key={nombre} aria-current={paso === index + 1 ? "step" : undefined} data-activo={paso >= index + 1}>
            <span>{index + 1}</span>{nombre}
          </li>
        ))}
      </ol>
      <h1 ref={titulo} tabIndex={-1}>{recibo ? "Pago de la solicitud" : tipo ? tramites[tipo].nombre : "Registro gremial"}</h1>
      {recibo ? (
        <PagoMovil recibo={recibo} reiniciar={() => {
          guardarSesion(null);
          setReciboActual(null);
          setTipo(null);
          enfocarTitulo();
        }} />
      ) : tipo ? (
        <>
          <p className="registro-intro">{tipo === "recenso" ? "Actualiza tus datos de contacto, formación y experiencia para el recenso de socios." : "Completa tu ficha para solicitar el ingreso a APERTESUFORAVEN."}</p>
          <Formulario tipo={tipo} cambiar={() => elegir(tipo === "recenso" ? "nuevo-ingreso" : "recenso")} recibido={continuarAlPago} />
        </>
      ) : (
        <>
          <p className="registro-intro">Elige el trámite que corresponde a tu relación con APERTESUFORAVEN.</p>
          <div className="registro-elecciones">
            {(Object.entries(tramites) as [Tipo, (typeof tramites)[Tipo]][]).map(([valor, opcion]) => (
              <button type="button" key={valor} onClick={() => elegir(valor)}>
                <strong>{opcion.nombre}</strong>
                <span>{opcion.descripcion}</span>
              </button>
            ))}
          </div>
          <p data-revelar className="registro-preparacion">Ten a mano tu cédula y una copia digital de tu título. Ambos trámites tienen un costo de <strong>USD 5</strong>, pagaderos en bolívares a la tasa del BCV del día.</p>
          <RetomarPago continuar={continuarAlPago} />
        </>
      )}
    </section>
  );
}
