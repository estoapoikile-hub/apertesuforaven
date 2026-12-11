import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { matrizCuotas, CUOTA_MENSUAL_BS } from "@/lib/datos/cuotas";
import { cuotasPorMes, ingresosPorSeccional } from "@/lib/datos/contabilidad";
import { listarComunicados } from "@/lib/datos/comunicados";
import { anioActual, MESES } from "@/lib/datos/tipos";
import { actasSeccional, convocatoriasSeccional } from "@/lib/contenido";
import { Bloque, Kpis, PanelShell, PanelSkeleton, PermisosRol } from "../_components/shell";
import { RegistrarPago } from "../_components/formularios";

export const metadata: Metadata = { title: "Panel de seccional | APERTESUFORAVEN" };

const bolivares = new Intl.NumberFormat("es-VE", { maximumFractionDigits: 0 });

export default function SeccionalPage() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <SeccionalPanel />
    </Suspense>
  );
}

async function SeccionalPanel() {
  const user = await requireRole("seccional");
  const seccional = user.seccional!;
  const anio = anioActual();
  const [matriz, ingresos, meses, comunicados] = await Promise.all([
    matrizCuotas({ anio, seccional }).catch(() => []),
    ingresosPorSeccional({ anio }).catch(() => []),
    cuotasPorMes({ anio, seccional }).catch(() => new Array(12).fill(0) as number[]),
    listarComunicados({ seccional }).catch(() => []),
  ]);
  const mia = ingresos.find((i) => i.seccional === seccional);
  const solventes = matriz.filter((m) => m.solvente).length;

  return (
    <PanelShell
      user={user}
      titulo={`Seccional ${seccional}`}
      subtitulo={`Gestión real de los socios, cuotas e ingresos de la seccional ${seccional}. Solo ves los datos de tu región.`}
    >
      <Kpis
        items={[
          { k: matriz.length.toString(), v: "Socios de la seccional" },
          { k: solventes.toString(), v: `Solventes ${anio}`, nota: "12 cuotas del año pagadas" },
          { k: `Bs. ${bolivares.format(mia?.totalBs ?? 0)}`, v: `Ingresos ${anio}`, nota: `${mia?.pagosCuotas ?? 0} cuotas · ${mia?.ingresosAprobados ?? 0} nuevos ingresos` },
          { k: convocatoriasSeccional[0]?.fecha ?? "—", v: "Próxima convocatoria" },
        ]}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="min-w-0 space-y-8 lg:col-span-2">
          <Bloque
            titulo="Socios y cuotas"
            accion={<span className="text-xs text-muted">Registrar el pago marca el mes correspondiente</span>}
          >
            {matriz.length === 0 ? (
              <p className="px-6 py-6 text-sm text-muted">
                Aún no hay socios registrados en {seccional}. La Dirección Nacional los da de alta y
                aparecerán aquí para registrar sus cuotas mensuales.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-rule text-left text-xs text-muted">
                      <th className="px-6 py-3 font-semibold">Socio</th>
                      <th className="px-3 py-3 font-semibold">Cédula</th>
                      <th className="px-3 py-3 font-semibold">Cuotas {anio}</th>
                      <th className="px-6 py-3 text-right font-semibold">Registrar pago</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {matriz.map(({ socio, mesesPagados, solvente }) => (
                      <tr key={socio.id} className="transition hover:bg-forest-100/25">
                        <td className="px-6 py-3.5">
                          <Link href={`/panel/expedientes/${socio.id}`} className="font-semibold text-forest-800 underline underline-offset-2">
                            {socio.nombre} {socio.apellido}
                          </Link>
                          <p className="text-xs text-muted">{socio.numero_socio}</p>
                        </td>
                        <td className="px-3 py-3.5 text-forest-900/75">{socio.cedula}</td>
                        <td className="px-3 py-3.5">
                          <span className="font-mono text-xs tabular-nums text-forest-900/80">
                            {MESES.map((m, i) => (
                              <span key={m} className={mesesPagados.includes(i + 1) ? "text-forest-700" : "text-rule"}>{m[0]}</span>
                            ))}
                          </span>
                          {solvente && <span className="ml-2 rounded-full bg-forest-100 px-2 py-0.5 text-xs font-semibold text-forest-800">Solvente</span>}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <RegistrarPago socioId={socio.id} mesesPagados={mesesPagados} cuotaMensualBs={CUOTA_MENSUAL_BS} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Bloque>

          <Bloque titulo={`Ingresos de la seccional · ${anio}`}>
            <div className="px-6 py-5">
              <div className="grid gap-1 text-sm">
                {MESES.map((mes, i) => (
                  <div key={mes} className="flex items-center gap-3">
                    <span className="w-10 text-xs text-muted">{mes}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-forest-100">
                      <div
                        className="h-full rounded-full bg-forest-500"
                        style={{ width: `${Math.min(100, (meses[i] / Math.max(...meses, CUOTA_MENSUAL_BS)) * 100)}%` }}
                      />
                    </div>
                    <span className="w-24 text-right tabular-nums text-forest-900/80">
                      {meses[i] > 0 ? `Bs. ${bolivares.format(meses[i])}` : "—"}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted">
                Cuotas: Bs. {bolivares.format(mia?.cuotasBs ?? 0)} · Tasas de nuevo ingreso: Bs. {bolivares.format(mia?.tasasBs ?? 0)}
              </p>
            </div>
          </Bloque>

          <Bloque titulo="Convocatorias">
            <ul className="divide-y divide-rule">
              {convocatoriasSeccional.map((c) => (
                <li key={c.titulo} className="flex items-center gap-5 px-6 py-4">
                  <span className="w-16 shrink-0 whitespace-nowrap font-display text-lg leading-tight text-forest-800">{c.fecha}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-forest-900">{c.titulo}</p>
                    <p className="text-xs text-muted">{c.lugar}</p>
                  </div>
                  <span className="hidden rounded-full bg-sand px-2.5 py-0.5 text-xs text-forest-900/80 sm:inline">
                    {c.tipo}
                  </span>
                </li>
              ))}
            </ul>
          </Bloque>
        </div>

        <div className="space-y-8">
          <PermisosRol user={user} />

          <Bloque titulo="Comunicados">
            {comunicados.length === 0 ? (
              <p className="px-6 py-6 text-sm text-muted">Sin comunicados por ahora.</p>
            ) : (
              <ul className="divide-y divide-rule">
                {comunicados.map((c) => (
                  <li key={c.id} className="px-6 py-4">
                    <p className="text-xs text-muted">
                      {new Intl.DateTimeFormat("es-VE", { dateStyle: "medium", timeZone: "America/Caracas" }).format(new Date(c.creado_en))}
                      {c.alcance === "nacional" ? " · Nacional" : ` · Seccional ${c.seccional}`}
                    </p>
                    <p className="mt-1 font-semibold leading-snug text-forest-900">{c.titulo}</p>
                    <p className="mt-1 line-clamp-3 text-sm text-forest-900/70">{c.cuerpo}</p>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>

          <Bloque titulo="Actas">
            <ul className="divide-y divide-rule">
              {actasSeccional.map((a) => (
                <li key={a.titulo} className="flex items-center justify-between gap-3 px-6 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-forest-900">{a.titulo}</p>
                    <p className="text-xs text-muted">{a.fecha}</p>
                  </div>
                  <span className="text-xs font-semibold text-forest-700">PDF</span>
                </li>
              ))}
            </ul>
          </Bloque>
        </div>
      </div>
    </PanelShell>
  );
}
