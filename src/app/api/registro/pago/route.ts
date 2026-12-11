import { connection } from "next/server";
import { cotizarPago, cuentaPagoMovil } from "@/lib/registro/pago";

export async function GET() {
  await connection();
  const cuenta = cuentaPagoMovil();
  const headers = { "Cache-Control": "private, no-store" };
  if (!cuenta) return Response.json({ pago: null, motivo: "cuenta_pendiente" }, { headers });
  try {
    const cotizacion = await cotizarPago();
    return Response.json({ pago: { ...cuenta, ...cotizacion } }, { headers });
  } catch {
    return Response.json({ pago: null, motivo: "tasa_no_disponible" }, { headers, status: 503 });
  }
}
