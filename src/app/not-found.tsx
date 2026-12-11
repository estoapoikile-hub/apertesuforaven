import Link from "next/link";
import { CurvasDeNivel } from "@/components/curvas-de-nivel";
import { Marca } from "@/components/marca";

export const metadata = { title: "Página no encontrada | APERTESUFORAVEN" };

export default function NoEncontrada() {
  return (
    <section className="relative isolate overflow-hidden bg-forest-950 text-white">
      <CurvasDeNivel className="absolute inset-0 -z-10 h-full w-full opacity-60" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-forest-950/40 via-forest-950/70 to-forest-950" />
      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
        <Marca claro />
        <p aria-hidden className="mt-10 font-display text-[clamp(5rem,18vw,9rem)] font-extrabold leading-none text-gold-500">
          404
        </p>
        <h1 className="mt-2 max-w-xl text-balance font-display text-3xl leading-tight sm:text-4xl">
          Este sendero no lleva a ninguna parte del bosque
        </h1>
        <p className="mt-4 max-w-md text-forest-100/75">
          La página que buscas no existe o fue movida. Te dejamos las rutas
          que sí llevan a buen puerto:
        </p>
        <nav aria-label="Rutas principales" className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="rounded-md bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 transition hover:bg-gold-200">
            Inicio
          </Link>
          <Link href="/registro" className="rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
            Censo gremial
          </Link>
          <Link href="/directorio" className="rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
            Directorio
          </Link>
          <Link href="/seccionales" className="rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
            Seccionales
          </Link>
          <Link href="/blog" className="rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
            Blog
          </Link>
        </nav>
        <p className="mt-10 text-sm text-forest-100/60">
          ¿Crees que debería existir? Escríbenos a{" "}
          <a href="mailto:contacto@apertesuforaven.com" className="font-semibold text-gold-200 underline-offset-4 hover:underline">
            contacto@apertesuforaven.com
          </a>
        </p>
      </div>
    </section>
  );
}
