import { secciones, type Categoria, type Publicacion } from "@/lib/contenido";
import { Bloque } from "./shell";

export function Publicaciones({ lista, categoria }: { lista: Publicacion[] | null; categoria: Categoria }) {
  const items = lista?.filter((i) => i.categoria === categoria);
  return (
    <Bloque titulo={secciones[categoria]}>
      {!items?.length ? (
        <p className="p-5 text-sm text-muted">
          {items ? "Sin publicaciones por ahora." : "No se pudieron consultar las publicaciones."}
        </p>
      ) : (
        <ul className="divide-y divide-rule">
          {items.map((i) => (
            <li key={i.id} className="wrap-anywhere p-5">
              <p className="text-xs font-semibold text-forest-700">
                {[i.fecha, i.lugar, i.tipo].filter(Boolean).join(" · ")}
              </p>
              <h3 className="mt-1 font-semibold">{i.titulo}</h3>
              {i.detalle && <p className="mt-2 whitespace-pre-line text-sm text-muted">{i.detalle}</p>}
              {i.enlace?.startsWith("https://") && (
                <a
                  className="mt-2 inline-block text-sm font-semibold text-forest-800 underline"
                  href={i.enlace}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {categoria === "acta" ? "Consultar acta" : "Más información"} ↗
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </Bloque>
  );
}
