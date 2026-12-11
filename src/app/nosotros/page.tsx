import { nombreAsociacion, avisoPresidentes } from "@/lib/asociacion";
import Image from "next/image";
import Link from "next/link";

const principios = [
  {
    n: "I",
    titulo: "Rigor técnico",
    texto:
      "La defensa del bosque se sostiene con datos, criterio profesional y formación continua.",
  },
  {
    n: "II",
    titulo: "Independencia",
    texto:
      "El gremio habla desde la práctica forestal, no desde la coyuntura política.",
  },
  {
    n: "III",
    titulo: "Pertenencia",
    texto:
      "Cada socio es pieza del gremio y cada seccional es puente con el territorio.",
  },
];

export default function NosotrosPage() {
  return (
    <div>
      {/* Hero editorial */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <div className="marco-paisaje absolute inset-0">
          <Image
            src="/forestal/colinas-boscosas.webp"
            alt=""
            fill
            className="object-cover opacity-50"
            sizes="100vw"
            preload
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/80 to-forest-950" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:py-28">
          <h1 className="aparecer max-w-3xl text-[clamp(2.25rem,12vw,3rem)] sm:text-7xl">
            Un gremio técnico con raíces universitarias
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-forest-100/85">
            APERTESUFORAVEN representa a los peritos y técnicos superiores universitarios
            forestales, ambientales y afines de Venezuela, formados en la ETSUFOR de la Universidad
            de Los Andes.
          </p>
        </div>
      </section>

      {/* Cuerpo editorial */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid gap-16 lg:grid-cols-12 lg:items-start">
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <div data-revelar className="rule-top pt-6">
              <p className="mt-3 font-display text-xl text-forest-900">
                {nombreAsociacion}
              </p>
            </div>
            <dl data-secuencia className="mt-8 space-y-5 text-sm">
              <div>
                <dt className="text-xs text-muted">
                  Fundación del gremio
                </dt>
                <dd className="mt-1 font-display text-lg text-forest-800">
                  1958 · Maracay
                </dd>
                <dd className="text-xs text-muted">
                  Nacida como APERFORVEN, Asociación de Peritos Forestales de Venezuela
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">
                  Escuela de origen
                </dt>
                <dd className="mt-1 text-forest-900">
                  1946 · Escuela de Capacitación Forestal
                </dd>
                <dd className="text-xs text-muted">
                  Adscrita a la Universidad de Los Andes desde 1953
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">
                  Sede académica
                </dt>
                <dd className="mt-1 text-forest-900">
                  ETSUFOR, Universidad de Los Andes
                </dd>
                <dd className="text-xs text-muted">
                  Chorros de Milla, Mérida
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">
                  Alcance
                </dt>
                <dd className="mt-1 text-forest-900">Nacional</dd>
                <dd className="text-xs text-muted">
                  Organizado en seccionales regionales
                </dd>
              </div>
            </dl>
          </aside>

          <div className="lg:col-span-8">
            <h2 data-revelar className="text-4xl text-forest-950 sm:text-5xl">
              La voz técnica del bosque venezolano
            </h2>

            <div data-secuencia className="font-prose prose-measure mt-8 space-y-6 text-foreground/85">
              <p className="text-xl">
                APERTESUFORAVEN es una organización gremial fundada en 1958 en Maracay para agrupar a
                los peritos forestales del país y que, desde 1986, integra
                también a los técnicos superiores forestales y ambientales.
              </p>
              <p className="leading-relaxed">
                Está históricamente vinculada a los egresados de la escuela
                forestal de la Universidad de Los Andes (ULA), en Mérida —
                nacida como Escuela de Capacitación Forestal en 1946 y adscrita
                a la universidad desde 1953— y hoy agrupa a socios de todo el
                territorio nacional organizados en seccionales regionales.
              </p>
              <p className="leading-relaxed">
                Esta plataforma moderniza la gestión del gremio: un
                directorio público verificable, paneles para la Dirección
                Nacional y las seccionales, y un punto único para que el
                socio acceda a su carné, solvencia y oportunidades.
              </p>
            </div>

            {/* Principios */}
            <div className="mt-16">
              <h3 data-revelar className="font-display text-2xl text-forest-950">
                Tres pilares que orientan al gremio
              </h3>
              <div data-secuencia="tercios" className="mt-8 grid gap-px overflow-hidden rounded-lg border border-rule bg-rule sm:grid-cols-3">
                {principios.map((p) => (
                  <div key={p.n} className="bg-paper p-6">
                    <span aria-hidden className="block h-1 w-8 rounded-full bg-gold-500" />
                    <p className="mt-4 font-display text-xl text-forest-950">
                      {p.titulo}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-forest-900/75">
                      {p.texto}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div data-revelar className="mt-16 flex flex-wrap items-center gap-4 border-t border-rule pt-8">
              <p className="w-full text-forest-950">
                <strong>Archivo parcial de presidentes.</strong>{" "}{avisoPresidentes}
              </p>
              <Link
                href="/presidentes"
                className="inline-flex items-center gap-2 rounded-md bg-forest-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-900"
              >
                Ver la galería de presidentes
              </Link>
              <Link
                href="/directorio"
                className="inline-flex items-center gap-2 rounded-md border border-forest-800 px-6 py-3 text-sm font-semibold text-forest-900 transition hover:bg-forest-100"
              >
                Buscar en el directorio
              </Link>
              <Link
                href="/seccionales"
                className="inline-flex items-center gap-2 rounded-md border border-forest-800 px-6 py-3 text-sm font-semibold text-forest-900 transition hover:bg-forest-100"
              >
                Conocer las seccionales
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
