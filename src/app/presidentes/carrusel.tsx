"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { Presidente } from "@/lib/presidentes";

export function CarruselPresidentes({ presidentes }: { presidentes: Presidente[] }) {
  const [porVista, setPorVista] = useState(1);
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    const escritorio = window.matchMedia("(min-width: 48rem)");
    const calcular = () => {
      const visibles = escritorio.matches ? 3 : 1;
      setPorVista(visibles);
      setIndice((i) => Math.min(i, Math.max(0, presidentes.length - visibles)));
    };
    calcular();
    escritorio.addEventListener("change", calcular);
    return () => escritorio.removeEventListener("change", calcular);
  }, [presidentes.length]);

  const maxIndice = Math.max(0, presidentes.length - porVista);

  const avanzar = useCallback(() => setIndice((i) => (i >= maxIndice ? 0 : i + 1)), [maxIndice]);

  useEffect(() => {
    if (pausado) return;
    const temporizador = window.setInterval(avanzar, 4000);
    return () => window.clearInterval(temporizador);
  }, [avanzar, pausado]);

  const boton =
    "inline-flex h-10 w-10 items-center justify-center rounded-full border border-forest-200 bg-paper text-forest-800 transition hover:border-forest-800 hover:bg-forest-100 disabled:opacity-40";

  return (
    <div onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}>
      <div className="overflow-hidden">
        <div
          className="flex motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out"
          style={{ transform: `translateX(-${(indice * 100) / porVista}%)` }}
        >
          {presidentes.map((p, i) => (
            <article key={p.slug} className="w-full shrink-0 px-2 md:w-1/3 sm:px-3">
              <div className="group relative h-full overflow-hidden rounded-3xl bg-forest-950 shadow-[0_1px_2px_rgba(15,46,37,0.06),0_18px_40px_-20px_rgba(15,46,37,0.4)] ring-1 ring-forest-950/5 transition duration-300 motion-safe:hover:-translate-y-1 motion-reduce:transition-none">
                <div className="relative aspect-square overflow-hidden">
                  <Image
                    src={`/presidentes/${p.slug}.webp`}
                    alt={`Retrato de ${p.nombre}, presidente de APERTESUFORAVEN`}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/25 to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-col gap-1.5">
                    {p.cofundador && (
                      <span className="rounded-full bg-gold-500 px-3 py-1 text-[11px] font-semibold text-forest-950">
                        Co-fundador · 1958
                      </span>
                    )}
                    {p.actual && (
                      <span className="rounded-full bg-forest-100 px-3 py-1 text-[11px] font-semibold text-forest-800">
                        Presidencia actual
                      </span>
                    )}
                    <span className="rounded-full bg-forest-950/60 px-3 py-1 text-[11px] font-semibold text-gold-200 backdrop-blur">
                      Foto {i + 1} de {presidentes.length}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="font-display text-lg leading-tight text-white">{p.nombre}</p>
                    <p className="mt-1 text-xs text-forest-100/75">Nacido en {p.lugar}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button type="button" className={boton} aria-label="Presidente anterior"
          onClick={() => setIndice((i) => Math.max(0, i - 1))} disabled={indice === 0}>
          ‹
        </button>
        <div className="flex gap-1.5" role="tablist" aria-label="Posición del carrusel">
          {Array.from({ length: maxIndice + 1 }).map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === indice}
              aria-label={`Ir a la posición ${i + 1}`}
              onClick={() => setIndice(i)}
              className={`h-2 rounded-full transition-all ${i === indice ? "w-6 bg-forest-800" : "w-2 bg-rule hover:bg-forest-300"}`}
            />
          ))}
        </div>
        <button type="button" className={boton} aria-label="Presidente siguiente"
          onClick={() => setIndice((i) => Math.min(maxIndice, i + 1))} disabled={indice === maxIndice}>
          ›
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-muted">
        {pausado ? "Carrusel en pausa." : "El carrusel avanza solo; pasa el cursor para pausarlo."}
      </p>
    </div>
  );
}
