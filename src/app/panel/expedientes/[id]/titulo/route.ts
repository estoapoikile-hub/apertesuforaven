import { getCurrentUser } from "@/lib/auth/session";
import { expedienteAutorizado, obtenerSocio } from "@/lib/datos/socios";
import { servicio } from "@/lib/supabase/servicio";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await params;
  const headers = { "Cache-Control": "private, no-store" };
  const socio = user ? await obtenerSocio(id) : null;
  if (!socio || !expedienteAutorizado(user!, socio) || !socio.solicitud_origen) {
    return new Response(null, { status: 404, headers });
  }

  const { data, error } = await servicio()
    .from("solicitudes_registro")
    .select("titulo, titulo_mime")
    .eq("id", socio.solicitud_origen)
    .maybeSingle();
  if (error || !data?.titulo) return new Response(null, { status: 404, headers });

  const hexadecimal = typeof data.titulo === "string" ? data.titulo.replace(/^\\x/, "") : null;
  const pdf = hexadecimal ? Buffer.from(hexadecimal, "hex") : null;
  if (!pdf) return new Response(null, { status: 404, headers });

  const mime = data.titulo_mime === "image/jpeg" || data.titulo_mime === "image/png" ? data.titulo_mime : "application/pdf";
  const extension = mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "pdf";
  return new Response(new Uint8Array(pdf), {
    headers: {
      ...headers,
      "Content-Type": mime,
      "Content-Disposition": `attachment; filename="titulo-${socio.numero_socio}.${extension}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
