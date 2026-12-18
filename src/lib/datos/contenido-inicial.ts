/** Contenido editorial estático del panel: no requiere base de datos todavía. */

export const convocatoriasSeccional = [
  { fecha: "5 dic", titulo: "Asamblea ordinaria de la seccional", lugar: "Sede ULA, Barinas", tipo: "Asamblea" },
  { fecha: "12 dic", titulo: "Jornada de reforestación — Caparo", lugar: "Reserva Forestal de Caparo", tipo: "Campo" },
  { fecha: "16 ene", titulo: "Taller de inventario forestal con drones", lugar: "En línea", tipo: "Formación" },
];

export const actasSeccional = [
  { fecha: "7 nov 2026", titulo: "Acta de asamblea ordinaria · noviembre" },
  { fecha: "3 oct 2026", titulo: "Acta de junta directiva · octubre" },
];

export const oportunidades = [
  { titulo: "Inventario forestal — Reserva de Caparo", lugar: "Barinas", tipo: "Contrato por obra", detalle: "Brigada de 6 meses, experiencia en parcelas permanentes." },
  { titulo: "Perito avaluador de predios rurales", lugar: "Mérida", tipo: "Consultoría", detalle: "Avalúos forestales para litigios de tierras." },
  { titulo: "Asistente técnico de vivero forestal", lugar: "Táchira", tipo: "Empleo fijo", detalle: "Producción de plantas nativas para restauración." },
];

export const eventosSocio = [
  { fecha: "5 dic", titulo: "Asamblea ordinaria seccional", lugar: "Sede ULA, Barinas" },
  { fecha: "12 dic", titulo: "Jornada de reforestación — Caparo", lugar: "Reserva Forestal de Caparo" },
  { fecha: "16 ene", titulo: "Taller de inventario con drones", lugar: "En línea" },
];

export const mesesCuota = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

import type { Publicacion } from "@/lib/contenido";

// Mantener la lectura durante el despliegue previo a la migración.
export const contenidoInicial: Publicacion[] = [
  ...oportunidades.map(item => ({...item, categoria:"oferta" as const})),
  ...eventosSocio.map(item => ({...item, categoria:"evento" as const})),
  ...convocatoriasSeccional.map(item => ({...item, categoria:"convocatoria" as const})),
  ...actasSeccional.map(item => ({...item, categoria:"acta" as const})),
].map((item,index)=>({...item,visible:true,id:String(index)}));
