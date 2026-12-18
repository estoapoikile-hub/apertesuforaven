import { Clave } from "../_components/editor";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { obtenerSocio } from "@/lib/datos/socios";
import { estadoCuotas } from "@/lib/datos/cuotas";
import { anioActual, MESES } from "@/lib/datos/tipos";
import { Publicaciones } from "../_components/publicaciones";
import { leerContenido } from "@/lib/datos/contenido-panel";
import { Bloque, EstadoPill, PanelShell, PanelSkeleton } from "../_components/shell";

export const metadata: Metadata = { title: "Mi panel | APERTESUFORAVEN" };

export default function SocioPage() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <SocioPanel />
    </Suspense>
  );
}

async function SocioPanel() {
  const user = await requireRole("socio");
  const anio = anioActual();
  const [socio,lista] = await Promise.all([user.socioId ? obtenerSocio(user.socioId) : null, leerContenido(["oferta","evento"])]);
  const { mesesPagados, solvente } = socio
    ? await estadoCuotas(socio.id, anio).catch(() => ({ mesesPagados: [] as number[], solvente: false }))
    : { mesesPagados: [] as number[], solvente: false };
  const mesEnCurso = Number(new Intl.DateTimeFormat("es-VE", { month: "numeric", timeZone: "America/Caracas" }).format(new Date()));

  return (
    <PanelShell
      user={user}
      titulo={`Hola, ${(socio?.nombre || user.nombre).split(" ")[0]}`}
      subtitulo="Actualiza tu perfil, consulta tus cuotas y revisa las novedades del gremio."
    >
      <div className="grid gap-8 lg:grid-cols-5">
        {/* Carné digital */}
        <div className="lg:col-span-3">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-forest-900 via-forest-800 to-forest-950 p-7 text-white shadow-sm ring-1 ring-gold-500/30 sm:p-8">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-gold-500/15" />
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-gold-500/20" />
            <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-gold-700 via-gold-200 to-gold-700" />

            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-gold-200">
                  Carné de socio
                </p>
                <p className="mt-1 font-display text-lg">APERTESUFORAVEN</p>
              </div>
              <EstadoPill ok={solvente} si={`Solvente ${anio}`} no="Cuota pendiente" />
            </div>

            <div className="relative mt-8 flex items-end justify-between gap-6">
              <div className="min-w-0">
                <p className="font-display wrap-anywhere text-3xl leading-tight sm:text-[2.1rem]">{socio ? `${socio.nombre} ${socio.apellido}` : user.nombre}</p>
                <p className="mt-1 text-sm text-forest-100/75">{socio?.especialidad ?? "Socio de APERTESUFORAVEN"}</p>

                <dl className="mt-6 grid grid-cols-2 wrap-anywhere gap-x-4 gap-y-3 text-sm">
                  {[
                    ["Cédula", socio?.cedula ?? "—"],
                    ["N.º de socio", socio?.numero_socio ?? "—"],
                    ["Seccional", socio?.seccional ?? user.seccional ?? "—"],
                    ["Promoción", socio?.promocion?.toString() ?? "—"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-forest-100/55">{k}</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs">
            {socio && <Link href={`/panel/expedientes/${socio.id}`} className="font-semibold text-forest-800 underline">Mi ficha profesional</Link>}
            <span className="text-muted">Cualquiera puede verificarlo en el directorio público.</span>
          </div>
        </div>

        <div className="lg:col-span-2">
          <section className="rounded-xl border border-rule bg-paper p-5">
            <h2 className="text-xl font-semibold">Mi perfil</h2>
            <p className="mt-2 text-sm text-muted">Correo de acceso</p>
            <p className="wrap-anywhere font-semibold">{user.correo}</p>
            {socio ? <>
              <p className="mt-3 text-sm text-muted">Teléfono de contacto</p>
              <p className="font-semibold">{socio.telefono}</p>
              <Link className="mt-5 block rounded-lg bg-forest-800 p-3 text-center text-sm font-semibold text-white" href={`/panel/expedientes/${socio.id}#editar`}>Editar mi perfil</Link>
              <Link className="mt-2 block p-2 text-center text-sm font-semibold text-forest-800 underline" href={`/directorio/${socio.id}`}>Ver mi perfil público</Link>
            </> : <p className="mt-4 text-sm">Contacta con tu seccional para vincular tu ficha de socio.</p>}
          </section>
          <Clave />
        </div>
      </div>

      {/* Cuotas */}
      <div className="mt-8">
        <Bloque
          titulo={`Mis cuotas ${anio}`}
          accion={<span className="text-xs text-muted">{mesesPagados.length} de 12 meses registrados por tu seccional</span>}
        >
          <div className="grid grid-cols-4 gap-px bg-rule sm:grid-cols-6 lg:grid-cols-12">
            {MESES.map((m, i) => {
              const pagado = mesesPagados.includes(i + 1);
              const futuro = i + 1 > mesEnCurso;
              return (
                <div key={m} className="bg-paper px-3 py-4 text-center">
                  <p className="text-xs text-muted">{m}</p>
                  <p
                    className={`mt-2 text-sm font-semibold ${
                      pagado ? "text-forest-700" : futuro ? "text-muted/50" : "text-amber-700"
                    }`}
                  >
                    {pagado ? "✓" : futuro ? "—" : "Debe"}
                  </p>
                </div>
              );
            })}
          </div>
        </Bloque>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <Publicaciones lista={lista} categoria="oferta"/>
        <Publicaciones lista={lista} categoria="evento"/>
      </div>
    </PanelShell>
  );
}
