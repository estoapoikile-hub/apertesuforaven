import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { leerContenido } from "@/lib/datos/contenido-panel";
import { secciones, type Categoria } from "@/lib/contenido";
import { Bloque, PanelShell, PanelSkeleton } from "../../_components/shell";
import { FormularioContenido } from "./formulario";

export default function ContenidoPage() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Contenido />
    </Suspense>
  );
}
async function Contenido() {
  const user = await requireRole("super_admin");
  const categorias = Object.keys(secciones) as Categoria[];
  const lista = await leerContenido(categorias, true);
  return (
    <PanelShell
      user={user}
      titulo="Contenido de los paneles"
      subtitulo="Los socios ven ofertas y eventos. Todas las presidencias ven convocatorias y actas. Desmarca la visibilidad para guardar un borrador."
    >
      {lista === null ? (
        <p role="alert">No se pudo abrir el contenido. Comprueba la configuración de la base de datos.</p>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          {categorias.map((c) => (
            <Bloque key={c} titulo={secciones[c]}>
              <FormularioContenido categoria={c} />
              {lista
                .filter((i) => i.categoria === c)
                .map((i) => (
                  <FormularioContenido key={i.id} categoria={c} item={i} />
                ))}
            </Bloque>
          ))}
        </div>
      )}
    </PanelShell>
  );
}
