import type { Rol, Seccional } from "@/lib/types";

/** Perfil profesional guardado en jsonb (viene del formulario de registro). */
export type PerfilSocio = {
  edad?: number;
  ubicacion?: string;
  graduacion?: number;
  academico?: string;
  profesional?: string;
  cursos?: string;
  habilidades?: string;
  instituciones?: string;
  ocupacion?: "ocupado" | "desocupado";
  estatusLaboral?: string;
  disponibilidad?: "si" | "no";
  consultorias?: "si" | "no";
};

export type FilaSocio = {
  id: string;
  numero_socio: string;
  solicitud_origen: string | null;
  cedula: string;
  nombre: string;
  apellido: string;
  seccional: Seccional;
  correo: string;
  telefono: string;
  promocion: number | null;
  especialidad: string | null;
  perfil: PerfilSocio;
  activo: boolean;
  creado_en: string;
  actualizado_en: string;
};

export type FilaUsuario = {
  id: string;
  correo: string;
  rol: Rol;
  seccional: Seccional | null;
  socio_id: string | null;
  nombre: string;
  cargo: string | null;
  iniciales: string;
  activo: boolean;
};

export type FilaCuota = {
  id: string;
  socio_id: string;
  anio: number;
  mes: number;
  monto_bs: string;
  pagado_en: string;
  registrado_por: string | null;
};

export type FilaComunicado = {
  id: string;
  titulo: string;
  cuerpo: string;
  alcance: "nacional" | "seccional";
  seccional: Seccional | null;
  creado_por: string | null;
  creado_en: string;
};

export type FilaSolicitud = {
  id: string;
  referencia: string;
  tipo: "recenso" | "nuevo-ingreso";
  nombre: string;
  cedula: string;
  correo: string;
  telefono: string;
  perfil: PerfilSocio;
  estado_pago: "pendiente" | "aprobado" | "rechazado";
  titulo_mime: string;
  monto_bs: string | null;
  creado_en: string;
};

export const SECCIONALES: Seccional[] = [
  "Mérida", "Zulia", "Táchira", "Trujillo", "Barinas",
  "Portuguesa", "Bolívar", "Amazonas", "Monagas", "Capital",
];

export const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export function anioActual() {
  return Number(new Intl.DateTimeFormat("es-VE", { year: "numeric", timeZone: "America/Caracas" }).format(new Date()));
}

export function inicialesDe(nombre: string, apellido: string) {
  const primera = (texto: string) => texto.trim().charAt(0).toUpperCase();
  return ((primera(nombre) + primera(apellido)) || "AP").slice(0, 2);
}

export function numero(monto: string | number | null | undefined): number {
  if (monto === null || monto === undefined) return 0;
  const valor = Number(monto);
  return Number.isFinite(valor) ? valor : 0;
}
