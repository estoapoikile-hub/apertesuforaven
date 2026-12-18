"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { aprobarSolicitud, rechazarSolicitud } from "@/lib/datos/solicitudes";
import { altaSocio } from "@/lib/datos/socios";
import { crearCuentaSocio, asignarPresidente } from "@/lib/datos/usuarios";
import { publicarComunicado } from "@/lib/datos/comunicados";
import { numero, SECCIONALES } from "@/lib/datos/tipos";
import type { Seccional } from "@/lib/types";

export type AccionEstado = {
  ok?: boolean;
  mensaje?: string;
  credencial?: { correo: string; claveTemporal: string };
} | undefined;

function texto(formData: FormData, campo: string, maximo = 200) {
  return String(formData.get(campo) ?? "").trim().slice(0, maximo);
}

function seccionalValida(valor: string): Seccional | null {
  return (SECCIONALES as string[]).includes(valor) ? (valor as Seccional) : null;
}

export async function aprobarIngreso(_prev: AccionEstado, formData: FormData): Promise<AccionEstado> {
  const user = await requireRole("super_admin");
  const id = texto(formData, "solicitudId", 40);
  const seccional = seccionalValida(texto(formData, "seccional", 40));
  const monto = numero(texto(formData, "monto", 20));
  if (!id || !seccional || monto < 0) return { mensaje: "Revisa la seccional y el importe aprobado." };
  try {
    const resultado = await aprobarSolicitud({
      id,
      seccional,
      montoBs: monto,
      aprobadaPor: user.id,
      promocion: Number(texto(formData, "promocion", 4)) || null,
      especialidad: texto(formData, "especialidad", 120) || null,
    });
    revalidatePath("/panel/admin");
    return resultado
      ? {
          ok: true,
          mensaje: "Ingreso aprobado: socio y cuenta creados.",
          credencial: { correo: resultado.correo, claveTemporal: resultado.claveTemporal },
        }
      : { ok: true, mensaje: "Pago aprobado." };
  } catch (error) {
    return { mensaje: error instanceof Error ? error.message : "No se pudo aprobar la solicitud." };
  }
}

export async function rechazarIngreso(_prev: AccionEstado, formData: FormData): Promise<AccionEstado> {
  const user = await requireRole("super_admin");
  const id = texto(formData, "solicitudId", 40);
  if (!id) return { mensaje: "Falta identificar la solicitud." };
  try {
    await rechazarSolicitud(id, user.id);
    revalidatePath("/panel/admin");
    return { ok: true, mensaje: "Solicitud rechazada. Queda registrada como revisada." };
  } catch (error) {
    return { mensaje: error instanceof Error ? error.message : "No se pudo rechazar la solicitud." };
  }
}

export async function darAltaSocio(_prev: AccionEstado, formData: FormData): Promise<AccionEstado> {
  await requireRole("super_admin");
  const nombre = texto(formData, "nombre", 120);
  const apellido = texto(formData, "apellido", 120);
  const cedula = texto(formData, "cedula", 16).toUpperCase();
  const correo = texto(formData, "correo", 254).toLowerCase();
  const telefono = texto(formData, "telefono", 40);
  const seccional = seccionalValida(texto(formData, "seccional", 40));
  const promocion = Number(texto(formData, "promocion", 4)) || null;
  const especialidad = texto(formData, "especialidad", 120) || null;
  if (!nombre || !apellido || !cedula || !correo || !telefono || !seccional) {
    return { mensaje: "Completa nombre, apellido, cédula, correo, teléfono y seccional." };
  }
  if (!/^[VE]-\d{1,9}$/.test(cedula)) return { mensaje: "La cédula debe tener el formato V-12345678 o E-12345678." };
  try {
    const socio = await altaSocio({ nombre, apellido, cedula, correo, telefono, seccional, promocion, especialidad });
    const credencial = await crearCuentaSocio(socio);
    revalidatePath("/panel/admin/socios");
    if (!credencial.claveTemporal) {
      return { ok: true, mensaje: `Socio registrado. Su cuenta ya existía con el correo ${credencial.correo}.` };
    }
    return {
      ok: true,
      mensaje: `Socio ${socio.numero_socio} registrado.`,
      credencial,
    };
  } catch (error) {
    return { mensaje: error instanceof Error ? error.message : "No se pudo registrar al socio." };
  }
}

export async function nombrarPresidente(_prev: AccionEstado, formData: FormData): Promise<AccionEstado> {
  await requireRole("super_admin");
  const seccional = seccionalValida(texto(formData, "seccional", 40));
  const socioId = texto(formData, "socioId", 40);
  if (!seccional || !socioId) return { mensaje: "Elige la seccional y el socio que la presidirá." };
  try {
    const resultado = await asignarPresidente(seccional, socioId);
    revalidatePath("/panel/admin/seccionales");
    if (!resultado.claveTemporal) {
      return { ok: true, mensaje: `${resultado.correo} asume la presidencia seccional de ${seccional} con su cuenta actual.` };
    }
    return {
      ok: true,
      mensaje: `Presidencia de ${seccional} asignada. Cuenta creada para ${resultado.correo}.`,
      credencial: resultado,
    };
  } catch (error) {
    return { mensaje: error instanceof Error ? error.message : "No se pudo asignar la presidencia." };
  }
}

export async function nuevoComunicado(_prev: AccionEstado, formData: FormData): Promise<AccionEstado> {
  const user = await requireRole("super_admin");
  const titulo = texto(formData, "titulo", 160);
  const cuerpo = texto(formData, "cuerpo", 3000);
  const alcance = texto(formData, "alcance", 20) === "seccional" ? "seccional" : "nacional";
  const seccional = seccionalValida(texto(formData, "seccional", 40));
  if (!titulo || !cuerpo) return { mensaje: "Escribe el título y el cuerpo del comunicado." };
  if (alcance === "seccional" && !seccional) return { mensaje: "Indica a qué seccional va dirigido." };
  try {
    const id = texto(formData, "id", 40);
    await publicarComunicado({ id, titulo, cuerpo, alcance, seccional, creadoPor: user.id });
    revalidatePath("/panel/admin");
    revalidatePath("/panel/seccional");
    return { ok: true, mensaje: id ? "Comunicado actualizado." : "Comunicado publicado." };
  } catch (error) {
    return { mensaje: error instanceof Error ? error.message : "No se pudo publicar el comunicado." };
  }
}
