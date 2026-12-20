import { nombreAsociacion, objetivoGremial, avisoPresidentes } from "@/lib/asociacion";
import Image from "next/image";
import Link from "next/link";
import { PortadaMovimiento } from "@/components/portada-movimiento";
import { CabeceraPaisajes } from "@/components/cabecera-paisajes";
import { ListaEntradas } from "@/components/lista-entradas";
import { AvisoRecenso } from "@/components/aviso-recenso";
import { paisajes } from "@/lib/paisajes";
import { rolInfo } from "@/lib/auth/roles";
import { openGraph } from "@/lib/open-graph";

export const metadata = {
  openGraph: {
    ...openGraph,
    url: "/",
    title: "APERTESUFORAVEN | Gremio forestal y ambiental de Venezuela",
    description: "Regístrate en el gremio, consulta el directorio de socios y encuentra tu seccional.",
  },
};

const timeline = [
  {
    year: "1946",
    titulo: "Nace la Escuela de Capacitación Forestal",
    texto: "La institución que formaría a los peritos forestales de Venezuela abre sus puertas.",
  },
  {
    year: "1953",
    titulo: "Adscripción a la Universidad de Los Andes",
    texto: "La escuela pasa a formar parte de la ULA, en Mérida.",
  },
  {
    year: "1958",
    titulo: "Nace la Asociación en Maracay",
    texto: "Se funda la Asociación de Peritos Forestales de Venezuela (APERFORVEN), con Régulo Paulo Guevara como primer presidente co-fundador.",
  },
  {
    year: "1986",
    titulo: "Nace APERTESUFORAVEN",
    texto: "La escuela evoluciona a Escuela Técnica Superior Forestal de la ULA y la asociación se transforma para integrar a los Técnicos Superiores Forestales y Ambientales, adoptando su nombre actual.",
  },
];

const compromisos = [
  {
    img: "/forestal/rio-y-claros.webp",
    alt: "Río rodeado de bosque y claros",
    titulo: "Proteger el patrimonio forestal",
    texto:
      "Manejo sostenible, conservación de cuencas y prevención de incendios, siempre con criterio técnico.",
  },
  {
    img: "/forestal/bosque-arroyo.webp",
    alt: "Arroyo entre los árboles del bosque",
    titulo: "Acompañar al socio",
    texto:
      "Formación continua, carné digital y solvencia gremial para cada perito y técnico superior forestal.",
  },
  {
    img: "/forestal/ramas-y-follaje.webp",
    alt: "Ramas y follaje de un árbol",
    titulo: "Representar al gremio",
    texto:
      "Interlocución ante el Estado, las universidades y el sector privado en todo lo que afecta al ejercicio forestal.",
  },
];

const niveles = [
  { rol: "super_admin" as const, titulo: "Dirección Nacional" },
  { rol: "seccional" as const, titulo: "Seccionales" },
  { rol: "socio" as const, titulo: "Socios" },
];

export default function Home() {
  return (
    <PortadaMovimiento>
      <AvisoRecenso />
      <CabeceraPaisajes fotos={paisajes.map(({ src, posicion }) => ({ src, posicion }))}>
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-10 sm:pt-24 sm:pb-16 lg:pt-32">
          <p className="aparecer max-w-lg text-[0.9375rem] text-white/90">
            {nombreAsociacion}
          </p>
          <h1
            className="aparecer mt-5 max-w-[51rem] text-balance text-[clamp(2.25rem,5.7vw,4.65rem)] text-white"
            style={{ animationDelay: "0.1s" }}
          >
            Sacrificio, pujanza y virtud
          </h1>
          <p
            className="aparecer mt-5 max-w-xl font-display text-xl text-gold-200 sm:text-2xl"
            style={{ animationDelay: "0.18s" }}
          >
            Pioneros de la conservación en Venezuela
          </p>
          <p
            className="aparecer mt-6 max-w-xl text-lg leading-relaxed text-white/95"
            style={{ animationDelay: "0.24s" }}
          >
            Los técnicos que miden, cuidan y defienden el bosque venezolano.
          </p>
          <div className="aparecer portada-acciones mt-10" style={{ animationDelay: "0.3s" }}>
            <Link
              href="/registro"
              className="relative isolate overflow-hidden rounded-md border border-transparent bg-gold-500 font-semibold text-forest-950 transition-colors hover:bg-gold-200"
            >
              <span aria-hidden="true" className="portada-brillo-registro" />
              Censo gremial
            </Link>
            <Link
              href="/directorio"
              className="rounded-md border border-white/30 font-semibold text-white transition hover:border-white/60 hover:bg-white/5"
            >
              Buscar un socio
            </Link>
            <Link
              href="/login"
              className="rounded-md border border-white/30 font-semibold text-white transition hover:border-white/60 hover:bg-white/5"
            >
              Entrar a mi panel
            </Link>
          </div>
        </div>
      </CabeceraPaisajes>

      {/* HISTORIA */}
      <section data-portada="historia" className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 data-revelar className="max-w-xl text-4xl text-forest-950 sm:text-5xl">
              Una mirada histórica al gremio forestal de Venezuela
            </h2>
            <p data-revelar className="font-prose prose-measure mt-8 text-lg text-foreground/85 sm:hidden">
              El gremio nació en 1958 en Maracay como APERFORVEN, para agrupar
              a los peritos forestales egresados de la Escuela de Capacitación
              Forestal (1946, adscrita a la ULA desde 1953). En 1986 se
              transformó para integrar a los técnicos superiores forestales y
              ambientales: nacía APERTESUFORAVEN.
            </p>
            <div className="hidden sm:block">
              <p data-revelar className="font-prose prose-measure mt-8 text-lg text-foreground/85">
                La Asociación de Peritos Forestales de Venezuela fue fundada en
                1958 en la ciudad de Maracay, estado Aragua, con el propósito de
                agrupar y agremiar a los peritos forestales egresados de la
                Escuela de Capacitación Forestal, institución fundada en 1946 y
                adscrita desde 1953 a la Universidad de Los Andes, en Mérida,
                Venezuela.
              </p>
              <p data-revelar className="font-prose prose-measure mt-5 text-[17px] leading-relaxed text-foreground/75">
                En 1986, la Asociación se transformó para integrar también a los
                Técnicos Superiores Forestales y Ambientales, como consecuencia
                de la evolución de la Escuela de Capacitación Forestal en Escuela
                Técnica Superior Forestal de la Facultad de Ciencias Forestales y
                Ambientales de la Universidad de Los Andes. Desde entonces pasó a
                denominarse {nombreAsociacion}, conocida por sus siglas{" "}
                <strong className="font-semibold text-forest-950">APERTESUFORAVEN</strong>.
              </p>
            </div>

            <ol data-secuencia className="mt-14">
              {timeline.map((t) => (
                <li
                  key={t.year}
                  className="portada-hito grid grid-cols-[5.5rem_1fr] gap-6 border-t border-rule py-5 sm:grid-cols-[7rem_1fr]"
                >
                  <span className="portada-acento-hito" aria-hidden="true" />
                  <p className="font-display text-3xl text-forest-800">
                    {t.year}
                  </p>
                  <div>
                    <p className="font-semibold text-forest-950">{t.titulo}</p>
                    <p className="mt-1 text-[15px] text-muted">{t.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <figure data-revelar className="lg:col-span-5 lg:pt-3">
            <div className="portada-ventana-foto relative aspect-[4/5] overflow-hidden rounded-lg">
              <Image
                src="/forestal/sotobosque-y-arroyo.webp"
                alt="Hojas del sotobosque con un arroyo al fondo"
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </div>
            <figcaption className="mt-3 text-sm text-muted">
              La escuela forestal forma técnicos en el campus de Chorros de
              Milla, en Mérida, desde su adscripción a la ULA en 1953.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* PRESIDENCIA ACTUAL */}
      <section data-portada="presidencia" className="border-y border-rule bg-forest-100/60">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:py-24 lg:grid-cols-12 lg:gap-16">
          <figure data-revelar className="mx-auto w-full max-w-md lg:col-span-5">
            <div className="group relative aspect-square overflow-hidden rounded-3xl bg-forest-950 shadow-[0_18px_40px_-20px_rgba(15,46,37,0.4)] ring-1 ring-forest-950/5">
              <Image
                src="/presidentes/ramirez-juan.webp"
                alt="Retrato de Juan B. Ramírez, presidente actual de APERTESUFORAVEN"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="tarjeta-presidente-foto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/25 to-transparent" />
              <span className="tarjeta-presidente-brillo" aria-hidden="true" />
              <span className="tarjeta-presidente-insignia absolute left-4 top-4 rounded-full bg-forest-100 px-3 py-1 text-[11px] font-semibold text-forest-800">
                Presidencia actual
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-display text-2xl leading-tight text-white">
                  Juan B. Ramírez
                </p>
                <p className="mt-1 text-sm text-forest-100/75">
                  Nacido en Queniquea, estado Táchira
                </p>
              </div>
            </div>
          </figure>
          <div data-revelar className="lg:col-span-7">
            <p className="text-sm font-semibold text-gold-600">La presidencia hoy</p>
            <h2 className="mt-3 max-w-xl text-[clamp(1.5rem,7vw,3rem)] text-forest-950">
              Juan B. Ramírez, presidente de APERTESUFORAVEN
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              {objetivoGremial}
            </p>
            <p className="mt-5 max-w-xl leading-relaxed text-forest-950">
              <strong>El archivo de presidentes está incompleto.</strong>{" "}{avisoPresidentes}
            </p>
            <Link
              href="/presidentes"
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-forest-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-900"
            >
              Ver la galería de presidentes <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* COMPROMISOS */}
      <section data-portada="compromisos" className="bg-forest-100/60">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-24">
          <h2 data-revelar className="max-w-2xl text-4xl text-forest-950 sm:text-5xl">
            Tres compromisos guían al gremio
          </h2>
          <div data-secuencia="tercios" className="mt-10 grid gap-10 sm:mt-14 sm:grid-cols-3">
            {compromisos.map((m) => (
              <article key={m.titulo}>
                <div className="portada-ventana-foto relative aspect-[4/3] overflow-hidden rounded-lg">
                  <Image
                    src={m.img}
                    alt={m.alt}
                    fill
                    className="object-cover"
                    sizes="(min-width: 640px) 33vw, 100vw"
                  />
                </div>
                <h3 className="mt-5 text-2xl text-forest-950">{m.titulo}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{m.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* LA PLATAFORMA */}
      <section data-portada="paneles" className="mx-auto max-w-6xl px-4 py-24">
        <div data-revelar className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-4xl text-forest-950 sm:text-5xl">
              Cada miembro del gremio tiene su panel
            </h2>
            <p className="mt-4 text-lg text-muted">
              Entras con tu correo y ves solo lo que te corresponde según tu
              papel en la asociación.
            </p>
          </div>
          <Link
            href="/login"
            className="self-start rounded-md bg-forest-800 px-6 py-3.5 font-semibold text-white transition hover:bg-forest-950 md:self-auto"
          >
            Entrar a mi panel
          </Link>
        </div>

        <div data-secuencia="paneles" className="mt-12 grid gap-px overflow-hidden rounded-lg border border-rule bg-rule md:grid-cols-3">
          {niveles.map((n) => (
            <div key={n.rol} className="bg-paper p-7">
              <h3 className="text-2xl text-forest-950">{n.titulo}</h3>
              <ul className="mt-4 space-y-2.5 text-[15px] text-foreground/80">
                {rolInfo[n.rol].puede.slice(0, 3).map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="blog-forestal" aria-labelledby="titulo-blog" className="scroll-mt-20 border-b border-rule bg-background">
        <div className="mx-auto max-w-6xl px-4 py-[clamp(3rem,6vw,5.5rem)]">
          <div data-revelar className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-forest-800 pb-3">
            <h2 id="titulo-blog" className="text-[clamp(2rem,4vw,3.25rem)] text-forest-950">Blog forestal</h2>
            <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-800 hover:underline">
              Ver todas las entradas <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ListaEntradas portada />
        </div>
      </section>
    </PortadaMovimiento>
  );
}
