"use server";

import { requireRole } from "@/lib/auth/session";
import { servicio } from "@/lib/supabase/servicio";
import { revalidatePath } from "next/cache";
import { secciones } from "@/lib/contenido";

export async function guardarContenido(_: string, form: FormData) {
  await requireRole("super_admin");
  const leer = (k: string) => String(form.get(k) ?? "").trim();
  const categoria = leer("categoria");
  const id = leer("id");
  if (!Object.hasOwn(secciones, categoria)) return "Selecciona una categoría válida.";
  const campos = {
    titulo: leer("titulo"),
    fecha: leer("fecha") || null,
    lugar: leer("lugar") || null,
    tipo: leer("tipo") || null,
    detalle: leer("detalle") || null,
    enlace: leer("enlace") || null,
    visible: form.has("visible"),
  };
  if (
    !campos.titulo ||
    campos.titulo.length > 160 ||
    (categoria !== "oferta" && !campos.fecha) ||
    (categoria !== "acta" && !campos.lugar) ||
    (categoria === "oferta" && !campos.detalle) ||
    [campos.fecha, campos.lugar, campos.tipo].some((v) => v && v.length > 160) ||
    (campos.detalle?.length ?? 0) > 2000
  )
    return "Revisa los campos obligatorios.";
  if (
    campos.enlace &&
    (campos.enlace.length > 2048 || !URL.canParse(campos.enlace) || new URL(campos.enlace).protocol !== "https:")
  )
    return "El enlace debe comenzar con https://";
  const tabla = servicio().from("contenido_panel");
  const consulta = id
    ? tabla.update(campos).eq("id", id).eq("categoria", categoria)
    : tabla.insert({ ...campos, categoria });
  const { error } = await consulta.select("id").single();
  if (error) return "No se pudo guardar la publicación. Inténtalo de nuevo.";
  revalidatePath("/panel/admin/contenido");
  revalidatePath("/panel/socio");
  revalidatePath("/panel/seccional");
  return campos.visible ? "Publicación guardada y visible." : "Guardado como borrador.";
}
