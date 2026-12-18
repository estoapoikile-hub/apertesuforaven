import { Editor } from "../../_components/editor";
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PerfilProfesional } from "@/components/perfil-profesional";
import { getCurrentUser } from "@/lib/auth/session";
import { rolInfo } from "@/lib/auth/roles";
import { expedienteAutorizado, obtenerSocio } from "@/lib/datos/socios";
import { cuotasDelAnio } from "@/lib/datos/cuotas";
import { anioActual, numero } from "@/lib/datos/tipos";
import { PanelShell, PanelSkeleton } from "../../_components/shell";

export const metadata = { title: "Expediente de socio | APERTESUFORAVEN", robots: { index: false } };

type Propiedades = { params: Promise<{ id: string }> };

export default function ExpedientePage({ params }: Propiedades) {
  return <Suspense fallback={<PanelSkeleton />}><Ficha params={params} /></Suspense>;
}

async function Ficha({ params }: Propiedades) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const socio = await obtenerSocio(id);
  if (!socio || !expedienteAutorizado(user, socio)) notFound();
  const anio = anioActual();
  const cuotas = await cuotasDelAnio(socio.id, anio).catch(() => []);
  const totalCuotasBs = cuotas.reduce((suma, c) => suma + numero(c.monto_bs), 0);
  const perfil = socio.perfil ?? {};

  return <PanelShell
    user={user}
    titulo={`${socio.nombre} ${socio.apellido}`}
    subtitulo={`Expediente profesional · ${socio.numero_socio} · Seccional ${socio.seccional}`}
  >
    <Link href={user.rol === "super_admin" ? "/panel/admin/socios" : rolInfo[user.rol].home} className="font-semibold text-forest-800 hover:underline">‹ Volver</Link>
    {socio.activo && (user.rol === "super_admin" || user.socioId === socio.id) &&
      <Editor key={socio.id} socio={socio} admin={user.rol === "super_admin"} />}
    <article className="mt-5 rounded-xl border border-rule bg-paper p-5 sm:p-8">
      <h2 className="text-2xl text-forest-950">Identificación y datos de contacto</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Número de socio", socio.numero_socio],
          ["Cédula", socio.cedula],
          ["Correo electrónico", socio.correo],
          ["Teléfono de contacto", socio.telefono],
          ["Seccional", socio.seccional],
          ["Estado", socio.activo ? "Activo" : "Inactivo"],
          ["Edad", perfil.edad ? `${perfil.edad} años` : null],
          ["Ubicación actual", perfil.ubicacion ?? null],
          ["Nombre de la promoción", perfil.nombrePromocion || null],
          ["Año de graduación", socio.promocion?.toString() ?? perfil.graduacion?.toString() ?? null],
          ["Especialidad", socio.especialidad ?? null],
          ["Ocupación", perfil.ocupacion === "ocupado" ? "Con ocupación" : perfil.ocupacion === "desocupado" ? "Sin ocupación" : null],
          ["Estatus laboral", perfil.estatusLaboral ?? null],
          ["Disponibilidad inmediata", perfil.disponibilidad ? (perfil.disponibilidad === "si" ? "Sí" : "No") : null],
          ["Ofrece consultorías o asesorías", perfil.consultorias ? (perfil.consultorias === "si" ? "Sí" : "No") : null],
        ].filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => <div key={k as string} className="min-w-0"><dt className="text-sm text-muted">{k}</dt>
          <dd className="mt-1 break-words font-semibold text-forest-950">{v}</dd></div>)}
      </dl>

      <PerfilProfesional perfil={perfil} />

      <div data-revelar className="mt-7 grid gap-6 border-t border-rule pt-5 sm:grid-cols-2">
        <div>
          <h2 className="text-xl text-forest-950">Cuotas {anio}</h2>
          <p className="mt-2 text-sm text-muted">
            {cuotas.length} de 12 pagadas
            {totalCuotasBs > 0 && <> · Bs. {new Intl.NumberFormat("es-VE", { maximumFractionDigits: 2 }).format(totalCuotasBs)}</>}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-forest-900/80">
            {[...Array(12)].map((_, i) => (
              <span key={i} className={cuotas.some((c) => c.mes === i + 1) ? "text-forest-700" : "text-rule"}>
                {"EneFebMarAbrMayJunJulAgoSepOctNovDic".slice(i * 3, i * 3 + 3)[0]}{" "}
              </span>
            ))}
          </p>
        </div>
        <div>
          <h2 className="text-xl text-forest-950">Copia del título</h2>
          {socio.solicitud_origen ? (
            <>
              <a href={`/panel/expedientes/${socio.id}/titulo`} className="mt-2 inline-block font-semibold text-forest-800 underline">
                Descargar el título adjuntado en el registro
              </a>
              <p className="mt-1 text-sm text-muted">Documento entregado al solicitar el ingreso o el censo.</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">
              Sin título adjunto: este socio fue registrado manualmente sin el documento.
            </p>
          )}
        </div>
      </div>
    </article>
  </PanelShell>;
}
