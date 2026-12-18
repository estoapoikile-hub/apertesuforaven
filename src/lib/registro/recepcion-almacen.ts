import "server-only";
import { createClient } from "@supabase/supabase-js";
import { ErrorRegistro, type Solicitud } from "./recepcion";

function tablaRegistro() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }).from("solicitudes_registro");
  }
  throw new ErrorRegistro(503, "El registro está temporalmente fuera de servicio. Inténtalo más tarde.");
}

export async function guardarSolicitud(solicitud: Solicitud): Promise<string> {
  const tabla = tablaRegistro();
  // El importe cero conserva la exoneración aunque se habiliten los cobros más adelante.
  // Los nuevos ingresos siguen pendientes de revisión administrativa.
  const { error } = await tabla.insert({
    ...solicitud,
    titulo: "\\x" + solicitud.titulo.toString("hex"),
    monto_bs: 0,
    estado_pago: solicitud.tipo === "recenso" ? "aprobado" : "pendiente",
  });
  if (!error) return solicitud.referencia;
  if (error.code !== "23505") throw new Error("No se pudo guardar la solicitud");
  const { data, error: errorConsulta } = await tabla.select("referencia, huella").eq("id", solicitud.id).maybeSingle();
  if (errorConsulta || !data) throw new Error("No se pudo recuperar la referencia");
  if (data.huella !== solicitud.huella) {
    throw new ErrorRegistro(409, "Esta solicitud ya fue registrada con otros datos. Inicia un trámite nuevo.");
  }
  return data.referencia;
}

export async function retomarSolicitud(referencia: string) {
  const tabla = tablaRegistro();
  const { data, error } = await tabla.select("referencia, tipo, estadoPago:estado_pago").eq("referencia", referencia).maybeSingle();
  if (error) throw new Error("No se pudo consultar la solicitud");
  return data;
}
