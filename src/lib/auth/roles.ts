import type { Rol, Seccional } from "@/lib/types";

/** Usuario resuelto desde la tabla `usuarios` para la sesión activa. */
export type UsuarioSesion = {
  id: string;
  correo: string;
  rol: Rol;
  nombre: string;
  cargo: string | null;
  iniciales: string;
  seccional: Seccional | null;
  socioId: string | null;
};

export const rolInfo: Record<
  Rol,
  { titulo: string; corto: string; home: string; puede: string[]; noPuede: string[] }
> = {
  super_admin: {
    titulo: "Administración Nacional",
    corto: "Dirección Nacional",
    home: "/panel/admin",
    puede: [
      "Dar de alta socios en cualquier seccional",
      "Aprobar o rechazar las solicitudes de ingreso con su pago",
      "Asignar la presidencia de cada seccional entre socios registrados",
      "Ver la contabilidad de ingresos de todo el gremio",
      "Publicar comunicados oficiales para todo el gremio",
    ],
    noPuede: [],
  },
  seccional: {
    titulo: "Presidencia Seccional",
    corto: "Directiva regional",
    home: "/panel/seccional",
    puede: [
      "Ver y gestionar solo a los socios de su seccional",
      "Registrar los pagos de cuotas de sus socios",
      "Ver las solicitudes de registro de su seccional",
      "Consultar la contabilidad de ingresos de su seccional",
    ],
    noPuede: [
      "Ver socios ni contabilidad de otras seccionales",
      "Aprobar ingresos ni publicar comunicados nacionales",
    ],
  },
  socio: {
    titulo: "Socio",
    corto: "Miembro del gremio",
    home: "/panel/socio",
    puede: [
      "Ver y descargar su carné digital",
      "Consultar su solvencia e historial de cuotas",
      "Ver oportunidades laborales y eventos",
    ],
    noPuede: [
      "Ver datos privados de otros socios",
      "Acceder a la gestión de la seccional o del gremio",
    ],
  },
};
