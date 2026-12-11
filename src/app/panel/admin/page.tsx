import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { conteoSocios } from "@/lib/datos/socios";
import { solicitudesPendientes } from "@/lib/datos/solicitudes";
import { listarComunicados } from "@/lib/datos/comunicados";
import { ingresosPorSeccional, totalNacional } from "@/lib/datos/contabilidad";
import { anioActual } from "@/lib/datos/tipos";
import { Bloque, Kpis, PanelShell, PanelSkeleton } from "../_components/shell";
import { AprobarSolicitud, ComunicadoForm } from "../_components/formularios";

export const metadata: Metadata = { title: "Dirección Nacional | APERTESUFORAVEN" };

export default function AdminPage() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <AdminPanel />
    </Suspense>
  );
}

async function AdminPanel() {
  const user = await requireRole("super_admin");
  const anio = anioActual();
  const [socios, pendientes, comunicados, ingresos] = await Promise.all([
    conteoSocios().catch(() => 0),
    solicitudesPendientes().catch(() => []),
    listarComunicados().catch(() => []),
    ingresosPorSeccional({ anio }).catch(() => []),
  ]);
  const nacional = totalNacional(ingresos);
  const bolivares = new Intl.NumberFormat("es-VE", { maximumFractionDigits: 0 });

  return (
    <PanelShell
      user={user}
      titulo="Panel de la Dirección Nacional"
      subtitulo="Operación real del gremio: socios, solicitudes con su pago, contabilidad y comunicados."
    >
      <Kpis
        items={[
          { k: socios.toString(), v: "Socios activos en el país" },
          { k: pendientes.length.toString(), v: "Solicitudes por revisar", nota: "Nuevos ingresos con pago pendiente de aprobar" },
          { k: `Bs. ${bolivares.format(nacional.totalBs)}`, v: `Ingresos ${anio}`, nota: `${nacional.pagosCuotas} cuotas y ${nacional.ingresosAprobados} ingresos aprobados` },
          { k: "10", v: "Seccionales" },
        ]}
      />

      <nav className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
        <Link href="/panel/admin/socios" className="text-forest-800 underline underline-offset-2">Socios y altas</Link>
        <Link href="/panel/admin/seccionales" className="text-forest-800 underline underline-offset-2">Presidencias seccionales</Link>
        <Link href="/panel/admin/contabilidad" className="text-forest-800 underline underline-offset-2">Contabilidad</Link>
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="min-w-0 space-y-8 lg:col-span-2">
          <Bloque
            titulo="Solicitudes de ingreso con pago pendiente"
            accion={<span className="text-xs text-muted">{pendientes.length} por revisar</span>}
          >
            {pendientes.length === 0 ? (
              <p className="px-6 py-6 text-sm text-muted">
                No hay solicitudes pendientes. Las que lleguen desde el formulario público
                («Censo gremial», sin marcar Re censo) aparecerán aquí con su referencia y pago por aprobar.
              </p>
            ) : (
              <ul className="divide-y divide-rule">
                {pendientes.map((s) => <AprobarSolicitud key={s.id} solicitud={s} />)}
              </ul>
            )}
          </Bloque>

          <Bloque titulo="Publicar comunicado">
            <ComunicadoForm />
          </Bloque>
        </div>

        <div className="space-y-8">
          <Bloque titulo="Comunicados publicados">
            {comunicados.length === 0 ? (
              <p className="px-6 py-6 text-sm text-muted">Aún no hay comunicados publicados.</p>
            ) : (
              <ul className="divide-y divide-rule">
                {comunicados.map((c) => (
                  <li key={c.id} className="px-6 py-4">
                    <p className="text-xs text-muted">
                      {new Intl.DateTimeFormat("es-VE", { dateStyle: "medium", timeZone: "America/Caracas" }).format(new Date(c.creado_en))}
                      {" · "}
                      {c.alcance === "nacional" ? "Todo el gremio" : `Seccional ${c.seccional}`}
                    </p>
                    <p className="mt-1 font-semibold leading-snug text-forest-900">{c.titulo}</p>
                    <p className="mt-1 line-clamp-3 text-sm text-forest-900/70">{c.cuerpo}</p>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>
        </div>
      </div>
    </PanelShell>
  );
}
