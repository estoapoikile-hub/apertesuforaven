import "server-only";
import type { Seccional, Socio } from "./types";

const seccionales: Seccional[] = [
  "Mérida",
  "Zulia",
  "Táchira",
  "Trujillo",
  "Barinas",
  "Portuguesa",
  "Bolívar",
  "Amazonas",
  "Monagas",
  "Capital",
];

const nombres = [
  "Carlos", "María", "José", "Ana", "Pedro", "Luisa", "Rafael", "Elena",
  "Francisco", "Carmen", "Jesús", "Rosa", "Luis", "Isabel", "Miguel",
  "Teresa", "Antonio", "Gloria", "Juan", "Patricia", "Andrés", "Sofía",
  "Ricardo", "Lucía", "Víctor", "Natalia", "Oscar", "Gabriela", "Hugo", "Marta",
];

const apellidos = [
  "González", "Rodríguez", "Pérez", "Rojas", "Sánchez", "Hernández", "Díaz",
  "Suárez", "Mendoza", "Ramírez", "Castillo", "Araujo", "Guerrero", "Briceño",
  "Molina", "Peña", "Torres", "Contreras", "Parra", "Dávila",
];

const areas = [
  { nombre: "Manejo forestal", formacion: "ordenación de bosques", trabajo: "Elabora planes de aprovechamiento y comprueba en campo el estado de las parcelas.", cursos: ["Planificación de cortas", "Auditoría de manejo forestal"], habilidades: ["Parcelas permanentes", "Interpretación de mapas", "Informes técnicos"] },
  { nombre: "Industria de la madera", formacion: "tecnología de la madera", trabajo: "Evalúa trozas, controla la humedad y documenta el rendimiento de los procesos de aserrío.", cursos: ["Secado de madera", "Clasificación visual de piezas"], habilidades: ["Control de calidad", "Cubicación", "Trazabilidad"] },
  { nombre: "Conservación de cuencas", formacion: "conservación de suelos y aguas", trabajo: "Realiza recorridos de microcuencas y diseña medidas de restauración de riberas.", cursos: ["Hidrología aplicada", "Restauración de riberas"], habilidades: ["Aforos", "Cartografía de cuencas", "Muestreo de suelos"] },
  { nombre: "Agroforestería", formacion: "sistemas agroforestales", trabajo: "Acompaña a productores en la selección de árboles de sombra y el seguimiento de cultivos asociados.", cursos: ["Diseño agroforestal", "Propagación en vivero"], habilidades: ["Diseño de parcelas", "Manejo de sombra", "Extensión rural"] },
  { nombre: "Silvicultura tropical", formacion: "silvicultura de especies tropicales", trabajo: "Organiza la producción de plántulas y el seguimiento de la supervivencia en plantaciones.", cursos: ["Semillas forestales", "Tratamientos silvícolas"], habilidades: ["Viveros", "Poda", "Monitoreo de plantaciones"] },
  { nombre: "Protección contra incendios", formacion: "prevención de incendios forestales", trabajo: "Cartografía sectores de riesgo y coordina jornadas comunitarias de prevención durante la época seca.", cursos: ["Prevención comunitaria", "Evaluación posincendio"], habilidades: ["Cartografía de riesgo", "Educación ambiental", "Registro de campo"] },
  { nombre: "Inventario forestal", formacion: "medición e inventario forestal", trabajo: "Levanta parcelas de muestreo y procesa mediciones para estimar existencias de madera.", cursos: ["Dasometría aplicada", "SIG para inventarios"], habilidades: ["GPS", "Diseño de muestreo", "Estimación de volumen"] },
  { nombre: "Fauna silvestre", formacion: "gestión de hábitats forestales", trabajo: "Diseña transectos y organiza registros de observación para monitorear especies asociadas al bosque.", cursos: ["Fototrampeo", "Análisis de hábitat"], habilidades: ["Transectos", "Identificación de huellas", "Sistematización de registros"] },
];

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

export function perfilForestal(indice: number, seccional: Seccional, promocion: number) {
  const area = pick(areas, indice * 5 + 3);
  const programas = ["Inventario participativo", "Restauración comunitaria", "Seguimiento de parcelas"];
  const entidad = ["Cooperativa de Servicios Forestales", "Equipo Técnico de Bosques", "Vivero Comunitario"][indice % 3];
  const formacion = promocion < 1997 ? "Peritaje forestal" : "Formación técnica superior forestal";
  return {
    especialidad: area.nombre,
    academico: `${formacion} en Mérida, con énfasis en ${area.formacion}.`,
    profesional: `${area.trabajo} Ha participado en el programa «${pick(programas, indice)}» en la seccional ${seccional}.`,
    cursos: area.cursos,
    habilidades: area.habilidades,
    instituciones: [`${entidad} de ${seccional}`],
    disponibilidad: indice % 4 < 2,
    consultorias: indice % 3 !== 0,
  };
}

export const sociosMock: Socio[] = Array.from({ length: 60 }, (_, i) => {
  const seccional = pick(seccionales, i * 3 + 1);
  const promocion = 1985 + (i % 38);
  return {
    id: `S${(i + 1).toString().padStart(4, "0")}`,
    nombre: pick(nombres, i * 7),
    apellido: pick(apellidos, i * 13 + 2),
    seccional,
    promocion,
    activo: i % 9 !== 0,
    ...perfilForestal(i, seccional, promocion),
  };
});

export const seccionalesDisponibles = seccionales;
