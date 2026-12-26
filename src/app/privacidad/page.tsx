import Link from "next/link";

export const metadata = { title: "Aviso de privacidad | APERTESUFORAVEN" };

export default function Informacion() {
  return (
    <article className="mx-auto max-w-3xl px-6 py-16 leading-relaxed text-forest-950">
      <Link href="/" className="inline-block py-2 text-sm font-semibold hover:underline">← APERTESUFORAVEN</Link>
      <h1 className="mt-6 text-4xl font-semibold">Aviso de privacidad</h1>
      <p className="mt-3 text-sm">Actualizado el 26 de diciembre de 2026</p>
      <h2 className="mt-9 text-xl font-semibold">Censo y afiliación</h2>
      <p className="mt-3">La Asociación utiliza tus datos de identidad, edad, ubicación, contacto, trayectoria y copia del título para revisar tu solicitud, actualizar el padrón y comunicarse contigo. Los registros se gestionan con Supabase.</p>
      <h2 className="mt-9 text-xl font-semibold">Directorio público</h2>
      <p className="mt-3">Puedes consultar nombres, número de socio, especialidad, promoción, seccional y estado de afiliación. El buscador permite verificar una cédula completa. Si hay un error en tu perfil, solicita su revisión.</p>
      <h2 className="mt-9 text-xl font-semibold">Consultas y solicitudes</h2>
      <p className="mt-3">El asistente envía tus mensajes a DeepSeek para responder. El sitio usa temporalmente la dirección IP para limitar consultas. Evita enviar documentos por el chat. Para consultar, corregir o solicitar el retiro de datos, escribe a la Asociación e indica el registro afectado sin adjuntar tu cédula.</p>
      <a className="mt-8 inline-block max-w-full break-words rounded-lg bg-black/10 px-4 py-3 font-semibold hover:bg-black/15" href="mailto:contacto@apertesuforaven.com">contacto@apertesuforaven.com</a>
    </article>
  );
}
