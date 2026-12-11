"use client";

import Image from "next/image";
import { useEffect, useReducer, useRef, useSyncExternalStore, type ReactNode } from "react";
import "./cabecera-paisajes.css";

type Foto = { src: string; posicion: string };
type Galeria = { actual: number; solicitada: number; cargadas: number[] };
type Accion = { tipo: "ir" | "cargada"; indice: number };

function cambiarFoto(estado: Galeria, accion: Accion): Galeria {
  const { indice } = accion;
  if (accion.tipo === "ir") {
    return {
      ...estado,
      solicitada: indice,
      actual: estado.cargadas.includes(indice) ? indice : estado.actual,
    };
  }
  return {
    ...estado,
    actual: estado.solicitada === indice ? indice : estado.actual,
    cargadas: estado.cargadas.includes(indice) ? estado.cargadas : [...estado.cargadas, indice],
  };
}

const consultaMovimiento = "(prefers-reduced-motion: reduce)";

function suscribirMovimiento(avisar: () => void) {
  const consulta = window.matchMedia(consultaMovimiento);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

const movimientoReducido = () => window.matchMedia(consultaMovimiento).matches;
const estadoInicialMovimiento = () => true;

export function CabeceraPaisajes({ fotos, children }: { fotos: Foto[]; children: ReactNode }) {
  const cabecera = useRef<HTMLElement>(null);
  const [galeria, cambiar] = useReducer(cambiarFoto, { actual: 0, solicitada: 0, cargadas: [] });
  const reducir = useSyncExternalStore(suscribirMovimiento, movimientoReducido, estadoInicialMovimiento);
  const siguiente = (galeria.actual + 1) % fotos.length;
  const primeraLista = galeria.cargadas.includes(0);

  useEffect(() => {
    const elemento = cabecera.current;
    if (!elemento || reducir || !primeraLista || galeria.solicitada !== galeria.actual) return;
    let enPantalla = false;
    let temporizador: number | undefined;

    function programar() {
      window.clearTimeout(temporizador);
      if (enPantalla && !document.hidden) {
        temporizador = window.setTimeout(() => cambiar({ tipo: "ir", indice: siguiente }), 7000);
      }
    }

    const observador = new IntersectionObserver(([entrada]) => {
      enPantalla = entrada.isIntersecting;
      programar();
    });
    observador.observe(elemento);
    document.addEventListener("visibilitychange", programar);
    return () => {
      observador.disconnect();
      document.removeEventListener("visibilitychange", programar);
      window.clearTimeout(temporizador);
    };
  }, [galeria.actual, galeria.solicitada, primeraLista, reducir, siguiente]);

  return (
    <section ref={cabecera} className="paisajes-cabecera">
      <div className="paisajes-fotografias" aria-hidden="true" itemScope itemType="https://schema.org/ImageGallery">
        <link itemProp="citation" href="/creditos-fotograficos" />
        <div className="paisajes-plano">
          {fotos.map((foto, indice) => {
            const solicitada = indice === galeria.solicitada;
            const precargar = primeraLista && !reducir && indice === siguiente;
            if (!solicitada && !precargar && !galeria.cargadas.includes(indice)) return null;
            return (
              <Image
                key={foto.src}
                src={foto.src}
                alt=""
                fill
                sizes="100vw"
                preload={indice === 0}
                loading={indice === 0 ? undefined : "eager"}
                fetchPriority={indice === 0 ? undefined : solicitada ? "auto" : "low"}
                className="paisajes-foto"
                data-visible={indice === galeria.actual}
                style={{ objectPosition: foto.posicion }}
                onLoad={() => cambiar({ tipo: "cargada", indice })}
              />
            );
          })}
        </div>
      </div>
      {children}
    </section>
  );
}
