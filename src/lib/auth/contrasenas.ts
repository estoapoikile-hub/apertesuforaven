import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const N = 16384, R = 8, P = 1;

export function hashear(clave: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(clave, salt, 64, { N, r: R, p: P });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verificar(clave: string, guardada: string): boolean {
  const partes = guardada.split("$");
  if (partes.length !== 6 || partes[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = partes;
  const parametros = { N: Number(n), r: Number(r), p: Number(p) };
  if (![parametros.N, parametros.r, parametros.p].every(Number.isInteger)) return false;
  try {
    const esperado = Buffer.from(hashB64, "base64");
    const calculado = scryptSync(clave, Buffer.from(saltB64, "base64"), esperado.length, parametros);
    return esperado.length === calculado.length && timingSafeEqual(esperado, calculado);
  } catch {
    return false;
  }
}

/** Contraseña provisional para cuentas recién creadas; se muestra una sola vez. */
export function generarTemporal() {
  return randomBytes(9).toString("base64url");
}
