import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { MiniMapa } from "@/components/curvas-de-nivel";
import { listarSocios } from "@/lib/datos/socios";
import { matrizCuotas } from "@/lib/datos/cuotas";
import { presidenteDeSeccional } from "@/lib/datos/usuarios";
import { SECCIONALES, anioActual } from "@/lib/datos/tipos";

export const metadata: Metadata = { title: "Seccionales | APERTESUFORAVEN" };

export default function SeccionalesPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl px-4" />}>
      <SeccionalesDatos />
    </Suspense>
  );
}

async function SeccionalesDatos() {
  await connection();
  const anio = anioActual();
  const [socios, matriz, presidentes] = await Promise.all([
    listarSocios().catch(() => []),
    matrizCuotas({ anio }).catch(() => []),
    Promise.all(SECCIONALES.map((s) => presidenteDeSeccional(s).catch(() => null))),
  ]);
  const resumen = SECCIONALES.map((nombre, i) => {
    const propios = socios.filter((s) => s.seccional === nombre);
    const conCuotas = matriz.filter((m) => m.socio.seccional === nombre);
    return {
      nombre,
      total: propios.length,
      activos: propios.filter((s) => s.activo).length,
      solventes: conCuotas.filter((m) => m.solvente).length,
      presidente: presidentes[i]?.nombre ?? null,
    };
  });
  const totalSocios = socios.length;
  const totalActivos = socios.filter((s) => s.activo).length;

  return (
    <div>
      <section className="border-b border-rule">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-16">
          <h1 className="aparecer max-w-3xl text-5xl text-forest-950 sm:text-6xl">
            Seccionales del gremio
          </h1>
          <p className="prose-measure mt-5 text-lg text-muted">
            Cada seccional tiene su propia directiva, calendario y gestión. Son
            el puente entre la Dirección Nacional y los socios de cada región.
          </p>

          <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-4">
            {[
              [resumen.length.toString(), "seccionales"],
              [totalSocios.toString(), "socios registrados"],
              [totalActivos.toString(), "socios activos"],
            ].map(([k, v]) => (
              <div key={v}>
                <dt className="sr-only">{v}</dt>
                <dd className="font-display text-4xl text-forest-950">
                  {k}
                </dd>
                <dd className="text-sm text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <ul data-secuencia="rejilla" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resumen.map((s) => {
            const pct = s.total ? Math.round((s.activos / s.total) * 100) : 0;
            return (
              <li key={s.nombre} className="ficha-seccional">
                <Link
                  href={`/directorio?seccional=${encodeURIComponent(s.nombre)}`}
                  className="group block overflow-hidden rounded-3xl bg-paper shadow-[0_1px_2px_rgba(15,46,37,0.06),0_14px_34px_-18px_rgba(15,46,37,0.35)] ring-1 ring-forest-950/5 transition duration-300 motion-safe:hover:-translate-y-1 hover:shadow-[0_1px_2px_rgba(15,46,37,0.08),0_24px_44px_-18px_rgba(15,46,37,0.45)] motion-reduce:transition-none"
                >
                  {/* Mapa de la región */}
                  <div className="relative isolate h-40 overflow-hidden bg-forest-950">
                    <MiniMapa
                      semilla={s.nombre}
                      className="absolute inset-0 -z-10 h-full w-full transition duration-700 motion-safe:group-hover:scale-105 motion-reduce:transition-none"
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-950/90 via-forest-950/30 to-transparent" />
                    <h2
                      className="absolute bottom-4 left-6 text-4xl text-white"
                    >
                      {s.nombre}
                    </h2>
                  </div>

                  <div className="px-6 pb-6 pt-5">
                    {/* Dato héroe: socios */}
                    <p className="flex items-baseline gap-2">
                      <span className="font-display text-4xl text-forest-950">
                        {s.total}
                      </span>
                      <span className="text-forest-950">socios</span>
                      <span className="text-sm text-muted">· {s.solventes} solventes {anio}</span>
                    </p>

                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-forest-100"
                      role="img"
                      aria-label={`${pct}% de socios activos`}
                    >
                      <div className="barra-seccional h-full rounded-full bg-forest-500" style={{ width: `${pct}%` }} />
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3">
                      <p className="text-sm text-muted">
                        {s.presidente
                          ? <>Preside <span className="font-semibold text-forest-950">{s.presidente}</span></>
                          : "Sin presidente asignado aún"}
                      </p>
                      <span className="rounded-full bg-forest-100 px-3.5 py-1.5 text-sm font-semibold text-forest-800 transition group-hover:bg-forest-800 group-hover:text-white">
                        Ver socios
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
