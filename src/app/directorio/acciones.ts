"use server";

import { servicio } from "@/lib/supabase/servicio";

/** Verificación pública de cédula: devuelve el id del perfil si existe y está activo. */
export async function verificarCedula(valor: string) {
  if (typeof valor !== "string" || valor.length > 18) return null;
  const digitos = valor.replace(/\D/g, "");
  if (digitos.length < 7 || digitos.length > 10) return null;
  for (const tipo of ["V", "E"] as const) {
    const cedula = `${tipo}-${digitos}`;
    const { data, error } = await servicio()
      .from("socios")
      .select("id, activo")
      .eq("cedula", cedula)
      .maybeSingle();
    if (!error && data?.activo) return data.id as string;
  }
  return null;
}
