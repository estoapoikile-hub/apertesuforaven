import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PerfilProfesional } from "@/components/perfil-profesional";
import { getCurrentUser } from "@/lib/auth/session";
import { rolInfo } from "@/lib/auth/demo-users";
import { expedienteAutorizado } from "@/lib/mock-expedientes";
import { PanelShell, PanelSkeleton } from "../../_components/shell";

export const metadata = { title: "Expediente de ejemplo | APERTESUFORAVEN", robots: { index: false } };

type Propiedades = { params: Promise<{ id: string }> };

export default function ExpedientePage({ params }: Propiedades) {
  return <Suspense fallback={<PanelSkeleton />}><Ficha params={params} /></Suspense>;
}

async function Ficha({ params }: Propiedades) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const s = expedienteAutorizado(user, id);
  if (!s) notFound();
  const esRecenso = s.tramite.tipo === "recenso";
  return <PanelShell user={user} titulo={`${s.nombre} ${s.apellido}`} subtitulo="Expediente profesional de ejemplo">
    <Link href={rolInfo[user.rol].home} className="font-semibold text-forest-800 hover:underline">‹ Volver a mi panel</Link>
    <article className="mt-5 rounded-xl border border-rule bg-paper p-5 sm:p-8">
      <h2 className="text-2xl text-forest-950">Identificación y trámite</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Trámite", esRecenso ? "Re censo" : "Nuevo ingreso"],
          s.tramite.tipo === "recenso" ? ["Número de socio", s.tramite.numeroSocio] : ["Cómo conoció la asociación", s.tramite.origen],
          ["Cédula", s.cedula], ["Edad", `${s.edad} años`], ["Ubicación actual", s.ubicacion],
          ["Correo electrónico", s.correo], ["Teléfono de contacto", s.telefono],
          ["Seccional", s.seccional], ["Año de graduación", s.promocion], ["Especialidad", s.especialidad],
          ["Ocupación", s.ocupacion === "ocupado" ? "Con ocupación" : "Sin ocupación"],
          ["Estatus laboral", s.estatusLaboral], ["Disponibilidad inmediata", s.disponibilidad ? "Sí" : "No"],
          ["Ofrece consultorías o asesorías", s.consultorias ? "Sí" : "No"],
        ].map(([k,v]) => <div key={k} className="min-w-0"><dt className="text-sm text-muted">{k}</dt>
          <dd className="mt-1 break-words font-semibold text-forest-950">{v}</dd></div>)}
      </dl>
      <PerfilProfesional socio={s} />
      <div data-revelar className="mt-7 border-t border-rule pt-5">
        <h2 className="text-xl text-forest-950">Copia del título</h2>
        <a href={`/panel/expedientes/${s.id}/titulo`} className="mt-2 inline-block font-semibold text-forest-800 underline">Descargar PDF de muestra</a>
        <p className="mt-1 text-sm text-muted">Documento ficticio para probar la consulta de adjuntos.</p>
      </div>
    </article>
  </PanelShell>;
}
