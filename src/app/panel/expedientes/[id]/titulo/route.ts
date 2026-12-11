import { tituloDeMuestra } from "@/lib/documentos-demo/titulo";
import { getCurrentUser } from "@/lib/auth/session";
import { expedienteAutorizado } from "@/lib/mock-expedientes";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await params;
  const headers = { "Cache-Control": "private, no-store" };
  const expediente = user && expedienteAutorizado(user, id);
  if (!expediente) return new Response(null, { status: 404, headers });
  const pdf = tituloDeMuestra(expediente);
  return new Response(new Uint8Array(pdf), {
    headers: {
      ...headers,
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="titulo-muestra-${id}.pdf"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
