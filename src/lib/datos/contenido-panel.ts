import "server-only";
import { contenidoInicial } from "./contenido-inicial";
import { servicio } from "@/lib/supabase/servicio";
import type { Publicacion, Categoria } from "@/lib/contenido";

export async function leerContenido(categorias: Categoria[], admin = false) {
  let consulta = servicio()
    .from("contenido_panel")
    .select("*")
    .in("categoria", categorias)
    .order("creado_en", { ascending: false });
  if (!admin) consulta = consulta.eq("visible", true);
  const { data, error } = await consulta;
  if (!admin && error?.code === "PGRST205") return contenidoInicial.filter(item => categorias.includes(item.categoria));
  return error ? null : (data as Publicacion[]);
}
