import "server-only";
import type { Seccional } from "@/lib/types";
import { servicio } from "@/lib/supabase/servicio";
import { SECCIONALES, anioActual, numero } from "./tipos";

export type ResumenIngresos = {
  seccional: Seccional | null;
  cuotasBs: number;
  pagosCuotas: number;
  tasasBs: number;
  ingresosAprobados: number;
  totalBs: number;
};

/** Ingresos del año por seccional: cuotas mensuales + tasas de nuevo ingreso (USD 5). */
export async function ingresosPorSeccional(opciones: { anio?: number } = {}): Promise<ResumenIngresos[]> {
  const anio = opciones.anio ?? anioActual();

  const [cuotas, tasas] = await Promise.all([
    servicio()
      .from("cuotas")
      .select("monto_bs, socio_id, socios!inner(seccional)")
      .eq("anio", anio),
    servicio()
      .from("solicitudes_registro")
      .select("monto_bs, socios!inner(seccional)")
      .eq("tipo", "nuevo-ingreso")
      .eq("estado_pago", "aprobado")
      .not("monto_bs", "is", null),
  ]);

  const porSeccional = new Map<Seccional, ResumenIngresos>();
  const resumen = (seccional: Seccional | null): ResumenIngresos => {
    const clave = seccional ?? ("Capital" as Seccional);
    if (!porSeccional.has(clave)) {
      porSeccional.set(clave, {
        seccional: clave, cuotasBs: 0, pagosCuotas: 0, tasasBs: 0, ingresosAprobados: 0, totalBs: 0,
      });
    }
    return porSeccional.get(clave)!;
  };

  for (const fila of (cuotas.data ?? []) as unknown as { monto_bs: string; socios: { seccional: Seccional } }[]) {
    const item = resumen(fila.socios.seccional);
    item.cuotasBs += numero(fila.monto_bs);
    item.pagosCuotas += 1;
  }
  for (const fila of (tasas.data ?? []) as unknown as { monto_bs: string | null; socios: { seccional: Seccional } }[]) {
    const item = resumen(fila.socios.seccional);
    item.tasasBs += numero(fila.monto_bs);
    item.ingresosAprobados += 1;
  }

  const lista = SECCIONALES.map((s) => {
    const item = porSeccional.get(s);
    return item ?? {
      seccional: s, cuotasBs: 0, pagosCuotas: 0, tasasBs: 0, ingresosAprobados: 0, totalBs: 0,
    };
  });
  for (const item of lista) item.totalBs = item.cuotasBs + item.tasasBs;
  return lista;
}

export function totalNacional(lista: ResumenIngresos[]): ResumenIngresos {
  return lista.reduce(
    (acum, item) => ({
      seccional: null,
      cuotasBs: acum.cuotasBs + item.cuotasBs,
      pagosCuotas: acum.pagosCuotas + item.pagosCuotas,
      tasasBs: acum.tasasBs + item.tasasBs,
      ingresosAprobados: acum.ingresosAprobados + item.ingresosAprobados,
      totalBs: acum.totalBs + item.totalBs,
    }),
    { seccional: null, cuotasBs: 0, pagosCuotas: 0, tasasBs: 0, ingresosAprobados: 0, totalBs: 0 },
  );
}

/** Bolívares de cuotas cobrados por mes en el año; opcionalmente de una seccional. */
export async function cuotasPorMes(opciones: { anio?: number; seccional?: Seccional } = {}): Promise<number[]> {
  const anio = opciones.anio ?? anioActual();
  let consulta = servicio()
    .from("cuotas")
    .select("mes, monto_bs, socios!inner(seccional)")
    .eq("anio", anio);
  if (opciones.seccional) consulta = consulta.eq("socios.seccional", opciones.seccional);
  const { data, error } = await consulta;
  if (error) return new Array(12).fill(0);
  const meses = new Array(12).fill(0) as number[];
  for (const fila of (data ?? []) as unknown as { mes: number; monto_bs: string }[]) {
    meses[fila.mes - 1] += numero(fila.monto_bs);
  }
  return meses;
}
