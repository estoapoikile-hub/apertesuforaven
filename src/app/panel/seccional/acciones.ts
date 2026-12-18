"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { cotizarPago } from "@/lib/registro/pago";
import { registrarPago } from "@/lib/datos/cuotas";
import { obtenerSocio } from "@/lib/datos/socios";

export type PagoEstado = { ok?: boolean; mensaje?: string } | undefined;

export async function registrarPagoCuota(_prev: PagoEstado, formData: FormData): Promise<PagoEstado> {
  const user = await requireRole(["super_admin", "seccional"]);
  const socioId = String(formData.get("socioId") ?? "").trim().slice(0, 40);
  const mes = Number(formData.get("mes"));
  const monto = Number(String(formData.get("monto") ?? "").replace(",", "."));
  if (!socioId || !Number.isInteger(mes) || mes < 1 || mes > 12 || !(monto > 0)) {
    return { mensaje: "Revisa el mes y el monto del pago." };
  }
  try {
    const socio = await obtenerSocio(socioId);
    if (!socio) return { mensaje: "El socio no existe." };
    if (user.rol === "seccional" && socio.seccional !== user.seccional) {
      return { mensaje: "Ese socio no pertenece a tu seccional." };
    }
    const cuota = await cotizarPago(2).catch(() => null);
    if (!cuota || cuota.monto !== monto) return { mensaje: "Actualiza la página para verificar la tasa del BCV del día." };
    await registrarPago({ socioId, mes, montoBs: monto, registradoPor: user.id });
    revalidatePath("/panel/seccional");
    revalidatePath("/panel/admin/contabilidad");
    return { ok: true, mensaje: `Cuota de ${mes}/12 registrada para ${socio.nombre} ${socio.apellido}.` };
  } catch (error) {
    return { mensaje: error instanceof Error ? error.message : "No se pudo registrar el pago." };
  }
}
