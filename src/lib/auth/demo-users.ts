import type { Rol, Seccional } from "@/lib/types";

/** Cuentas de demostración que alimentan expedientes de ejemplo. Se eliminan al migrar los paneles. */
export type DemoUser = {
  id: string;
  email: string;
  password: string;
  rol: Rol;
  nombre: string;
  cargo: string;
  iniciales: string;
  titulo?: string;
  seccional?: Seccional;
  socioId?: string;
};

export const demoUsers: DemoUser[] = [
  {
    id: "u-admin",
    email: "admin@apertesuforaven.com",
    password: "Admin2026!",
    rol: "super_admin",
    nombre: "Ramón Briceño",
    cargo: "Presidente · Dirección Nacional",
    iniciales: "RB",
  },
  {
    id: "u-seccional",
    email: "barinas@apertesuforaven.com",
    password: "Barinas2026!",
    rol: "seccional",
    nombre: "Gloria Contreras",
    cargo: "Presidenta · Seccional Barinas",
    iniciales: "GC",
    seccional: "Barinas",
  },
  {
    id: "u-socio",
    email: "socio@apertesuforaven.com",
    password: "Socio2026!",
    rol: "socio",
    nombre: "Elena Peña",
    cargo: "TSU Forestal · Seccional Barinas",
    iniciales: "EP",
    titulo: "Técnica Superior Forestal",
    seccional: "Barinas",
    socioId: "S0002",
  },
];
