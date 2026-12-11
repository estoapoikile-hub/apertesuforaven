import { ipAddress } from "@vercel/functions";
import { responder, type MensajeChat } from "@/lib/chat/asistente";

/** Límite simple por IP: 20 mensajes cada 10 minutos. */
const intentos = new Map<string, { cantidad: number; hasta: number }>();
const LIMITE = 20;
const VENTANA = 600000;

function rechazadoPorLimite(ip: string | undefined) {
  if (!ip) return false;
  const ahora = Date.now();
  const previos = intentos.get(ip);
  if (previos && previos.hasta > ahora) {
    if (previos.cantidad >= LIMITE) return true;
    previos.cantidad++;
    return false;
  }
  if (intentos.size >= 10000) {
    for (const [direccion, entrada] of intentos) if (entrada.hasta <= ahora) intentos.delete(direccion);
  }
  if (intentos.size < 10000) intentos.set(ip, { cantidad: 1, hasta: ahora + VENTANA });
  return false;
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const origin = request.headers.get("origin");
  if (origin) {
    const host = request.headers.get("host");
    if (host && origin !== `https://${host}` && origin !== `http://${host}`) {
      return Response.json({ error: "Petición no autorizada." }, { status: 403, headers });
    }
  }
  const ip = process.env.VERCEL ? ipAddress(request) : undefined;
  if (rechazadoPorLimite(ip)) {
    return Response.json({ error: "Has enviado varios mensajes. Vuelve a intentarlo en unos minutos." }, { status: 429, headers });
  }

  const bruto = await request.json().catch(() => null);
  const entradas = Array.isArray((bruto as { mensajes?: unknown })?.mensajes) ? (bruto as { mensajes: unknown[] }).mensajes : null;
  if (!entradas) return Response.json({ error: "Cuerpo inválido." }, { status: 400, headers });
  const historial: MensajeChat[] = entradas
    .filter((m): m is MensajeChat =>
      !!m && typeof m === "object" && ((m as MensajeChat).role === "user" || (m as MensajeChat).role === "assistant")
      && typeof (m as MensajeChat).content === "string" && (m as MensajeChat).content.length > 0)
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  if (historial.length === 0 || historial[historial.length - 1].role !== "user") {
    return Response.json({ error: "Escribe una consulta para el asistente." }, { status: 400, headers });
  }

  if (!process.env.DEEPSEEK_API_KEY) {
    return Response.json({ error: "El asistente no está disponible en este momento." }, { status: 503, headers });
  }

  try {
    const respuesta = await responder(historial);
    return Response.json({ respuesta }, { headers });
  } catch {
    return Response.json({ error: "El asistente no está disponible en este momento. Inténtalo más tarde." }, { status: 503, headers });
  }
}
