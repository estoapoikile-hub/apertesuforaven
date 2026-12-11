import Image from "next/image";
import Link from "next/link";
import { entradas } from "@/lib/blog";
import "./lista-entradas.css";

export function ListaEntradas({ portada = false }: { portada?: boolean }) {
  const articulos = portada ? entradas.slice(0, 3) : entradas;
  const Titulo = portada ? "h3" : "h2";

  return (
    <ul data-secuencia className="lista-lecturas">
      {articulos.map((entrada, indice) => {
        const primera = indice === 0;
        const tituloId = `${portada ? "portada" : "blog"}-${entrada.slug}`;
        return (
          <li key={entrada.slug}>
            <article>
              <Link href={`/blog/${entrada.slug}`} aria-labelledby={tituloId} className="lectura-enlace">
                <div className="lectura-foto">
                  <Image
                    src={entrada.imagen}
                    alt={entrada.alt}
                    fill
                    sizes={primera
                      ? "(min-width: 72rem) 36rem, (min-width: 40rem) 52vw, 100vw"
                      : "(min-width: 64rem) 10rem, (min-width: 40rem) 16vw, 25vw"}
                    preload={primera && !portada}
                    className="object-cover"
                    style={{ objectPosition: entrada.posicion }}
                  />
                </div>
                <div className="lectura-texto">
                  <p className="lectura-tema">{entrada.tema}</p>
                  <Titulo id={tituloId} className="lectura-titulo">{entrada.titulo}</Titulo>
                  <p className="lectura-resumen">{entrada.resumen}</p>
                </div>
              </Link>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
