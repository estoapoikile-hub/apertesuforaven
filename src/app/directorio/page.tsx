import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listarSocios } from "@/lib/datos/socios";
import { SECCIONALES } from "@/lib/datos/tipos";
import { Buscador } from "./buscador";

export const metadata: Metadata = { title: "Directorio de socios | APERTESUFORAVEN" };

export default function DirectorioPage() {
  return (
    <div>
      <section className="border-b border-rule">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-16">
          <h1 className="aparecer max-w-3xl text-5xl text-forest-950 sm:text-6xl">
            Directorio público de socios
          </h1>
          <p className="prose-measure mt-5 text-lg text-muted">
            Explora los perfiles de los peritos y técnicos forestales por nombre,
            especialidad o seccional. También puedes verificar una cédula completa.
          </p>
        </div>
      </section>
      <Suspense fallback={<div className="mx-auto h-96 max-w-6xl px-4" />}>
        <DirectorioDatos />
      </Suspense>
    </div>
  );
}

async function DirectorioDatos() {
  await connection();
  const socios = await listarSocios({ activos: false }).catch(() => []);
  const resumen = socios.map(({ id, numero_socio, nombre, apellido, especialidad, seccional, activo, promocion }) =>
    ({ id, numeroSocio: numero_socio, nombre, apellido, especialidad, seccional, activo, promocion }),
  );
  return <Buscador seccionales={SECCIONALES} socios={resumen} />;
}
