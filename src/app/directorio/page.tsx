import type { Metadata } from "next";
import { Suspense } from "react";
import { sociosMock, seccionalesDisponibles } from "@/lib/mock-socios";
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
            Explora los perfiles de ejemplo por nombre, especialidad o seccional.
            También puedes verificar una cédula completa de demostración.
          </p>
        </div>
      </section>
      <Suspense fallback={<div className="mx-auto h-96 max-w-6xl px-4" />}>
        <Buscador seccionales={seccionalesDisponibles} socios={sociosMock.map(({ id, nombre, apellido, especialidad, seccional, activo, promocion }) =>
          ({ id, nombre, apellido, especialidad, seccional, activo, promocion })
        )} />
      </Suspense>
    </div>
  );
}
