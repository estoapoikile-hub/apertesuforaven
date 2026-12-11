import { metric } from "@vercel/functions";
import { ErrorRegistro, leerFormulario, validarSolicitud } from "@/lib/registro/recepcion";
import { guardarSolicitud } from "@/lib/registro/recepcion-almacen";
import { comprobarPeticion } from "@/lib/registro/recepcion-peticion";

export async function POST(request: Request) {
  const inicio = performance.now();
  let outcome = "error";
  const headers = { "Cache-Control": "no-store" };
  try {
    comprobarPeticion(request);
    const solicitud = await validarSolicitud(await leerFormulario(request));
    const referencia = await guardarSolicitud(solicitud);
    outcome = "guardada";
    return Response.json({ referencia }, { status: 201, headers });
  } catch (error) {
    const conocido = error instanceof ErrorRegistro;
    const status = conocido ? error.status : 503;
    outcome = status < 500 ? "rechazada" : "indisponible";
    const mensaje = conocido ? error.message : "No pudimos guardar la solicitud. Puedes volver a enviarla.";
    return Response.json({ error: mensaje }, { status, headers });
  } finally {
    metric("registro.solicitudes", 1, { outcome });
    metric("registro.duracion_ms", Math.round(performance.now() - inicio), { outcome });
  }
}
