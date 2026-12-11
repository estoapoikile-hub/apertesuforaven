"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import "./aviso-recenso.css";

const claveAviso = "apertesuforaven.aviso-recenso";

export function AvisoRecenso() {
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const aviso = dialogo.current;
    if (!aviso) return;
    try {
      if (sessionStorage.getItem(claveAviso)) return;
    } catch { /* El aviso también funciona si el navegador bloquea el almacenamiento. */ }

    const espera = window.setTimeout(() => {
      if (!aviso.isConnected || aviso.open) return;
      aviso.showModal();
      try { sessionStorage.setItem(claveAviso, "visto"); } catch { /* Opcional. */ }
    }, 800);
    return () => {
      window.clearTimeout(espera);
      if (aviso.open) aviso.close();
    };
  }, []);

  return (
    <dialog ref={dialogo} className="aviso-recenso" aria-labelledby="titulo-aviso-recenso" aria-describedby="descripcion-aviso-recenso"
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="aviso-recenso-contenido">
        <div className="aviso-recenso-foto" aria-hidden="true" />
        <button type="button" className="aviso-recenso-cerrar" aria-label="Cerrar aviso de recenso"
          onClick={() => dialogo.current?.close()}><span aria-hidden="true">×</span></button>
        <div className="aviso-recenso-texto">
          <h2 id="titulo-aviso-recenso">¿Ya perteneces a Apertesuforaven?</h2>
          <p id="descripcion-aviso-recenso">Haz tu recenso ahora y disfruta de todos los beneficios de nuestra plataforma.</p>
          <Link href="/registro/recenso" className="aviso-recenso-enlace" onNavigate={() => dialogo.current?.close()}>
            Haz clic aquí y comienza tu registro
          </Link>
        </div>
      </div>
    </dialog>
  );
}
