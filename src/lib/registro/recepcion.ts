import "server-only";
import { createHash } from "node:crypto";

import { ErrorRegistro, leerCuerpoLimitado } from "./recepcion-peticion";

export const MAX_TITULO = 3 * 1024 * 1024;
const MAX_FORMULARIO = MAX_TITULO + 128 * 1024;

export { ErrorRegistro } from "./recepcion-peticion";

export async function leerFormulario(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data\s*;/i.test(contentType) || !request.body) {
    throw new ErrorRegistro(400, "Envía el formulario junto con la copia del título.");
  }
  const cuerpo = await leerCuerpoLimitado(request, MAX_FORMULARIO, "La copia del título debe pesar como máximo 3 MB.");
  try {
    return await new Response(cuerpo, { headers: { "Content-Type": contentType } }).formData();
  } catch {
    throw new ErrorRegistro(400, "No pudimos leer el formulario. Intenta enviarlo otra vez.");
  }
}

function texto(form: FormData, campo: string, etiqueta: string, limite: number, requerido = true) {
  const original = form.get(campo);
  const valor = typeof original === "string" ? original.trim() : "";
  if (requerido && !valor) throw new ErrorRegistro(422, `Completa el campo «${etiqueta}».`);
  if (valor.includes("\0") || valor.length > limite) {
    throw new ErrorRegistro(422, `Revisa el campo «${etiqueta}». El máximo es de ${limite} caracteres.`);
  }
  return valor;
}

function elegir(form: FormData, campo: string, etiqueta: string, opciones: readonly string[]) {
  const valor = form.get(campo);
  if (typeof valor !== "string" || !opciones.includes(valor)) {
    throw new ErrorRegistro(422, `Selecciona una opción en «${etiqueta}».`);
  }
  return valor;
}

function entero(form: FormData, campo: string, etiqueta: string, min: number, max: number) {
  const valor = texto(form, campo, etiqueta, 4);
  if (!/^\d+$/.test(valor) || Number(valor) < min || Number(valor) > max) {
    throw new ErrorRegistro(422, `«${etiqueta}» debe estar entre ${min} y ${max}.`);
  }
  return Number(valor);
}

const firmas = new Map([
  ["application/pdf", Buffer.from("%PDF-")],
  ["image/jpeg", Buffer.from([0xff, 0xd8, 0xff])],
  ["image/png", Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
]);

export async function validarSolicitud(form: FormData) {
  const id = texto(form, "solicitudId", "identificador de solicitud", 36).toLowerCase();
  if (!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(id)) {
    throw new ErrorRegistro(422, "Vuelve a abrir el formulario para iniciar una solicitud.");
  }
  const tipo = elegir(form, "tipo", "tipo de trámite", ["recenso", "nuevo-ingreso"]);
  const nombre = texto(form, "nombre", "nombre y apellido", 160);
  const cedula = texto(form, "cedula", "cédula", 16).toUpperCase();
  if (!/^[VE]-\d{1,9}$/.test(cedula)) throw new ErrorRegistro(422, "Revisa el tipo y el número de cédula.");
  const correo = texto(form, "correo", "correo electrónico", 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) throw new ErrorRegistro(422, "Revisa el correo electrónico.");
  const telefono = texto(form, "telefono", "teléfono", 40);
  if (!/^[+\d\s().-]+$/.test(telefono) || !/^\d{7,15}$/.test(telefono.replace(/\D/g, ""))) {
    throw new ErrorRegistro(422, "Revisa el teléfono de contacto.");
  }
  const anio = Number(new Intl.DateTimeFormat("es-VE", {year: "numeric", timeZone: "America/Caracas"}).format(new Date()));
  const perfil = {
    edad: entero(form, "edad", "edad", 1, 120),
    ubicacion: texto(form, "ubicacion", "ubicación", 240),
    graduacion: entero(form, "graduacion", "año de graduación", 1900, anio),
    nombrePromocion: texto(form, "nombrePromocion", "nombre de la promoción", 160, false),
    academico: texto(form, "academico", "perfil académico", 3000),
    profesional: texto(form, "profesional", "perfil profesional", 3000),
    cursos: texto(form, "cursos", "títulos y cursos adicionales", 3000, false),
    habilidades: texto(form, "habilidades", "habilidades", 3000),
    instituciones: texto(form, "instituciones", "instituciones o empresas", 3000, false),
    ocupacion: elegir(form, "ocupacion", "situación laboral", ["ocupado", "desocupado"]),
    estatusLaboral: texto(form, "estatusLaboral", "estatus laboral", 180),
    disponibilidad: elegir(form, "disponibilidad", "disponibilidad inmediata", ["si", "no"]),
    consultorias: elegir(form, "consultorias", "consultorías o asesorías", ["si", "no"]),
    ...(tipo === "recenso"
      ? { numeroSocio: texto(form, "numeroSocio", "número de socio", 60, false) }
      : { origen: texto(form, "origen", "cómo conociste la asociación", 200, false) }),
  };
  const archivo = form.get("titulo");
  if (!(archivo instanceof File) || !archivo.size) throw new ErrorRegistro(422, "Adjunta una copia de tu título.");
  if (archivo.size > MAX_TITULO) throw new ErrorRegistro(413, "La copia del título debe pesar como máximo 3 MB.");
  const titulo = Buffer.from(await archivo.arrayBuffer());
  const firma = firmas.get(archivo.type);
  if (!firma || !titulo.subarray(0, firma.length).equals(firma)) {
    throw new ErrorRegistro(422, "Adjunta el título en formato PDF, JPG o PNG.");
  }
  const datos = { id, tipo, nombre, cedula, correo, telefono, perfil, titulo_mime: archivo.type };
  const huella = createHash("sha256").update(JSON.stringify(datos)).update(titulo).digest("hex");
  const referencia = "APF-" + id.replaceAll("-", "").slice(-16).toUpperCase();
  return { ...datos, referencia, titulo, huella };
}

export type Solicitud = Awaited<ReturnType<typeof validarSolicitud>>;
