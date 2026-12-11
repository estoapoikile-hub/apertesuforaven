import "server-only";
import type { ExpedienteDemo } from "../mock-expedientes";

// Las fuentes estándar del PDF usan WinAnsi. El texto de estos perfiles de
// ejemplo está dentro de Latin-1 y se escribe en hexadecimal como datos.
export function tituloDeMuestra(socio: ExpedienteDemo) {
  function linea(texto: string, y: number, tamano = 13) {
    const hex = Buffer.from(texto, "latin1").toString("hex");
    return `BT /F1 ${tamano} Tf 60 ${y} Td <${hex}> Tj ET`;
  }
  const contenido = [
    "0.07 0.22 0.17 rg",
    linea("APERTESUFORAVEN", 756, 15),
    linea("MUESTRA · Sin validez académica", 695, 23),
    linea("Copia del título de ejemplo", 657, 16),
    linea(`Nombre: ${socio.nombre} ${socio.apellido}`, 576),
    linea(`Número de ficha: ${socio.id}`, 545),
    linea(`Promoción: ${socio.promocion}`, 514),
    linea(`Especialidad: ${socio.especialidad}`, 483),
    linea(`Seccional: ${socio.seccional}`, 452),
    linea("Documento ficticio preparado para probar el registro profesional.", 363, 12),
  ].join("\n");
  const objetos = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    `<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const posiciones: number[] = [];
  for (const [indice, objeto] of objetos.entries()) {
    posiciones.push(pdf.length);
    pdf += `${indice + 1} 0 obj\n${objeto}\nendobj\n`;
  }
  const inicioIndice = pdf.length;
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`;
  for (const posicion of posiciones) pdf += `${String(posicion).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${inicioIndice}\n%%EOF\n`;
  return Buffer.from(pdf, "ascii");
}
