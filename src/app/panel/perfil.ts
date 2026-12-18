"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { hashear, verificar } from "@/lib/auth/contrasenas";
import { servicio } from "@/lib/supabase/servicio";
import { obtenerSocio } from "@/lib/datos/socios";
import { SECCIONALES } from "@/lib/datos/tipos";

export async function guardarPerfil(form: FormData) {
  const user = await requireRole(["super_admin", "socio", "seccional"]);
  const admin = user.rol === "super_admin";
  const campo = (key: string) => String(form.get(key) ?? "").trim();
  const id = admin ? campo("id") : user.socioId;
  if (!id || id !== campo("id")) return { error: "No tienes acceso a esta ficha." };
  const socio = await obtenerSocio(id);
  if (!socio || !socio.activo) return { error: "No se encuentra la ficha activa." };
  const correo = campo("correo").toLowerCase();
  const telefono = campo("telefono");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 254)
    return { error: "Revisa el correo de contacto." };
  if (!/^[+\d ()-]{7,40}$/.test(telefono) || telefono.replace(/\D/g, "").length < 7)
    return { error: "Indica un teléfono con al menos 7 dígitos." };
  const seccional = admin ? SECCIONALES.find((s) => s === campo("seccional")) : socio.seccional;
  const nombre = admin ? campo("nombre") : socio.nombre;
  const apellido = admin ? campo("apellido") : socio.apellido;
  const cedula = admin ? campo("cedula").toUpperCase() : socio.cedula;
  if (
    !seccional ||
    !nombre ||
    !apellido ||
    nombre.length > 160 ||
    apellido.length > 160 ||
    !/^[VE]-\d{1,9}$/.test(cedula)
  )
    return { error: "Revisa los nombres, apellidos, cédula y seccional." };
  if (seccional !== socio.seccional) {
    const { data, error } = await servicio().from("usuarios").select("rol").eq("socio_id", id).maybeSingle();
    if (error || data?.rol === "seccional")
      return { error: "Comprueba la presidencia de la seccional y asigna un reemplazo antes del traslado." };
  }
  const edad = campo("edad") ? Number(campo("edad")) : null;
  const graduacion = campo("graduacion") ? Number(campo("graduacion")) : null;
  if (edad !== null && (!Number.isInteger(edad) || edad < 1 || edad > 120)) return { error: "Revisa la edad." };
  if (graduacion !== null && (!Number.isInteger(graduacion) || graduacion < 1900 || graduacion > 2100))
    return { error: "Revisa el año de graduación." };
  const perfil = { ...socio.perfil, edad: edad ?? undefined, graduacion: graduacion ?? undefined };
  const limites = {
    ubicacion: 240,
    nombrePromocion: 160,
    estatusLaboral: 180,
    academico: 3000,
    profesional: 3000,
    cursos: 3000,
    habilidades: 3000,
    instituciones: 3000,
  };
  for (const key of Object.keys(limites) as (keyof typeof limites)[]) {
    if (campo(key).length > limites[key])
      return { error: "Hay un texto demasiado largo. Acórtalo y vuelve a guardar." };
    perfil[key] = campo(key) || undefined;
  }
  const ocupacion = campo("ocupacion");
  perfil.ocupacion = ocupacion === "ocupado" || ocupacion === "desocupado" ? ocupacion : undefined;
  for (const key of ["disponibilidad", "consultorias"] as const) {
    const valor = campo(key);
    perfil[key] = valor === "si" || valor === "no" ? valor : undefined;
  }
  if (campo("especialidad").length > 120) return { error: "La especialidad admite hasta 120 caracteres." };
  const { data, error } = await servicio()
    .from("socios")
    .update({
      nombre,
      apellido,
      cedula,
      seccional,
      correo,
      telefono,
      perfil,
      promocion: graduacion,
      especialidad: campo("especialidad") || null,
      actualizado_en: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("activo", true)
    .eq("actualizado_en", campo("version"))
    .select("actualizado_en")
    .maybeSingle();
  if (error)
    return {
      error:
        error.code === "23505"
          ? "Esta cédula ya está registrada."
          : "No pudimos guardar los cambios. Inténtalo de nuevo.",
    };
  if (!data) return { error: "La ficha cambió mientras editabas. Copia tus cambios y recarga la página." };
  for (const path of [
    "/panel/admin/socios",
    "/panel/socio",
    "/panel/seccional",
    "/directorio",
    `/directorio/${id}`,
    `/panel/expedientes/${id}`,
  ])
    revalidatePath(path);
  return { version: data.actualizado_en as string };
}

export async function cambiarClave(_: string, form: FormData) {
  const user = await requireRole(["socio", "seccional", "super_admin"]);
  const clave = String(form.get("nueva") ?? "");
  if (clave.length < 12 || clave.length > 128 || clave !== form.get("repetir"))
    return "Usa entre 12 y 128 caracteres y repite la misma contraseña.";
  const db = servicio();
  const { data } = await db.from("usuarios").select("password_hash").eq("id", user.id).single();
  if (!data || !verificar(String(form.get("actual") ?? ""), data.password_hash))
    return "Revisa tu contraseña actual.";
  if (clave === form.get("actual")) return "Elige una contraseña distinta a la actual.";
  const resultado = await db
    .from("usuarios")
    .update({ password_hash: hashear(clave) })
    .eq("id", user.id)
    .eq("password_hash", data.password_hash)
    .select("id")
    .single();
  return resultado.error ? "No pudimos guardar la contraseña." : "Contraseña actualizada.";
}
