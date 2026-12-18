import { telefonosContacto, nombreAsociacion, objetivoGremial, avisoPresidentes } from "@/lib/asociacion";
import "server-only";
import { listarSocios } from "@/lib/datos/socios";
import { conteoSocios } from "@/lib/datos/socios";
import type { FilaSocio } from "@/lib/datos/tipos";

export type MensajeChat = { role: "user" | "assistant"; content: string };

const ANIO = new Intl.DateTimeFormat("es-VE", { year: "numeric", timeZone: "America/Caracas" }).format(new Date());

const instruccionSistema = [
  `Eres el asistente de atención de APERTESUFORAVEN, la ${nombreAsociacion} (egresados de la Escuela Técnica Superior Forestal de la Universidad de Los Andes, Mérida).`,
  `Respondes SIEMPRE en español, de forma breve, cordial y sin emojis.`,
  `Trámites: el censo gremial está en /registro. El recenso y el nuevo ingreso son gratuitos por ahora. Aún no hay cuenta disponible. La tarifa habitual de inscripción es USD 5 y la cuota mensual de sostenimiento es USD 2, en bolívares a la tasa del BCV del día. El formulario pide una copia del título en PDF, JPG o PNG de hasta 3 MB. Después de guardar un nuevo ingreso se muestra una referencia APF- para consultar la solicitud. No se exige comprobante.`,
  `El directorio público de socios está en /directorio y permite verificar perfiles; las seccionales en /seccionales; la galería de presidentes en /presidentes. Teléfonos solo para consultas: ${telefonosContacto.join(", ")}. Contacto: contacto@apertesuforaven.com.`,
  `Historia oficial: la escuela forestal nació en 1946 como Escuela de Capacitación Forestal y está adscrita a la Universidad de Los Andes (Mérida) desde 1953. La asociación fue fundada en 1958 en Maracay, estado Aragua, como Asociación de Peritos Forestales de Venezuela (APERFORVEN). En 1986, al evolucionar la escuela a Escuela Técnica Superior Forestal de la ULA, la asociación se transformó en la actual APERTESUFORAVEN, integrando a los Técnicos Superiores Forestales y Ambientales. ${objetivoGremial}`,
  `Cuando hables de presidentes, aclara siempre que el archivo es parcial y que se desconoce el total. ${avisoPresidentes} El primero y co-fundador (1958) fue Régulo Paulo Guevara. El presidente actual es Juan B. Ramírez, nacido en Queniquea, estado Táchira. La galería parcial está en /presidentes.`,
  `Para buscar socios o contar cuántos hay, usa SIEMPRE las herramientas disponibles; nunca inventes socios ni sus datos.`,
  `Si piden datos privados de un socio (cédula, correo o teléfono), explica que solo el titular y las directivas autorizadas pueden consultarlos en el panel privado.`,
  `No prometas plazos ni decisiones de tesorería; si algo requiere revisión humana, indica que la Dirección Nacional o la seccional lo revisará.`,
  `Estamos en el año ${ANIO}.`,
].join(" ");

const herramientas = [
  {
    type: "function" as const,
    function: {
      name: "buscar_socios",
      description: "Busca socios registrados por nombre, apellido, número de socio, especialidad o seccional.",
      parameters: {
        type: "object",
        properties: {
          consulta: { type: "string", description: "Nombre, apellido, número (S0001), especialidad o seccional a buscar." },
        },
        required: ["consulta"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "contar_socios",
      description: "Devuelve cuántos socios activos hay registrados en el gremio.",
      parameters: { type: "object", properties: {} },
    },
  },
];

function sinAcentos(texto: string) {
  return texto.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function publico(s: FilaSocio) {
  return {
    numeroSocio: s.numero_socio,
    nombre: s.nombre,
    apellido: s.apellido,
    seccional: s.seccional,
    especialidad: s.especialidad ?? null,
    activo: s.activo,
  };
}

/** Ejecuta una herramienta del asistente. Solo expone datos públicos del directorio. */
async function ejecutarHerramienta(nombre: string, argumentos: Record<string, unknown>): Promise<string> {
  if (nombre === "contar_socios") {
    const total = await conteoSocios().catch(() => null);
    return JSON.stringify({ sociosActivos: total });
  }
  if (nombre === "buscar_socios") {
    const consulta = sinAcentos(String(argumentos.consulta ?? "").trim()).slice(0, 120);
    if (!consulta) return JSON.stringify({ resultados: [], nota: "Consulta vacía." });
    const socios = await listarSocios().catch(() => []);
    const resultados = socios
      .filter((s) => {
        const paja = sinAcentos(`${s.nombre} ${s.apellido} ${s.numero_socio} ${s.especialidad ?? ""} ${s.seccional}`);
        return consulta.split(/\s+/).every((palabra) => paja.includes(palabra));
      })
      .slice(0, 5)
      .map(publico);
    return JSON.stringify({ resultados, totalEncontrados: resultados.length });
  }
  return JSON.stringify({ error: "Herramienta desconocida" });
}

type RespuestaDeepSeek = {
  choices?: { message?: { content?: string | null; tool_calls?: { id: string; function: { name: string; arguments: string } }[] } }[];
};

async function llamarDeepSeek(mensajes: { role: string; content: string | null; tool_calls?: unknown; tool_call_id?: string }[]) {
  const clave = process.env.DEEPSEEK_API_KEY;
  if (!clave) throw new Error("sin_clave");
  const respuesta = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: mensajes,
      tools: herramientas,
      temperature: 0.3,
      max_tokens: 700,
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!respuesta.ok) throw new Error("deepseek_error");
  const datos = (await respuesta.json()) as RespuestaDeepSeek;
  return datos.choices?.[0]?.message ?? {};
}

/** Ciclo del asistente: hasta dos rondas de herramientas antes de responder. */
export async function responder(historial: MensajeChat[]): Promise<string> {
  const mensajes: { role: string; content: string | null; tool_calls?: unknown; tool_call_id?: string }[] = [
    { role: "system", content: instruccionSistema },
    ...historial.map((m) => ({ role: m.role, content: m.content })),
  ];
  for (let ronda = 0; ronda < 2; ronda++) {
    const salida = await llamarDeepSeek(mensajes);
    if (salida.tool_calls?.length) {
      mensajes.push({ role: "assistant", content: salida.content ?? null, tool_calls: salida.tool_calls });
      for (const llamada of salida.tool_calls) {
        let argumentos: Record<string, unknown> = {};
        try { argumentos = JSON.parse(llamada.function.arguments || "{}"); } catch { /* argumentos vacíos */ }
        const resultado = await ejecutarHerramienta(llamada.function.name, argumentos);
        mensajes.push({ role: "tool", tool_call_id: llamada.id, content: resultado });
      }
      continue;
    }
    return (salida.content ?? "").trim() || "No pudimos generar una respuesta. Vuelve a intentarlo.";
  }
  return "La consulta requirió demasiados pasos. Reformúlala más breve e inténtalo otra vez.";
}
