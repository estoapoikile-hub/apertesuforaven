import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { listarSocios } from "@/lib/datos/socios";
import { matrizCuotas } from "@/lib/datos/cuotas";
import { presidenteDeSeccional } from "@/lib/datos/usuarios";
import { SECCIONALES, anioActual } from "@/lib/datos/tipos";
import { Bloque, PanelShell, PanelSkeleton } from "../../_components/shell";
import { AsignarPresidente } from "../../_components/formularios";

export const metadata: Metadata = { title: "Seccionales | Dirección Nacional" };

export default function SeccionalesAdminPage() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <SeccionalesAdmin />
    </Suspense>
  );
}

async function SeccionalesAdmin() {
  const user = await requireRole("super_admin");
  const anio = anioActual();
  const [socios, matriz, presidentes] = await Promise.all([
    listarSocios().catch(() => []),
    matrizCuotas({ anio }).catch(() => []),
    Promise.all(SECCIONALES.map((s) => presidenteDeSeccional(s).catch(() => null))),
  ]);

  return (
    <PanelShell
      user={user}
      titulo="Presidencias seccionales"
      subtitulo="Nombra presidente de cada seccional entre los socios ya registrados. El presidente anterior vuelve a rol de socio."
    >
      <div className="space-y-6">
        {SECCIONALES.map((seccional, indice) => {
          const propios = socios.filter((s) => s.seccional === seccional);
          const solvencia = matriz.filter((m) => m.socio.seccional === seccional);
          const solventes = solvencia.filter((m) => m.solvente).length;
          const presidente = presidentes[indice];
          return (
            <Bloque
              key={seccional}
              titulo={`Seccional ${seccional}`}
              accion={<span className="text-xs text-muted">{propios.length} socios · {solvencia.length ? Math.round((solventes / solvencia.length) * 100) : 0}% solventes</span>}
            >
              <AsignarPresidente
                seccional={seccional}
                presidenteActual={presidente?.nombre ?? null}
                socios={propios.map((s) => ({ id: s.id, nombre: s.nombre, apellido: s.apellido, numeroSocio: s.numero_socio }))}
              />
              <div className="border-t border-rule px-6 py-3 text-xs text-muted">
                {presidente
                  ? `Preside: ${presidente.nombre} (${presidente.correo})`
                  : "Sin presidente asignado."}
                {propioResumen(propios.length, solvencia.length)}
              </div>
            </Bloque>
          );
        })}
      </div>
    </PanelShell>
  );
}

function propioResumen(socios: number, conCuotas: number) {
  if (socios === 0) return " · Sin socios registrados aún.";
  return ` · Cuotas ${anioActual()}: ${conCuotas} socios con al menos un pago.`;
}
