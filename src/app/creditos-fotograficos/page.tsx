import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { paisajes } from "@/lib/paisajes";

export const metadata: Metadata = {
  title: "Créditos fotográficos | APERTESUFORAVEN",
  description: "Fotografías de los parques nacionales venezolanos que aparecen en la portada, sus autores y licencias.",
};

export default function CreditosFotograficos() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:pt-20">
      <Link href="/" className="text-sm text-forest-800 underline underline-offset-4">
        Volver a la portada
      </Link>
      <h1 className="aparecer mt-7 text-4xl text-forest-950 sm:text-6xl">Créditos fotográficos</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Las fotografías de la portada proceden de Wikimedia Commons. Las versiones
        web se redimensionaron, se convirtieron a WebP y se encuadran según la pantalla.
        Cada una conserva la licencia indicada.
      </p>
      <ul data-secuencia className="mt-10 grid gap-x-10 sm:grid-cols-2">
        {paisajes.map((foto) => (
          <li key={foto.src} className="flex items-center gap-4 border-t border-rule py-6">
            <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-sm">
              <Image src={foto.src} alt="" fill sizes="5rem" className="object-cover" style={{ objectPosition: foto.posicion }} />
            </div>
            <div>
              <h2 className="text-xl text-forest-950">{foto.nombre}</h2>
              <p className="mt-1 text-sm">{foto.autor}</p>
              <p className="mt-1 text-sm text-forest-800">
                <a href={foto.fuente} className="underline underline-offset-2">{foto.obra}</a>
                {" · "}
                <a href={foto.urlLicencia} className="underline underline-offset-2">{foto.licencia}</a>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
