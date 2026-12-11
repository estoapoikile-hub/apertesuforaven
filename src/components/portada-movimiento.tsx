"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./portada-movimiento.css";

const movimientoNormal = "(prefers-reduced-motion: no-preference)";

export function PortadaMovimiento({ children }: { children: ReactNode }) {
  const portada = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raiz = portada.current;
    if (!raiz) return;
    const preferencia = window.matchMedia(movimientoNormal);
    const papel = getComputedStyle(document.body).backgroundColor;
    const fondoInicial = document.body.style.backgroundColor;
    const prioridad = document.body.style.getPropertyPriority("background-color");
    function restaurarFondo() {
      if (fondoInicial) document.body.style.setProperty("background-color", fondoInicial, prioridad);
      else document.body.style.removeProperty("background-color");
    }
    let revision = 0;
    let limpiar: (() => void) | undefined;

    async function sincronizar() {
      const version = ++revision;
      limpiar?.();
      limpiar = undefined;
      if (!preferencia.matches || !raiz) return;
      const recursos = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).catch(() => null);
      if (!recursos || version !== revision) return;
      const [{ gsap }, { ScrollTrigger }] = recursos;
      gsap.registerPlugin(ScrollTrigger);
      const medios = gsap.matchMedia();
      limpiar = () => {
        medios.revert();
        restaurarFondo();
      };
      medios.add(
        { amplio: "(min-width: 48rem)", movimiento: movimientoNormal },
        ({ conditions }) => {
          if (!conditions?.movimiento) return;
          const consulta = gsap.utils.selector(raiz);
          const brillo = consulta(".portada-brillo-registro")[0];
          gsap.fromTo(brillo, { xPercent: -100, x: 0 }, {
            xPercent: 100,
            duration: 1.15,
            ease: "sine.inOut",
            repeat: 1,
            repeatDelay: .65,
            scrollTrigger: {
              trigger: brillo.parentElement,
              start: "top 94%",
              end: "bottom top",
              toggleActions: "restart reset restart reset",
            },
          });
          const cambios = [
            { seccion: "historia", desde: papel, hasta: "#f5f1e7" },
            { seccion: "compromisos", desde: "#f5f1e7", hasta: "#e8eee6" },
            { seccion: "paneles", desde: "#e8eee6", hasta: papel },
          ];
          for (const { seccion, desde, hasta } of cambios) {
            gsap.fromTo(document.body, { backgroundColor: desde }, {
              backgroundColor: hasta,
              immediateRender: false,
              ease: "none",
              scrollTrigger: { trigger: consulta(`[data-portada="${seccion}"]`)[0], start: "top 76%", end: "top 40%", scrub: true },
            });
          }

          for (const hito of consulta(".portada-hito")) {
            gsap.fromTo(hito.querySelector(".portada-acento-hito"), { scaleX: 0 }, {
              scaleX: 1,
              ease: "none",
              scrollTrigger: { trigger: hito, start: "top 85%", end: "top 52%", scrub: true },
            });
          }

          gsap.fromTo(consulta(".paisajes-plano"), { yPercent: 0, scale: 1 }, {
            yPercent: conditions.amplio ? 10 : 7,
            scale: conditions.amplio ? 1.08 : 1.04,
            ease: "none",
            scrollTrigger: { trigger: consulta(".paisajes-cabecera")[0], start: 0, end: "bottom top", scrub: true },
          });

          if (conditions.amplio) {
            for (const marco of consulta(".portada-ventana-foto")) {
              gsap.fromTo(marco.querySelector("img"), { scale: 1.075, yPercent: -3 }, {
                scale: 1.075,
                yPercent: 3,
                ease: "none",
                scrollTrigger: { trigger: marco, start: "top bottom", end: "bottom top", scrub: true },
              });
            }
          }
          return restaurarFondo;
        },
        raiz,
      );
    }

    function actualizar() {
      void sincronizar();
    }
    actualizar();
    preferencia.addEventListener("change", actualizar);
    return () => {
      ++revision;
      preferencia.removeEventListener("change", actualizar);
      limpiar?.();
    };
  }, []);

  return <div ref={portada} className="portada-movimiento">{children}</div>;
}
