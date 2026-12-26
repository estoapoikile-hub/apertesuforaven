import Link from "next/link";

export const metadata = { title: "Seguridad y reportes | APERTESUFORAVEN" };

export default function Informacion() {
  return (
    <article className="mx-auto max-w-3xl px-6 py-16 leading-relaxed text-forest-950">
      <Link href="/" className="inline-block py-2 text-sm font-semibold hover:underline">← APERTESUFORAVEN</Link>
      <h1 className="mt-6 text-4xl font-semibold">Seguridad y reportes</h1>
      <p className="mt-3 text-sm">Actualizado el 26 de diciembre de 2026</p>
      <h2 className="mt-9 text-xl font-semibold">Protege tu cuenta</h2>
      <p className="mt-3">Cierra la sesión al terminar en un equipo compartido. Conserva en privado tu contraseña y la referencia de la solicitud. Usa el formulario de censo para entregar el título.</p>
      <h2 className="mt-9 text-xl font-semibold">¿Detectaste un problema?</h2>
      <p className="mt-3">Si ves información ajena en tu panel, recibes una solicitud de pago sospechosa o pierdes acceso, deja de usar la sesión y avisa a la Asociación.</p>
      <h2 className="mt-9 text-xl font-semibold">Cómo informar</h2>
      <p className="mt-3">Escribe con el asunto Seguridad. Incluye la ruta de la página, la hora aproximada y lo ocurrido. Omite claves, cédulas, documentos, enlaces de acceso y datos de terceros.</p>
      <a className="mt-8 inline-block max-w-full break-words rounded-lg bg-black/10 px-4 py-3 font-semibold hover:bg-black/15" href="mailto:contacto@apertesuforaven.com">contacto@apertesuforaven.com</a>
    </article>
  );
}
