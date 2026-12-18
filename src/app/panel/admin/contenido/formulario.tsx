"use client";
import { useActionState } from "react";
import type { Publicacion, Categoria } from "@/lib/contenido";
import { guardarContenido } from "./acciones";

export function FormularioContenido({ categoria, item }: { categoria: Categoria; item?: Publicacion }) {
  const [estado, accion, pendiente] = useActionState(guardarContenido, "");
  const estilo = "mt-1 w-full rounded-lg border border-rule bg-background p-3 text-base font-normal";
  return (
    <details className="border-t border-rule px-5 py-4">
      <summary className="cursor-pointer wrap-anywhere text-sm font-semibold text-forest-800">
        {item ? `${item.visible ? "Visible" : "Borrador"} · ${item.titulo}` : "+ Crear publicación"}
      </summary>
      <form action={accion} className="mt-4 grid gap-3 text-sm font-semibold">
        <input type="hidden" name="categoria" value={categoria} />
        <input type="hidden" name="id" value={item?.id ?? ""} />
        <label>
          Título
          <input required name="titulo" className={estilo} maxLength={160} defaultValue={item?.titulo} />
        </label>
        {categoria !== "oferta" && (
          <label>
            Fecha
            <input
              required
              name="fecha"
              className={estilo}
              maxLength={160}
              placeholder="15 ene 2027"
              defaultValue={item?.fecha}
            />
          </label>
        )}
        {categoria !== "acta" && (
          <label>
            Lugar o modalidad
            <input required name="lugar" className={estilo} maxLength={160} defaultValue={item?.lugar} />
          </label>
        )}
        {(categoria === "oferta" || categoria === "convocatoria") && (
          <label>
            Tipo
            <input name="tipo" className={estilo} maxLength={160} defaultValue={item?.tipo} />
          </label>
        )}
        {categoria === "oferta" && (
          <label>
            Descripción
            <textarea
              name="detalle"
              required
              rows={4}
              maxLength={2000}
              className={estilo}
              defaultValue={item?.detalle}
            />
          </label>
        )}
        <label>
          Enlace opcional
          <input
            type="url"
            name="enlace"
            placeholder="https://"
            maxLength={2048}
            className={estilo}
            defaultValue={item?.enlace}
          />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="visible" defaultChecked={item?.visible ?? false} /> Mostrar en el panel
        </label>
        <button className="rounded-lg bg-forest-800 p-3 text-white" disabled={pendiente}>
          {pendiente ? "Guardando…" : "Guardar publicación"}
        </button>
        <span role="status">{estado}</span>
      </form>
    </details>
  );
}
