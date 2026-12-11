import "server-only";

import { demoUsers } from "./auth/demo-users";
import type { Rol, Seccional } from "./types";
import { solicitudesIngreso } from "./mock-panel";
import { perfilForestal, sociosMock } from "./mock-socios";
import type { Socio } from "./types";

type Identidad = Pick<Socio, "id" | "nombre" | "apellido" | "seccional" | "promocion">;

const ciudades: Record<Seccional, string> = {
  Mérida: "Mérida", Zulia: "Maracaibo", Táchira: "San Cristóbal", Trujillo: "Valera",
  Barinas: "Barinas", Portuguesa: "Guanare", Bolívar: "Ciudad Bolívar", Amazonas: "Puerto Ayacucho",
  Monagas: "Maturín", Capital: "Caracas",
};

const origenes = ["Recomendación de un colega", "Jornada profesional de la seccional", "Encuentro de egresados"];
const situaciones = [
  ["ocupado", "Por cuenta propia"],
  ["desocupado", "En búsqueda activa de empleo"],
  ["ocupado", "Contrato a tiempo completo"],
  ["ocupado", "Contrato por proyecto"],
] as const;

function ficha(base: Identidad & ReturnType<typeof perfilForestal>, indice: number, cedula: string, recenso: boolean) {
  const [ocupacion, estatusLaboral] = situaciones[indice % situaciones.length];
  return {
    ...base,
    cedula,
    edad: 2026 - base.promocion + 21 + indice % 5,
    ubicacion: `${ciudades[base.seccional]}, ${base.seccional}, Venezuela`,
    correo: `perfil.${base.id.toLowerCase()}@example.org`,
    telefono: `+58 000 ${String(1000000 + indice)}`,
    ocupacion,
    estatusLaboral,
    tramite: recenso
      ? { tipo: "recenso" as const, numeroSocio: base.id.startsWith("S") ? base.id : `D-${indice}` }
      : { tipo: "nuevo-ingreso" as const, origen: origenes[indice % origenes.length] },
  };
}

const miembros = sociosMock.map((s, indice) => ficha(s, indice, `V-${8000000 + indice * 4213}`, indice % 5 !== 0));

const solicitantes = solicitudesIngreso.map((solicitud, i) => {
  const { id, seccional, promocion } = solicitud;
  const [nombre, apellido] = solicitud.nombre.split(" ");
  const indice = miembros.length + i;
  return ficha(
    { id, nombre, apellido, seccional, promocion, ...perfilForestal(indice, seccional, promocion) },
    indice, solicitud.cedula.replaceAll(".", ""), false,
  );
});

const directivos = demoUsers.filter(u => u.rol !== "socio").map((user, i) => {
  const seccional = user.seccional ?? "Capital";
  const promocion = 1990 + i * 6;
  const [nombre, apellido] = user.nombre.split(" ");
  const indice = miembros.length + solicitantes.length + i;
  const base = { id: user.id, nombre, apellido, seccional, promocion, ...perfilForestal(indice, seccional, promocion) };
  return ficha(base, indice, `V-${9900000 + i}`, true);
});

const expedientes = [...miembros, ...solicitantes, ...directivos];
export type ExpedienteDemo = (typeof expedientes)[number];

export function buscarSocioPorCedula(valor: string) {
  const entrada = valor.toUpperCase().replace(/[.\s-]/g, "");
  if (!/^[VE]?\d{1,9}$/.test(entrada)) return null;
  const cedula = /^[VE]/.test(entrada) ? entrada : "V" + entrada;
  return miembros.find(s => s.cedula.replace("-", "") === cedula)?.id ?? null;
}

type AccesoExpediente = { id: string; rol: Rol; seccional?: Seccional | null; socioId?: string | null };

export function expedienteAutorizado(user: AccesoExpediente, id: string) {
  const s = expedientes.find(f => f.id === id);
  if (!s) return null;
  if (user.rol === "super_admin" || s.id === user.id || (user.rol === "socio" && s.id === user.socioId)
      || (user.rol === "seccional" && s.seccional === user.seccional)) return s;
  return null;
}
