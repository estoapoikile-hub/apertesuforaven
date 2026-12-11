"use server";

import { buscarSocioPorCedula } from "@/lib/mock-expedientes";

export async function verificarCedula(valor: string) {
  if (typeof valor !== "string" || valor.length > 18) return null;
  return buscarSocioPorCedula(valor);
}
