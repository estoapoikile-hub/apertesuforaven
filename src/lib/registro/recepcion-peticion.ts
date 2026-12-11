import "server-only";
import { ipAddress } from "@vercel/functions";

export class ErrorRegistro extends Error {
  constructor(public status: number, mensaje: string) {
    super(mensaje);
  }
}

const intentos = new Map<string, { cantidad: number; hasta: number }>();

export function comprobarPeticion(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    const interna = new URL(request.url);
    const host = request.headers.get("host") || interna.host;
    const protocolo = process.env.VERCEL && request.headers.get("x-forwarded-proto") === "https" ? "https:" : interna.protocol;
    const esperada = new URL(`${protocolo}//${host}`);
    if (!["https:", "http:"].includes(esperada.protocol) || origin !== esperada.origin) {
      throw new ErrorRegistro(403, "Envía la solicitud desde la página de registro.");
    }
  }
  if (!process.env.VERCEL) return;
  const ip = ipAddress(request);
  if (!ip) return;
  const ahora = Date.now();
  const previos = intentos.get(ip);
  if (previos && previos.hasta > ahora) {
    if (previos.cantidad >= 30) throw new ErrorRegistro(429, "Has realizado varios envíos. Vuelve a intentarlo en diez minutos.");
    previos.cantidad++;
    return;
  }
  if (intentos.size >= 10000) {
    for (const [direccion, entrada] of intentos) {
      if (entrada.hasta <= ahora) intentos.delete(direccion);
    }
  }
  if (intentos.size < 10000 || previos) intentos.set(ip, { cantidad: 1, hasta: ahora + 600000 });
}

export async function leerCuerpoLimitado(request: Request, limite: number, mensaje = "La solicitud supera el tamaño permitido.") {
  if (!request.body) throw new ErrorRegistro(400, "La solicitud está vacía.");
  const demasiadoGrande = () => new ErrorRegistro(413, mensaje);
  if (Number(request.headers.get("content-length")) > limite) throw demasiadoGrande();
  const reader = request.body.getReader();
  const partes: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limite) {
        await reader.cancel();
        throw demasiadoGrande();
      }
      partes.push(value);
    }
    return Buffer.concat(partes);
  } catch (error) {
    if (error instanceof ErrorRegistro) throw error;
    throw new ErrorRegistro(400, "No pudimos leer la solicitud. Intenta enviarla otra vez.");
  } finally {
    reader.releaseLock();
  }
}
