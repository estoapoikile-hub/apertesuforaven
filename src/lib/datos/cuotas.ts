import "server-only";
import type { Seccional } from "@/lib/types";
import { servicio } from "@/lib/supabase/servicio";
import { anioActual, MESES, numero, type FilaCuota, type FilaSocio } from "./tipos";

/** Cuota mensual por defecto, en bolívares. El registro permite ajustarla. */
export const CUOTA_MENSUAL_BS = 50;

export async function registrarPago(datos: {
  socioId: string;
  anio?: number;
  mes: number;
  montoBs: number;
  registradoPor: string;
}) {
  const anio = datos.anio ?? anioActual();
  const { error } = await servicio().from("cuotas").insert({
    socio_id: datos.socioId,
    anio,
    mes: datos.mes,
    monto_bs: datos.montoBs,
    registrado_por: datos.registradoPor,
  });
  if (error) {
    if (error.code === "23505") throw new Error("Ese mes ya está registrado como pagado para este socio.");
    throw new Error("No se pudo registrar el pago.");
  }
}

export async function cuotasDelAnio(socioId: string, anio = anioActual()): Promise<FilaCuota[]> {
  const { data, error } = await servicio()
    .from("cuotas")
    .select("*")
    .eq("socio_id", socioId)
    .eq("anio", anio)
    .order("mes");
  if (error) throw new Error("No se pudieron consultar las cuotas.");
  return (data ?? []) as FilaCuota[];
}

export type EstadoCuotasSocio = { mesesPagados: number[]; solvente: boolean };

export async function estadoCuotas(socioId: string, anio = anioActual()): Promise<EstadoCuotasSocio> {
  const filas = await cuotasDelAnio(socioId, anio);
  const mesesPagados = filas.map((f) => f.mes);
  return { mesesPagados, solvente: mesesPagados.length === 12 };
}

/** Matriz socio × meses del año. `solvente` = los 12 meses pagados. */
export async function matrizCuotas(opciones: { anio?: number; seccional?: Seccional } = {}) {
  const anio = opciones.anio ?? anioActual();
  let socios = await listarSociosParaCuotas(opciones);
  const { data, error } = await servicio()
    .from("cuotas")
    .select("socio_id, mes, monto_bs, pagado_en")
    .eq("anio", anio);
  if (error) throw new Error("No se pudieron consultar las cuotas.");
  const porSocio = new Map<string, FilaCuota[]>();
  for (const fila of (data ?? []) as FilaCuota[]) {
    const lista = porSocio.get(fila.socio_id) ?? [];
    lista.push(fila);
    porSocio.set(fila.socio_id, lista);
  }
  return socios.map((s) => {
    const filas = porSocio.get(s.id) ?? [];
    const meses = filas.map((f) => f.mes).sort((a, b) => a - b);
    const totalBs = filas.reduce((suma, f) => suma + numero(f.monto_bs), 0);
    return { socio: s, mesesPagados: meses, totalBs, solvente: meses.length === MESES.length };
  });
}

async function listarSociosParaCuotas(opciones: { seccional?: Seccional }) {
  const { listarSocios } = await import("./socios");
  return listarSocios({ seccional: opciones.seccional });
}
