import Link from "next/link";

export const metadata = { title: "Términos de uso | APERTESUFORAVEN" };

export default function Informacion() {
  return (
    <article className="mx-auto max-w-3xl px-6 py-16 leading-relaxed text-forest-950">
      <Link href="/" className="inline-block py-2 text-sm font-semibold hover:underline">← APERTESUFORAVEN</Link>
      <h1 className="mt-6 text-4xl font-semibold">Términos de uso</h1>
      <p className="mt-3 text-sm">Actualizado el 26 de diciembre de 2026</p>
      <h2 className="mt-9 text-xl font-semibold">Participación en el censo</h2>
      <p className="mt-3">Completa la solicitud con información propia y actualizada. Conserva tu referencia para consultar el trámite. El recibo acredita el envío y la Asociación revisa la afiliación.</p>
      <h2 className="mt-9 text-xl font-semibold">Consulta del directorio</h2>
      <p className="mt-3">Utiliza los perfiles para verificar vínculos gremiales. Evita recopilar datos para envíos masivos o suplantar a otros socios. Utiliza únicamente la cuenta y las funciones que te hayan asignado.</p>
      <h2 className="mt-9 text-xl font-semibold">Atención gremial</h2>
      <p className="mt-3">Confirma trámites, cuotas y decisiones de afiliación con tu seccional. El asistente ofrece orientación general.</p>
      <a className="mt-8 inline-block max-w-full break-words rounded-lg bg-black/10 px-4 py-3 font-semibold hover:bg-black/15" href="mailto:contacto@apertesuforaven.com">contacto@apertesuforaven.com</a>
    </article>
  );
}
