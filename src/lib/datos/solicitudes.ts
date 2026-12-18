import "server-only";
import type { Seccional } from "@/lib/types";
import { servicio } from "@/lib/supabase/servicio";
import { crearCuentaSocio } from "./usuarios";
import { inicialesDe, type FilaSolicitud } from "./tipos";

export async function solicitudesPendientes(): Promise<FilaSolicitud[]> {
  const { data, error } = await servicio()
    .from("solicitudes_registro")
    .select("id, referencia, tipo, nombre, cedula, correo, telefono, perfil, estado_pago, titulo_mime, monto_bs, creado_en")
    .eq("estado_pago", "pendiente")
    .order("creado_en", { ascending: true });
  if (error) throw new Error("No se pudieron consultar las solicitudes.");
  return (data ?? []) as FilaSolicitud[];
}

export async function rechazarSolicitud(id: string, aprobadaPor: string) {
  const { error } = await servicio()
    .from("solicitudes_registro")
    .update({ estado_pago: "rechazado", aprobada_por: aprobadaPor, aprobada_en: new Date().toISOString() })
    .eq("id", id)
    .eq("estado_pago", "pendiente");
  if (error) throw new Error("No se pudo rechazar la solicitud.");
}

export type AprobacionIngreso = {
  id: string;
  seccional: Seccional;
  promocion?: number | null;
  especialidad?: string | null;
  montoBs: number;
  aprobadaPor: string;
};

/**
 * Aprueba el pago de una solicitud y, si es nuevo ingreso, crea al socio y
 * su cuenta de acceso. Devuelve la contraseña temporal si generó cuenta.
 */
export async function aprobarSolicitud(datos: AprobacionIngreso): Promise<{ claveTemporal: string; correo: string } | null> {
  const { data: solicitud, error: errorLectura } = await servicio()
    .from("solicitudes_registro")
    .select("id, tipo, nombre, cedula, correo, telefono, perfil, estado_pago, monto_bs")
    .eq("id", datos.id)
    .maybeSingle();
  if (errorLectura || !solicitud) throw new Error("La solicitud no existe.");
  const gratis = solicitud.monto_bs != null && Number(solicitud.monto_bs) === 0;
  if (!gratis && !(datos.montoBs > 0)) throw new Error("Revisa el importe pagado.");
  if (solicitud.estado_pago !== "pendiente") throw new Error("Esta solicitud ya fue revisada.");

  const { error } = await servicio()
    .from("solicitudes_registro")
    .update({
      estado_pago: "aprobado",
      monto_bs: gratis ? 0 : datos.montoBs,
      aprobada_por: datos.aprobadaPor,
      aprobada_en: new Date().toISOString(),
    })
    .eq("id", datos.id)
    .eq("estado_pago", "pendiente");
  if (error) throw new Error("No se pudo aprobar la solicitud.");

  if (solicitud.tipo !== "nuevo-ingreso") return null;

  const [nombre = solicitud.nombre.trim(), ...resto] = solicitud.nombre.trim().split(" ");
  const apellido = resto.join(" ") || "—";
  const perfil = (solicitud.perfil ?? {}) as Record<string, unknown>;
  const { data: socio, error: errorSocio } = await servicio()
    .from("socios")
    .insert({
      solicitud_origen: solicitud.id,
      cedula: solicitud.cedula,
      nombre,
      apellido,
      seccional: datos.seccional,
      correo: solicitud.correo,
      telefono: solicitud.telefono,
      promocion: datos.promocion ?? (typeof perfil.graduacion === "number" ? perfil.graduacion : null),
      especialidad: datos.especialidad?.trim() || null,
      perfil,
    })
    .select("id, correo, nombre, apellido")
    .single();
  if (errorSocio) {
    // La aprobación del pago ya quedó registrada; avisamos qué falta.
    if (errorSocio.code === "23505") throw new Error("Pago aprobado, pero ya existe un socio con esa cédula. Revísalo en Socios.");
    throw new Error("Pago aprobado, pero no se pudo registrar al socio. Revísalo manualmente.");
  }
  const cuenta = await crearCuentaSocio(socio);
  return { claveTemporal: cuenta.claveTemporal, correo: cuenta.correo };
}

/** Recensos aprobados pendientes de revisión visual por la Dirección Nacional. */
export async function recensosRecientes(limite = 10): Promise<FilaSolicitud[]> {
  const { data, error } = await servicio()
    .from("solicitudes_registro")
    .select("id, referencia, tipo, nombre, cedula, correo, telefono, perfil, estado_pago, titulo_mime, monto_bs, creado_en")
    .eq("tipo", "recenso")
    .order("creado_en", { ascending: false })
    .limit(limite);
  if (error) return [];
  return (data ?? []) as FilaSolicitud[];
}

export function nombreCorto(solicitud: FilaSolicitud) {
  return inicialesDe(solicitud.nombre, "");
}
