import "server-only";
import { hashear, generarTemporal } from "@/lib/auth/contrasenas";
import type { Seccional } from "@/lib/types";
import { servicio } from "@/lib/supabase/servicio";
import { inicialesDe } from "./tipos";

export type CuentaCreada = { correo: string; claveTemporal: string };

async function cuentaDeSocio(socioId: string): Promise<{ id: string; correo: string } | null> {
  const { data } = await servicio()
    .from("usuarios")
    .select("id, correo")
    .eq("socio_id", socioId)
    .maybeSingle();
  return data ?? null;
}

/** Crea la cuenta de acceso de un socio con contraseña provisional. */
export async function crearCuentaSocio(socio: {
  id: string;
  correo: string;
  nombre: string;
  apellido: string;
}): Promise<CuentaCreada> {
  const existente = await cuentaDeSocio(socio.id);
  if (existente) return { correo: existente.correo, claveTemporal: "" };
  const clave = generarTemporal();
  const correo = socio.correo.trim().toLowerCase();
  const { error } = await servicio().from("usuarios").insert({
    correo,
    password_hash: hashear(clave),
    rol: "socio",
    socio_id: socio.id,
    nombre: `${socio.nombre} ${socio.apellido}`.trim(),
    iniciales: inicialesDe(socio.nombre, socio.apellido),
  });
  if (error) throw new Error("No se pudo crear la cuenta de acceso (¿correo repetido?).");
  return { correo, claveTemporal: clave };
}

/**
 * Nombra presidente de una seccional a un socio registrado. El presidente
 * anterior vuelve a rol socio conservando su cuenta. Devuelve la contraseña
 * temporal solo si hubo que crear la cuenta del nuevo presidente.
 */
export async function asignarPresidente(seccional: Seccional, socioId: string): Promise<CuentaCreada> {
  const { data: socio } = await servicio()
    .from("socios")
    .select("id, correo, nombre, apellido, activo, seccional")
    .eq("id", socioId)
    .maybeSingle();
  if (!socio) throw new Error("El socio seleccionado no existe.");
  if (socio.seccional !== seccional) throw new Error("El socio no pertenece a esta seccional.");
  if (!socio.activo) throw new Error("El socio seleccionado está inactivo.");

  // Bajar al presidente actual de la seccional, si hay otro.
  await servicio()
    .from("usuarios")
    .update({ rol: "socio", seccional: null, cargo: null })
    .eq("rol", "seccional")
    .eq("seccional", seccional)
    .neq("socio_id", socioId);

  const cargo = `Presidente · Seccional ${seccional}`;
  const existente = await cuentaDeSocio(socio.id);
  if (existente) {
    const { error } = await servicio()
      .from("usuarios")
      .update({ rol: "seccional", seccional, cargo })
      .eq("id", existente.id);
    if (error) throw new Error("No se pudo asignar la presidencia.");
    return { correo: existente.correo, claveTemporal: "" };
  }

  const clave = generarTemporal();
  const correo = socio.correo.trim().toLowerCase();
  const { error } = await servicio().from("usuarios").insert({
    correo,
    password_hash: hashear(clave),
    rol: "seccional",
    seccional,
    socio_id: socio.id,
    nombre: `${socio.nombre} ${socio.apellido}`.trim(),
    cargo,
    iniciales: inicialesDe(socio.nombre, socio.apellido),
  });
  if (error) throw new Error("No se pudo crear la cuenta del presidente (¿correo repetido?).");
  return { correo, claveTemporal: clave };
}

export async function presidenteDeSeccional(seccional: Seccional) {
  const { data } = await servicio()
    .from("usuarios")
    .select("id, nombre, cargo, correo, socio_id")
    .eq("rol", "seccional")
    .eq("seccional", seccional)
    .eq("activo", true)
    .maybeSingle();
  return data ?? null;
}
