import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { ingresosPorSeccional, totalNacional } from "@/lib/datos/contabilidad";
import { anioActual } from "@/lib/datos/tipos";
import { Bloque, Kpis, PanelShell, PanelSkeleton } from "../../_components/shell";

export const metadata: Metadata = { title: "Contabilidad | Dirección Nacional" };

const bolivares = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ContabilidadAdminPage() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <ContabilidadAdmin />
    </Suspense>
  );
}

async function ContabilidadAdmin() {
  const user = await requireRole("super_admin");
  const anio = anioActual();
  const ingresos = await ingresosPorSeccional({ anio }).catch(() => []);
  const nacional = totalNacional(ingresos);

  return (
    <PanelShell
      user={user}
      titulo="Contabilidad nacional"
      subtitulo={`Ingresos del gremio en ${anio}: cuotas de sostenimiento y pagos de inscripción. Los registros gratuitos quedan excluidos.`}
    >
      <Kpis
        items={[
          { k: `Bs. ${bolivares.format(nacional.totalBs)}`, v: "Ingresos totales del año" },
          { k: `Bs. ${bolivares.format(nacional.cuotasBs)}`, v: "Por cuotas mensuales", nota: `${nacional.pagosCuotas} pagos registrados` },
          { k: `Bs. ${bolivares.format(nacional.tasasBs)}`, v: "Por nuevos ingresos", nota: `${nacional.ingresosAprobados} pagos registrados` },
          { k: ingresos.filter((i) => i.totalBs > 0).length.toString(), v: "Seccionales con ingresos" },
        ]}
      />

      <div className="mt-8">
        <Bloque titulo={`Desglose por seccional · ${anio}`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-sm">
              <thead>
                <tr className="border-b border-rule text-left text-xs text-muted">
                  <th className="px-6 py-3 font-semibold">Seccional</th>
                  <th className="px-3 py-3 text-right font-semibold">Cuotas (Bs.)</th>
                  <th className="px-3 py-3 text-right font-semibold">Pagos</th>
                  <th className="px-3 py-3 text-right font-semibold">Tasas ingreso (Bs.)</th>
                  <th className="px-6 py-3 text-right font-semibold">Total (Bs.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {ingresos.map((i) => (
                  <tr key={i.seccional} className="transition hover:bg-forest-100/25">
                    <td className="px-6 py-3 font-semibold text-forest-900">{i.seccional}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-forest-900/80">{bolivares.format(i.cuotasBs)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-forest-900/80">{i.pagosCuotas}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-forest-900/80">{bolivares.format(i.tasasBs)}</td>
                    <td className="px-6 py-3 text-right font-semibold tabular-nums text-forest-950">{bolivares.format(i.totalBs)}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-rule bg-forest-100/40">
                  <td className="px-6 py-3 font-bold text-forest-950">Total nacional</td>
                  <td className="px-3 py-3 text-right font-bold tabular-nums">{bolivares.format(nacional.cuotasBs)}</td>
                  <td className="px-3 py-3 text-right font-bold tabular-nums">{nacional.pagosCuotas}</td>
                  <td className="px-3 py-3 text-right font-bold tabular-nums">{bolivares.format(nacional.tasasBs)}</td>
                  <td className="px-6 py-3 text-right font-bold tabular-nums">{bolivares.format(nacional.totalBs)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Bloque>
      </div>
    </PanelShell>
  );
}
