import "server-only";

const calendario = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Caracas",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// El corte diario del proveedor usa el calendario de Caracas y distingue la fecha valor.
const fuente = "https://bcv.today/api/v1/rate.json";

export async function cotizarPago(dolares: 2 | 5 = 5) {
  const respuesta = await fetch(fuente, {
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  });
  if (!respuesta.ok) throw new Error("Fuente BCV no disponible");
  const datos = await respuesta.json();
  const fecha = calendario.format(new Date());
  if (
    datos.date !== fecha ||
    typeof datos.effective_date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(datos.effective_date) ||
    datos.effective_date > fecha ||
    typeof datos.USD !== "number" ||
    datos.USD <= 0 ||
    !/^\d{1,10}(?:\.\d{1,12})?$/.test(String(datos.USD))
  ) throw new Error("Tasa sin vigencia confirmada");

  // Dólares expresados en céntimos de bolívar con un único redondeo decimal.
  const [entero, decimales = ""] = String(datos.USD).split(".");
  const escala = BigInt(10) ** BigInt(decimales.length);
  const centimos = (BigInt(entero + decimales) * BigInt(dolares * 100) + escala / BigInt(2)) / escala;
  return { fecha, fechaValor: datos.effective_date as string, tasa: datos.USD as number, monto: Number(centimos) / 100 };
}

export function cuentaPagoMovil() {
  const banco = process.env.PAGO_MOVIL_BANCO?.trim();
  const identificacion = process.env.PAGO_MOVIL_IDENTIFICACION?.trim().toUpperCase();
  const telefono = process.env.PAGO_MOVIL_TELEFONO?.trim();
  const whatsapp = process.env.PAGO_WHATSAPP?.trim().replace(/[\s()+-]/g, "");
  if (
    !banco || !identificacion || !telefono || !whatsapp ||
    !/^[1-9]\d{7,14}$/.test(whatsapp) ||
    !/^(?:0|\+?58)4\d{9}$/.test(telefono.replace(/[\s()-]/g, "")) ||
    !/^[VEJPGC]-?\d{4,10}(?:-\d)?$/.test(identificacion)
  ) return null;
  return { banco, identificacion, telefono, whatsapp };
}
