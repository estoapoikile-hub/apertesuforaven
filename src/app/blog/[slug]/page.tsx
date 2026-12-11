import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { entradas } from "@/lib/blog";

export function generateStaticParams() {
  return entradas.map(({ slug }) => ({ slug }));
}

function buscarEntrada(slug: string) {
  const entrada = entradas.find((articulo) => articulo.slug === slug);
  if (!entrada) notFound();
  return entrada;
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entrada = buscarEntrada(slug);
  return { title: `${entrada.titulo} | Blog de APERTESUFORAVEN`, description: entrada.resumen };
}

export default async function EntradaPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const entrada = buscarEntrada(slug);

  return (
    <article className="lectura mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 border-b border-forest-800 pb-2 sm:pb-3">
          <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-forest-800 underline-offset-4 hover:underline">
            <span aria-hidden="true">←</span> Volver al blog
          </Link>
          <p className="text-sm font-semibold text-forest-700">{entrada.tema}</p>
        </div>
        <div className="mt-5 grid gap-4 sm:mt-7 lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-12">
          <h1 className="max-w-[22ch] text-balance text-[clamp(2.2rem,5.25vw,3.85rem)] text-forest-950">{entrada.titulo}</h1>
          <p className="max-w-[55ch] text-[clamp(1.0625rem,1.7vw,1.3rem)] leading-[1.52] text-muted lg:pb-1">{entrada.resumen}</p>
        </div>
      </header>

      <div className="marco-paisaje relative mt-6 aspect-[3/2] overflow-hidden rounded-sm sm:mt-8 sm:aspect-[2/1] lg:aspect-[5/2]">
        <Image
          src={entrada.imagen}
          alt={entrada.alt}
          fill
          preload
          sizes="(min-width: 72rem) 69rem, 100vw"
          className="object-cover"
          style={{ objectPosition: entrada.posicion }}
        />
      </div>

      <div className="mx-auto max-w-[62ch] text-[clamp(1.0625rem,1.45vw,1.15625rem)]">
        {entrada.secciones.map((seccion) => (
          <section data-secuencia key={seccion.titulo} className="mt-9 sm:mt-12">
            <h2 className="max-w-[32ch] text-balance text-[clamp(1.5rem,3vw,2.125rem)] text-forest-950">{seccion.titulo}</h2>
            {seccion.parrafos.map((parrafo) => (
              <p key={parrafo} className="font-prose mt-4 text-foreground/90">{parrafo}</p>
            ))}
          </section>
        ))}
        <footer data-revelar className="mt-10 border-t border-rule pt-5 sm:mt-12">
          <h2 className="text-xl text-forest-950">Enlaces de consulta</h2>
          <ul className="mt-2 space-y-1 text-base">
            {entrada.fuentes.map((fuente) => (
              <li key={fuente.url}>
                <Link href={fuente.url} className="inline-block py-1 text-forest-800 underline decoration-1 underline-offset-4 hover:text-forest-950">
                  {fuente.nombre}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/blog" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-forest-800 underline-offset-4 hover:underline">
            <span aria-hidden="true">←</span> Ver todas las entradas
          </Link>
        </footer>
      </div>
    </article>
  );
}
