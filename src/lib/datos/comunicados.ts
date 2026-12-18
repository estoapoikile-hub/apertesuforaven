import "server-only";
import type { Seccional } from "@/lib/types";
import { servicio } from "@/lib/supabase/servicio";
import type { FilaComunicado } from "./tipos";

export async function publicarComunicado(datos: {
  id?: string;
  titulo: string;
  cuerpo: string;
  alcance: "nacional" | "seccional";
  seccional?: Seccional | null;
  creadoPor: string;
}) {
  const campos = {
    titulo: datos.titulo.trim(),
    cuerpo: datos.cuerpo.trim(),
    alcance: datos.alcance,
    seccional: datos.alcance === "seccional" ? datos.seccional ?? null : null,
  };
  const tabla = servicio().from("comunicados");
  if (datos.id) {
    const {error} = await tabla.update(campos).eq("id", datos.id).select("id").single();
    if (error) throw new Error("No se pudo actualizar el comunicado.");
    return;
  }
  const {error} = await tabla.insert({...campos, creado_por:datos.creadoPor});
  if (error) throw new Error("No se pudo publicar el comunicado.");
}

/** Nacional ve todo; una seccional ve los nacionales y los suyos. */
export async function listarComunicados(opciones: { seccional?: Seccional } = {}): Promise<FilaComunicado[]> {
  let consulta = servicio()
    .from("comunicados")
    .select("*")
    .order("creado_en", { ascending: false })
    .limit(20);
  if (opciones.seccional) {
    consulta = consulta.or(`alcance.eq.nacional,and(alcance.eq.seccional,seccional.eq.${opciones.seccional})`);
  }
  const { data, error } = await consulta;
  if (error) throw new Error("No se pudieron consultar los comunicados.");
  return (data ?? []) as FilaComunicado[];
}
