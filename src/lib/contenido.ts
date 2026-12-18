export const secciones = {
  oferta: "Oportunidades laborales",
  evento: "Eventos de socios",
  convocatoria: "Convocatorias seccionales",
  acta: "Actas seccionales",
};
export type Categoria = keyof typeof secciones;
export type Publicacion = {
  id: string;
  titulo: string;
  categoria: Categoria;
  visible: boolean;
  fecha?: string;
  lugar?: string;
  tipo?: string;
  detalle?: string;
  enlace?: string;
};
