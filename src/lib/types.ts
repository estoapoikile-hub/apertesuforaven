export type Rol = "super_admin" | "seccional" | "socio";

export type Seccional =
  | "Mérida"
  | "Zulia"
  | "Táchira"
  | "Trujillo"
  | "Barinas"
  | "Portuguesa"
  | "Bolívar"
  | "Amazonas"
  | "Monagas"
  | "Capital";

/** Perfil profesional guardado en jsonb (viene del formulario de registro). */
export type PerfilSocio = {
  edad?: number;
  ubicacion?: string;
  graduacion?: number;
  nombrePromocion?: string;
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

export type Socio = {
  id: string;
  numeroSocio: string;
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
};
