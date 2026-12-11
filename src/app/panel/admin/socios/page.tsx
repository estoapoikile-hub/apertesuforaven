import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { listarSocios } from "@/lib/datos/socios";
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
  const matriz = await matrizCuotas({ anio }).catch(() => []);

  return (
    <PanelShell
      user={user}
      titulo="Socios del gremio"
      subtitulo={`Registro nacional al ${anio}: da de alta socios y consulta su estado de cuotas.`}
    >
      <Bloque titulo="Dar de alta un socio">
        <AltaSocioForm />
      </Bloque>

      <div className="mt-8">
        <Bloque titulo={`Socios registrados (${matriz.length})`} accion={<span className="text-xs text-muted">Solvente = 12 cuotas del {anio}</span>}>
          {matriz.length === 0 ? (
            <p className="px-6 py-6 text-sm text-muted">
              Aún no hay socios registrados. Empieza con el formulario de arriba: cada socio
              recibe su número (S0001, S0002…) y una cuenta de acceso con contraseña provisional.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-rule text-left text-xs text-muted">
                    <th className="px-6 py-3 font-semibold">N.º</th>
                    <th className="px-3 py-3 font-semibold">Socio</th>
                    <th className="px-3 py-3 font-semibold">Cédula</th>
                    <th className="px-3 py-3 font-semibold">Seccional</th>
                    <th className="px-3 py-3 text-right font-semibold">Cuotas {anio}</th>
                    <th className="px-6 py-3 text-right font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {matriz.map(({ socio, mesesPagados, solvente }) => (
                    <tr key={socio.id} className="transition hover:bg-forest-100/25">
                      <td className="px-6 py-3 font-mono text-xs text-forest-900/80">{socio.numero_socio}</td>
                      <td className="px-3 py-3">
                        <Link href={`/panel/expedientes/${socio.id}`} className="font-semibold text-forest-800 underline underline-offset-2">
                          {socio.nombre} {socio.apellido}
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-forest-900/75">{socio.cedula}</td>
                      <td className="px-3 py-3 text-forest-900/75">{socio.seccional}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-forest-900/80">{mesesPagados.length}/12</td>
                      <td className="px-6 py-3 text-right">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          solvente ? "bg-forest-100 text-forest-800" : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${solvente ? "bg-forest-500" : "bg-amber-500"}`} />
                          {solvente ? "Solvente" : "Pendiente"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Bloque>
      </div>
    </PanelShell>
  );
}
