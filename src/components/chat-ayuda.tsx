"use client";

import { useEffect, useRef, useState } from "react";

type Mensaje = { role: "user" | "assistant"; content: string };

const SALUDO: Mensaje = {
  role: "assistant",
  content:
    "¡Hola! Soy el asistente de APERTESUFORAVEN. Puedo ayudarte con el censo gremial, buscar socios registrados o contarte sobre las seccionales. ¿En qué te ayudo?",
};

export function ChatAyuda() {
  const [montado, setMontado] = useState(false);
  const [oculto, setOculto] = useState(true);
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([SALUDO]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);

  // Oculto en el panel privado y el login; se decide al montar (sin usePathname para no exigir Suspense).
  useEffect(() => {
    const ruta = window.location.pathname;
    setOculto(ruta.startsWith("/panel") || ruta === "/login");
    setMontado(true);
  }, []);

  if (!montado || oculto) return null;

  useEffect(() => {
    if (abierto) {
      lista.current?.scrollTo({ top: lista.current.scrollHeight });
      requestAnimationFrame(() => campo.current?.focus());
    }
  }, [abierto, mensajes]);

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    const consulta = texto.trim();
    if (!consulta || enviando) return;
    const historial = [...mensajes, { role: "user" as const, content: consulta }];
    setMensajes(historial);
    setTexto("");
    setEnviando(true);
    try {
      const respuesta = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensajes: historial.slice(-10) }),
      });
      const datos = await respuesta.json().catch(() => null);
      setMensajes((m) => [
        ...m,
        { role: "assistant", content: respuesta.ok && datos?.respuesta ? datos.respuesta : datos?.error ?? "No pudimos conectar con el asistente. Inténtalo de nuevo." },
      ]);
    } catch {
      setMensajes((m) => [...m, { role: "assistant", content: "Sin conexión con el asistente. Revisa tu internet e inténtalo de nuevo." }]);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      {!abierto && (
        <button
          type="button"
          onClick={() => setAbierto(true)}
          aria-label="Abrir asistente de atención"
          className="accion-tactil fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-forest-800 px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(13,42,30,0.7)] transition hover:bg-forest-950"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.8-.3-4-.9L3 20l1-5.4A8.5 8.5 0 1 1 21 11.5z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Asistente
        </button>
      )}

      {abierto && (
        <section
          aria-label="Asistente de atención de APERTESUFORAVEN"
          className="fixed bottom-4 right-4 z-40 flex max-h-[min(32rem,80vh)] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-rule bg-paper shadow-[0_30px_60px_-20px_rgba(13,42,30,0.55)]"
        >
          <header className="flex items-center justify-between gap-2 bg-forest-950 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">Asistente APERTESUFORAVEN</p>
              <p className="text-[11px] text-forest-100/70">Censo, socios y seccionales</p>
            </div>
            <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar asistente"
              className="rounded-full px-2 py-1 text-lg leading-none text-forest-100/80 transition hover:bg-white/10 hover:text-white">
              ×
            </button>
          </header>

          <div ref={lista} className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
            {mensajes.map((m, i) => (
              <p
                key={i}
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-[13.5px] leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto bg-forest-800 text-white"
                    : "bg-sand text-forest-950"
                }`}
              >
                {m.content}
              </p>
            ))}
            {enviando && (
              <p className="max-w-[85%] rounded-2xl bg-sand px-3.5 py-2 text-[13.5px] text-forest-950/70" role="status">
                Escribiendo…
              </p>
            )}
          </div>

          <form onSubmit={enviar} className="flex items-center gap-2 border-t border-rule px-3 py-2.5">
            <input
              ref={campo}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escribe tu consulta…"
              maxLength={1000}
              disabled={enviando}
              aria-label="Escribe tu consulta al asistente"
              className="min-w-0 flex-1 rounded-full border border-rule bg-background px-3.5 py-2 text-sm outline-none transition focus:border-forest-700 focus:ring-4 focus:ring-forest-200/50"
            />
            <button
              type="submit"
              disabled={enviando || !texto.trim()}
              aria-label="Enviar consulta"
              className="shrink-0 rounded-full bg-forest-800 p-2 text-white transition hover:bg-forest-950 disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
        </section>
      )}
    </>
  );
}
