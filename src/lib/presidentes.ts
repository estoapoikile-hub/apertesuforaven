export type Presidente = {
  slug: string;
  nombre: string;
  lugar: string;
  cofundador?: boolean;
  actual?: boolean;
};

/** Orden según la infografía oficial "Presidentes de APERTESUFORAVEN". */
export const presidentes: Presidente[] = [
  { slug: "guevara-regulo", nombre: "Régulo Paulo Guevara", lugar: "Upata, estado Bolívar", cofundador: true },
  { slug: "gonzalez-benjamin", nombre: "Benjamín González", lugar: "Barinitas, estado Barinas" },
  { slug: "orta-eleazar", nombre: "Eleazar R. Orta", lugar: "Upata, estado Bolívar" },
  { slug: "carlos-m-ravago", nombre: "Carlos M. Rávago", lugar: "Guasipatí, estado Bolívar" },
  { slug: "domingo-dalthenay", nombre: "Domingo D'Althenay", lugar: "Maracay, estado Aragua" },
  { slug: "marquez-olavides", nombre: "Olavides Márquez", lugar: "Chiguará, estado Mérida" },
  { slug: "hernandez-jose-aparicio", nombre: "José Aparicio Hernández", lugar: "San Juan, estado Mérida" },
  { slug: "moran-enrique", nombre: "Enrique Morán", lugar: "Pueblo Nuevo, estado Mérida" },
  { slug: "marante-rafael", nombre: "Rafael Marante", lugar: "Valencia, estado Carabobo" },
  { slug: "fernandez-jose", nombre: "Jose Fernande Carmona", lugar: "Chabasquén, estado Portuguesa" },
  { slug: "chirinos-edgar", nombre: "Edgar José Chirinos", lugar: "Cocorote, estado Yaracuy" },
  { slug: "mosquera-yvan", nombre: "Yvan A. Mosquera", lugar: "Carora, estado Lara" },
  { slug: "ramirez-juan", nombre: "Juan B. Ramírez", lugar: "Queniquea, estado Táchira", actual: true },
];

/** Hitos históricos según la infografía oficial de la sede. */
export const hitosHistoria = [
  { anio: "1946", titulo: "Nace la Escuela de Capacitación Forestal", texto: "La institución que formaría a los peritos forestales de Venezuela abre sus puertas." },
  { anio: "1953", titulo: "Adscripción a la Universidad de Los Andes", texto: "La escuela pasa a formar parte de la ULA, en Mérida." },
  { anio: "1958", titulo: "Nace la Asociación en Maracay", texto: "Se funda la Asociación de Peritos Forestales de Venezuela (APERFORVEN), con Régulo Paulo Guevara como primer presidente co-fundador." },
  { anio: "1986", titulo: "Nace APERTESUFORAVEN", texto: "La escuela evoluciona a Escuela Técnica Superior Forestal de la ULA y la asociación se transforma para integrar a los Técnicos Superiores Forestales y Ambientales, adoptando su nombre actual." },
];
