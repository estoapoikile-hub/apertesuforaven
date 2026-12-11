import { useCallback, useEffect, useRef, useState } from "react";
import type { Recibo } from "./registro";

type Pago = {
  banco: string; identificacion: string; telefono: string; whatsapp: string;
  tasa: number; fecha: string; fechaValor: string; monto: number;
};
const bolivares = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const tasaBCV = new Intl.NumberFormat("es-VE", { maximumFractionDigits: 8 });
const fechaCaracas = new Intl.DateTimeFormat("es-VE", { dateStyle: "long", timeZone: "America/Caracas" });

async function consultarPago(signal?: AbortSignal): Promise<Pago | null> {
  const respuesta = await fetch("/api/registro/pago", { cache: "no-store", signal });
  if (!respuesta.ok) return null;
  const { pago } = await respuesta.json();
  return pago ?? null;
}

function urlComprobante(recibo: Pick<Recibo, "referencia" | "tipo">, pago: Pago) {
  const texto = [
    "Hola, envío mi comprobante de Pago Móvil para la revisión de mi solicitud de " + (recibo.tipo === "recenso" ? "recenso." : "nuevo ingreso."),
    "Referencia de solicitud: " + recibo.referencia + ".",
    "Importe: Bs. " + bolivares.format(pago.monto) + " según la cotización del " + pago.fecha + ".",
  ].join(" ");
  return "https://wa.me/" + pago.whatsapp + "?text=" + encodeURIComponent(texto);
}

type EstadoPago = "pendiente" | "aprobado" | "rechazado";
type Consulta =
  | { estado: "consultando" | "error" | "aprobado" | "rechazado" }
  | { estado: "pendiente"; pago: Pago | null };

async function consultarEstado(referencia: string, tipo: Recibo["tipo"], signal: AbortSignal): Promise<EstadoPago> {
  const respuesta = await fetch("/api/registro/retomar", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referencia }),
    signal,
  });
  if (!respuesta.ok) throw new Error("Estado no disponible");
  const datos = await respuesta.json();
  if (datos.referencia !== referencia || datos.tipo !== tipo || !["pendiente", "aprobado", "rechazado"].includes(datos.estadoPago)) {
    throw new Error("Estado no disponible");
  }
  return datos.estadoPago;
}

function cambioCotizacion(actual: Pago, anterior: Pago) {
  return actual.fecha !== anterior.fecha || actual.monto !== anterior.monto || actual.tasa !== anterior.tasa
    || actual.banco !== anterior.banco || actual.telefono !== anterior.telefono || actual.identificacion !== anterior.identificacion;
}

export function PagoMovil({ recibo: { referencia, tipo }, reiniciar }: { recibo: Recibo; reiniciar: () => void }) {
  const [consulta, setConsulta] = useState<Consulta>({ estado: "consultando" });
  const [aviso, setAviso] = useState("");
  const [anterior, setAnterior] = useState<Pago | null>(null);
  const peticion = useRef<AbortController | null>(null);
  const ultimaCotizacion = useRef<Pago | null>(null);

  const comprobar = useCallback(async (envio?: { cotizacion: Pago; anterior: boolean }) => {
    if (peticion.current) return;
    const controlador = new AbortController();
    peticion.current = controlador;
    const plazo = window.setTimeout(() => {
      if (!controlador.signal.aborted) {
        controlador.abort();
        setConsulta({ estado: "error" });
      }
    }, 15000);
    setConsulta({ estado: "consultando" });
    setAviso("");
    try {
      const estado = await consultarEstado(referencia, tipo, controlador.signal);
      if (controlador.signal.aborted) return;
      if (estado !== "pendiente") {
        ultimaCotizacion.current = null;
        setAnterior(null);
        setConsulta({ estado });
        return;
      }

      const actual = await consultarPago(controlador.signal).catch(() => null);
      if (controlador.signal.aborted) return;
      const previa = envio?.cotizacion ?? ultimaCotizacion.current;
      if (actual) ultimaCotizacion.current = actual;
      setConsulta({ estado, pago: actual });
      if (envio?.anterior) {
        const original = { ...envio.cotizacion, whatsapp: actual?.whatsapp ?? envio.cotizacion.whatsapp };
        window.location.assign(urlComprobante({ referencia, tipo }, original));
      } else if (previa && (!actual || cambioCotizacion(actual, previa))) {
        setAnterior({ ...previa, whatsapp: actual?.whatsapp ?? previa.whatsapp });
        setAviso(actual ? "Los datos del pago se actualizaron. Revisa el importe y los datos bancarios antes de continuar." : "Si ya hiciste el Pago Móvil, puedes enviar el comprobante del importe que viste.");
      } else if (envio && actual) {
        window.location.assign(urlComprobante({ referencia, tipo }, actual));
      }
    } catch {
      if (!controlador.signal.aborted) setConsulta({ estado: "error" });
    } finally {
      window.clearTimeout(plazo);
      if (peticion.current === controlador) peticion.current = null;
    }
  }, [referencia, tipo]);

  useEffect(() => {
    let activo = true;
    function alVolver() {
      if (!activo) return;
      if (document.visibilityState === "visible") {
        void comprobar();
      } else {
        peticion.current?.abort();
        peticion.current = null;
      }
    }
    function restaurada(evento: PageTransitionEvent) {
      if (evento.persisted) alVolver();
    }
    queueMicrotask(alVolver);
    document.addEventListener("visibilitychange", alVolver);
    window.addEventListener("pageshow", restaurada);
    return () => {
      activo = false;
      document.removeEventListener("visibilitychange", alVolver);
      window.removeEventListener("pageshow", restaurada);
      peticion.current?.abort();
      peticion.current = null;
    };
  }, [comprobar]);

  const pago = consulta.estado === "pendiente" ? consulta.pago : null;
  return (
    <>
      <p className="registro-intro">Conserva la referencia de tu solicitud de {tipo === "recenso" ? "recenso" : "nuevo ingreso"} para consultar la revisión de tesorería.</p>
      <p className="registro-referencia">Referencia de solicitud <strong>{referencia}</strong></p>
      {pago ? (
        <section className="registro-pago" aria-label="Datos para Pago Móvil">
          <h2>Importe a transferir</h2>
          <p className="registro-monto">Bs. {bolivares.format(pago.monto)}</p>
          <p>Equivalente a USD 5 al {fechaCaracas.format(new Date(pago.fecha + "T12:00:00-04:00"))}. Tasa del BCV de Bs. {tasaBCV.format(pago.tasa)} por dólar{pago.fechaValor && pago.fechaValor !== pago.fecha ? ", con fecha valor del " + fechaCaracas.format(new Date(pago.fechaValor + "T12:00:00-04:00")) : ""}.</p>
          <dl>
            <div><dt>Banco</dt><dd>{pago.banco}</dd></div>
            <div><dt>Cédula o RIF del titular</dt><dd>{pago.identificacion}</dd></div>
            <div><dt>Teléfono de Pago Móvil</dt><dd>{pago.telefono}</dd></div>
          </dl>
          <p>Haz el Pago Móvil desde tu banco. Luego abre WhatsApp con el botón y adjunta la imagen del comprobante para que la asociación revise el pago.</p>
          <button className="registro-accion" type="button" onClick={() => void comprobar({ cotizacion: pago, anterior: false })}>Ya pagué · Enviar comprobante por WhatsApp</button>
        </section>
      ) : (
        <section className="registro-pago" aria-live="polite">
          {consulta.estado === "consultando" && <p>Consultando el estado de tu pago…</p>}
          {consulta.estado === "error" && <>
            <h2>Estado de pago no disponible</h2>
            <p>No pudimos comprobar la revisión de tesorería. Vuelve a consultar con esta referencia antes de transferir.</p>
          </>}
          {consulta.estado === "aprobado" && <>
            <h2>Pago aprobado</h2>
            <p>Tesorería aprobó el pago de esta solicitud.</p>
          </>}
          {consulta.estado === "rechazado" && <>
            <h2>Pago rechazado</h2>
            <p>Contacta a la tesorería de APERTESUFORAVEN con tu referencia de solicitud antes de realizar otro pago.</p>
          </>}
          {consulta.estado === "pendiente" && <>
            <h2>Pago pendiente</h2>
            <p>Los datos para transferir aún no están disponibles. Tu solicitud está guardada. Vuelve a consultar el importe antes de hacer el pago.</p>
          </>}
          {(consulta.estado === "error" || consulta.estado === "pendiente") && <button type="button" className="registro-accion" onClick={() => void comprobar()}>Volver a consultar</button>}
        </section>
      )}
      {consulta.estado === "pendiente" && aviso && <p role="status" className="registro-nota">{aviso}</p>}
      {consulta.estado === "pendiente" && anterior && <p className="registro-nota"><button type="button" className="registro-enlace" onClick={() => void comprobar({ cotizacion: anterior, anterior: true })}>Ya transferí Bs. {bolivares.format(anterior.monto)} con los datos anteriores. Enviar ese comprobante por WhatsApp.</button></p>}
      <button className="registro-enlace" type="button" onClick={reiniciar}>Iniciar otro censo</button>
    </>
  );
}
