import "server-only";
import type { Seccional } from "@/lib/types";
import type { UsuarioSesion } from "@/lib/auth/roles";
import { servicio } from "@/lib/supabase/servicio";
import type { FilaSocio, PerfilSocio } from "./tipos";

export type AltaSocio = {
  nombre: string;
  apellido: string;
  cedula: string;
  seccional: Seccional;
  correo: string;
  telefono: string;
  promocion?: number | null;
  especialidad?: string | null;
  perfil?: PerfilSocio;
};

export async function altaSocio(datos: AltaSocio): Promise<FilaSocio> {
  const cedula = datos.cedula.trim().toUpperCase();
  const existente = await servicio()
    .from("socios")
    .select("id")
    .eq("cedula", cedula)
    .maybeSingle();
  if (existente.data) throw new Error("Ya existe un socio registrado con esa cédula.");

  const { data, error } = await servicio()
    .from("socios")
    .insert({
      cedula,
      nombre: datos.nombre.trim(),
      apellido: datos.apellido.trim(),
      seccional: datos.seccional,
      correo: datos.correo.trim().toLowerCase(),
      telefono: datos.telefono.trim(),
      promocion: datos.promocion ?? null,
      especialidad: datos.especialidad?.trim() || null,
      perfil: datos.perfil ?? {},
    })
    .select("*")
    .single();
  if (error) throw new Error("No se pudo registrar al socio.");
  return data as FilaSocio;
}

export async function listarSocios(opciones: { seccional?: Seccional; activos?: boolean } = {}) {
  let consulta = servicio()
    .from("socios")
    .select("*")
    .order("numero", { ascending: true });
  if (opciones.seccional) consulta = consulta.eq("seccional", opciones.seccional);
  if (opciones.activos !== false) consulta = consulta.eq("activo", true);
  const { data, error } = await consulta;
  if (error) throw new Error("No se pudieron consultar los socios.");
  return (data ?? []) as FilaSocio[];
}

export async function obtenerSocio(id: string): Promise<FilaSocio | null> {
  const { data, error } = await servicio().from("socios").select("*").eq("id", id).maybeSingle();
  if (error) return null;
  return (data as FilaSocio) ?? null;
}

/** Regla de expedientes: el admin ve todo; la seccional solo lo suyo; el socio solo lo propio. */
export function expedienteAutorizado(
  user: Pick<UsuarioSesion, "rol" | "seccional" | "socioId">,
  socio: FilaSocio,
) {
  if (user.rol === "super_admin") return true;
  if (user.rol === "seccional") return socio.seccional === user.seccional;
  if (user.rol === "socio") return user.socioId === socio.id;
  return false;
}

export async function conteoSocios() {
  const { count, error } = await servicio()
    .from("socios")
    .select("id", { count: "exact", head: true })
    .eq("activo", true);
  if (error) throw new Error("No se pudieron contar los socios.");
  return count ?? 0;
}
