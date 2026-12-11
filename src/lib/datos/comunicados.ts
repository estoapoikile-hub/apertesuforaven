import "server-only";
import type { Seccional } from "@/lib/types";
import { servicio } from "@/lib/supabase/servicio";
import type { FilaComunicado } from "./tipos";

export async function publicarComunicado(datos: {
  titulo: string;
  cuerpo: string;
  alcance: "nacional" | "seccional";
  seccional?: Seccional | null;
  creadoPor: string;
}) {
  const { error } = await servicio().from("comunicados").insert({
    titulo: datos.titulo.trim(),
    cuerpo: datos.cuerpo.trim(),
    alcance: datos.alcance,
    seccional: datos.alcance === "seccional" ? datos.seccional ?? null : null,
    creado_por: datos.creadoPor,
  });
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
