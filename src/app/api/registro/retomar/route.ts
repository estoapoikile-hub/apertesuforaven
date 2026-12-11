import { ErrorRegistro } from "@/lib/registro/recepcion";
import { retomarSolicitud } from "@/lib/registro/recepcion-almacen";
import { comprobarPeticion, leerCuerpoLimitado } from "@/lib/registro/recepcion-peticion";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    comprobarPeticion(request);
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      throw new ErrorRegistro(400, "Envía la referencia del trámite.");
    }
    const cuerpo = await leerCuerpoLimitado(request, 512);
    let referencia;
    try {
      referencia = JSON.parse(cuerpo.toString("utf8"))?.referencia;
    } catch {
      throw new ErrorRegistro(400, "Revisa la referencia del trámite.");
    }
    if (typeof referencia !== "string" || !/^APF-[A-F0-9]{16}$/i.test(referencia.trim())) {
      throw new ErrorRegistro(400, "La referencia debe comenzar con APF- y contener 16 caracteres después del guion.");
    }
    const solicitud = await retomarSolicitud(referencia.trim().toUpperCase());
    if (!solicitud) throw new ErrorRegistro(404, "No encontramos una solicitud con esa referencia.");
    return Response.json(solicitud, { headers });
  } catch (error) {
    const conocido = error instanceof ErrorRegistro;
    return Response.json({ error: conocido ? error.message : "No pudimos consultar la solicitud. Vuelve a intentarlo." }, {
      status: conocido ? error.status : 503, headers,
    });
  }
}
