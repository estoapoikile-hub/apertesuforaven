import type { Metadata } from "next";
import { Lista } from "../../_components/lista";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";

import { matrizCuotas } from "@/lib/datos/cuotas";
import { anioActual } from "@/lib/datos/tipos";
import { Bloque, PanelShell, PanelSkeleton } from "../../_components/shell";
import { AltaSocioForm } from "../../_components/formularios";

export const metadata: Metadata = { title: "Socios | Dirección Nacional" };

export default function SociosAdminPage() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <SociosAdmin />
    </Suspense>
  );
}

async function SociosAdmin() {
  const user = await requireRole("super_admin");
  const anio = anioActual();
  const matriz = await matrizCuotas({ anio }).catch(() => null);

  return (
    <PanelShell
      user={user}
      titulo="Socios del gremio"
      subtitulo={`Busca una ficha, actualiza los datos del socio o consulta sus cuotas de ${anio}.`}
    >
      <details className="rounded-xl border border-rule bg-paper">
        <summary className="cursor-pointer p-5 font-semibold text-forest-800">Registrar un nuevo socio</summary>
        <AltaSocioForm />
      </details>
      <div className="mt-6">
        <Bloque titulo="Socios activos" accion={<span className="text-xs text-muted">Solvencia anual · 12 cuotas</span>}>
          {!matriz ? <p role="alert" className="p-5">No se pudieron cargar los socios. Recarga la página.</p> :
            matriz.length === 0 ? <p className="p-5">Aún no hay socios activos.</p> :
            <Lista filas={matriz.map(({socio: {id,nombre,apellido,cedula,numero_socio,seccional}, mesesPagados}) =>
              ({id,nombre,apellido,cedula,numero_socio,seccional,meses:mesesPagados.length}))}/>}
        </Bloque>
      </div>
    </PanelShell>
  );
}
