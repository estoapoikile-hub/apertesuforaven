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

export type Socio = {
  id: string;
  nombre: string;
  apellido: string;
  seccional: Seccional;
  promocion: number;
  especialidad: string;
  activo: boolean;
  academico: string;
  profesional: string;
  cursos: string[];
  habilidades: string[];
  instituciones: string[];
  disponibilidad: boolean;
  consultorias: boolean;
};
