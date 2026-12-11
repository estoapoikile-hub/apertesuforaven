"use client";

import { useEffect } from "react";

const selector = "[data-revelar], [data-secuencia] > *";

function observarEntradas() {
  const vistos = new WeakSet<Element>();
  const entradas = new IntersectionObserver((cambios) => {
    for (const cambio of cambios) {
      if (!cambio.isIntersecting) continue;
      entradas.unobserve(cambio.target);
      vistos.add(cambio.target);
      if (cambio.boundingClientRect.top > window.innerHeight * 0.65) {
        cambio.target.setAttribute("data-entrada-visible", "");
      }
    }
  });

  function observar(elemento: Element) {
    if (!vistos.has(elemento)) entradas.observe(elemento);
  }
  document.querySelectorAll(selector).forEach(observar);
  const cambios = new MutationObserver((registros) => {
    for (const registro of registros) {
      for (const nodo of registro.removedNodes) {
        if (!(nodo instanceof Element)) continue;
        entradas.unobserve(nodo);
        nodo.querySelectorAll(selector).forEach((el) => entradas.unobserve(el));
      }
      for (const nodo of registro.addedNodes) {
        if (!(nodo instanceof Element)) continue;
        if (nodo.matches(selector)) observar(nodo);
        nodo.querySelectorAll(selector).forEach(observar);
      }
    }
  });
  cambios.observe(document.body, { childList: true, subtree: true });
  return () => {
    cambios.disconnect();
    entradas.disconnect();
    document.querySelectorAll("[data-entrada-visible]").forEach((el) => el.removeAttribute("data-entrada-visible"));
  };
}

export function EntradasScroll() {
  useEffect(() => {
    // Con líneas de tiempo de vista, el navegador sigue el scroll directamente desde CSS.
    if (CSS.supports("animation-timeline: view()") && CSS.supports("animation-range: entry 0rem entry 5rem")) return;
    const preferencia = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let desconectar: (() => void) | undefined;
    function actualizar() {
      desconectar?.();
      desconectar = preferencia.matches ? observarEntradas() : undefined;
    }
    actualizar();
    preferencia.addEventListener("change", actualizar);
    return () => {
      preferencia.removeEventListener("change", actualizar);
      desconectar?.();
    };
  }, []);
  return null;
}
