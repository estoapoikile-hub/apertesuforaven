import { nombreAsociacion, objetivoGremial, avisoPresidentes } from "@/lib/asociacion";
import type { Metadata } from "next";
import Link from "next/link";
import { presidentes } from "@/lib/presidentes";
import { CarruselPresidentes } from "./carrusel";

export const metadata: Metadata = {
  title: "Presidentes del gremio | APERTESUFORAVEN",
  description:
    `Archivo parcial de presidentes de APERTESUFORAVEN. ${avisoPresidentes}`,
};

const hitos = [
  {
    anio: "1946",
    titulo: "Nace la Escuela de Capacitación Forestal",
    texto:
      "La institución que formaría a los peritos forestales de Venezuela abre sus puertas.",
  },
  {
    anio: "1953",
    titulo: "Adscripción a la Universidad de Los Andes",
    texto: "La escuela pasa a formar parte de la ULA, en Mérida.",
  },
  {
    anio: "1958",
    titulo: "Nace la Asociación en Maracay",
    texto:
      "Se funda en Maracay, estado Aragua, la Asociación de Peritos Forestales de Venezuela (APERFORVEN), con Régulo Paulo Guevara como primer presidente co-fundador.",
  },
  {
    anio: "1986",
    titulo: "Nace APERTESUFORAVEN",
    texto:
      "La escuela evoluciona a Escuela Técnica Superior Forestal de la ULA y la asociación se transforma para integrar a los Técnicos Superiores Forestales y Ambientales, adoptando su nombre actual.",
  },
];

export default function PresidentesPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <div className="absolute inset-0 bg-gradient-to-b from-forest-900/60 via-forest-950/85 to-forest-950" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-24">
          <p className="aparecer text-sm font-semibold text-gold-500">
            Una mirada histórica al gremio forestal de Venezuela
          </p>
          <h1 className="aparecer mt-4 max-w-3xl text-balance text-[clamp(1.625rem,8.5vw,4.5rem)]">
            Presidentes de APERTESUFORAVEN
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-forest-100/85">
            Desde su fundación en Maracay en 1958, el gremio ha contado con
            el liderazgo de varias generaciones de profesionales. Hoy lleva el
            nombre de {nombreAsociacion}.
          </p>
          <p className="mt-6 max-w-2xl border-l-4 border-gold-500 pl-4 leading-relaxed">
            <strong className="mb-1 block text-gold-500">Esta galería reúne solo a una parte de los presidentes.</strong>
            {avisoPresidentes}
          </p>
        </div>
      </section>

      {/* Carrusel */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl text-forest-950 sm:text-4xl">
          Un compromiso con el gremio y los ecosistemas de Venezuela
        </h2>
        <p className="prose-measure mt-4 text-lg text-muted">
          {objetivoGremial}
        </p>
        <div className="mt-10">
          <p className="mb-4 font-semibold text-forest-800">Archivo parcial de presidentes · En actualización permanente</p>
          <CarruselPresidentes presidentes={presidentes} />
        </div>
      </section>

      {/* Línea de tiempo */}
      <section className="border-t border-rule bg-sand/40">
        <div className="mx-auto max-w-4xl px-4 py-16">
          <h2 className="text-3xl text-forest-950 sm:text-4xl">
            La historia detrás del gremio
          </h2>
          <ol className="mt-10 space-y-8">
            {hitos.map((h) => (
              <li key={h.anio} data-secuencia className="flex gap-6">
                <span className="w-20 shrink-0 font-display text-3xl leading-none text-gold-600">
                  {h.anio}
                </span>
                <div className="border-l-2 border-forest-200 pb-2 pl-6">
                  <p className="font-semibold text-forest-950">{h.titulo}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{h.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <div data-revelar className="mt-12 flex flex-wrap gap-4">
            <Link
              href="/nosotros"
              className="inline-flex items-center gap-2 rounded-md border border-forest-800 px-6 py-3 text-sm font-semibold text-forest-900 transition hover:bg-forest-100"
            >
              Conocer más del gremio
            </Link>
            <Link
              href="/registro"
              className="inline-flex items-center gap-2 rounded-md bg-forest-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-900"
            >
              Unirme al censo gremial
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
