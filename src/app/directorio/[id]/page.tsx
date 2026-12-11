import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AvatarAnillos } from "@/components/avatar-anillos";
import { MiniMapa } from "@/components/curvas-de-nivel";
import { listarSocios, obtenerSocio } from "@/lib/datos/socios";
import { PerfilProfesional } from "@/components/perfil-profesional";

export const metadata: Metadata = { title: "Perfil de socio | APERTESUFORAVEN" };

type Propiedades = { params: Promise<{ id: string }> };

export default function PerfilSocioPage({ params }: Propiedades) {
  return (
    <Suspense fallback={<div className="mx-auto h-[600px] max-w-4xl px-4 pt-8" />}>
      <Perfil params={params} />
    </Suspense>
  );
}

async function Perfil({ params }: Propiedades) {
  await connection();
  const { id } = await params;
  const s = await obtenerSocio(id).catch(() => null);
  if (!s || !s.activo) notFound();

  const companeros = (await listarSocios({ seccional: s.seccional }).catch(() => []))
    .filter((o) => o.id !== s.id)
    .slice(0, 3);
  const perfil = s.perfil ?? {};

  return (
    <div className="mx-auto max-w-4xl px-4 pb-8 pt-8">
      <Link
        href="/directorio"
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-forest-800 transition hover:bg-forest-100"
      >
        <span aria-hidden>‹</span> Volver al directorio
      </Link>

      {/* Ficha */}
      <article className="mt-4 overflow-hidden rounded-[2rem] bg-paper shadow-[0_1px_2px_rgba(15,46,37,0.06),0_24px_60px_-30px_rgba(15,46,37,0.45)] ring-1 ring-forest-950/5">
        {/* Portada con el mapa de su seccional */}
        <div className="relative isolate h-40 overflow-hidden bg-forest-950 sm:h-48">
          <MiniMapa semilla={s.seccional} className="absolute inset-0 -z-10 h-full w-full" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-950/80 to-transparent" />
          <p className="absolute right-6 top-5 rounded-full bg-forest-950/60 px-3 py-1 text-sm text-forest-100 backdrop-blur">
            Seccional {s.seccional}
          </p>
        </div>

        <div className="px-6 pb-8 sm:px-10">
          <div className="-mt-14 flex flex-wrap items-end justify-between gap-4">
            <span className="rounded-full bg-paper p-1.5">
              <AvatarAnillos iniciales={`${s.nombre[0]}${s.apellido[0]}`} activo={s.activo} grande />
            </span>
            <span className="mb-2 inline-flex items-center gap-2 rounded-full bg-forest-100 px-4 py-1.5 font-semibold text-forest-800">
              <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
                <circle cx="8" cy="8" r="8" fill="currentColor" />
                <path d="M4.5 8.2l2.2 2.2 4.8-4.9" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Socio activo
            </span>
          </div>

          {/* Primario */}
          <h1 className="mt-5 text-5xl text-forest-950 sm:text-6xl">
            {s.nombre} {s.apellido}
          </h1>
          {/* Secundario */}
          <p className="mt-2 text-lg text-forest-800">
            {s.especialidad ?? `Socio ${s.numero_socio}`}
          </p>

          {/* Terciario */}
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Seccional", s.seccional],
              ["N.º de socio", s.numero_socio],
              ["Promoción", s.promocion?.toString() ?? perfil.graduacion?.toString() ?? "—"],
              ["Disponibilidad inmediata", perfil.disponibilidad ? (perfil.disponibilidad === "si" ? "Sí" : "No") : "—"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-sand/70 px-4 py-3">
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="mt-0.5 font-semibold tabular-nums text-forest-950">{v}</dd>
              </div>
            ))}
          </dl>

          <PerfilProfesional perfil={perfil} />

          {/* Datos privados */}
          <div data-revelar className="mt-6 flex flex-col gap-4 rounded-2xl bg-forest-950 px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Contacto, documentos y solvencia</p>
              <p className="mt-0.5 text-sm text-forest-100/75">
                El titular y las directivas autorizadas pueden consultarlos en el panel.
              </p>
            </div>
            <Link
              href="/login"
              className="shrink-0 rounded-full bg-gold-500 px-5 py-2.5 text-center font-semibold text-forest-950 transition hover:bg-gold-200"
            >
              Entrar al panel
            </Link>
          </div>
        </div>
      </article>

      {/* Más socios de la seccional */}
      {companeros.length > 0 && (
        <section className="mt-14">
          <div data-revelar className="flex items-baseline justify-between gap-4">
            <h2 className="text-3xl text-forest-950">Más socios de {s.seccional}</h2>
            <Link
              href={`/directorio?seccional=${encodeURIComponent(s.seccional)}`}
              className="text-sm font-semibold text-forest-800 hover:underline"
            >
              Ver todos
            </Link>
          </div>
          <ul data-secuencia="tercios" className="mt-5 grid gap-4 sm:grid-cols-3">
            {companeros.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/directorio/${o.id}`}
                  className="flex items-center gap-3 rounded-3xl bg-paper p-4 shadow-[0_1px_2px_rgba(15,46,37,0.06),0_12px_28px_-18px_rgba(15,46,37,0.35)] ring-1 ring-forest-950/5 transition motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
                >
                  <AvatarAnillos iniciales={`${o.nombre[0]}${o.apellido[0]}`} activo={o.activo} />
                  <span className="min-w-0">
                    <span className="block truncate font-display text-lg text-forest-950">
                      {o.nombre} {o.apellido}
                    </span>
                    <span className="block truncate text-sm text-muted">{o.especialidad ?? `Socio ${o.numero_socio}`}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
