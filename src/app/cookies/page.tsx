import Link from "next/link";

export const metadata = { title: "Cookies y almacenamiento | APERTESUFORAVEN" };

export default function Informacion() {
  return (
    <article className="mx-auto max-w-3xl px-6 py-16 leading-relaxed text-forest-950">
      <Link href="/" className="inline-block py-2 text-sm font-semibold hover:underline">← APERTESUFORAVEN</Link>
      <h1 className="mt-6 text-4xl font-semibold">Cookies y almacenamiento</h1>
      <p className="mt-3 text-sm">Actualizado el 26 de diciembre de 2026</p>
      <h2 className="mt-9 text-xl font-semibold">Acceso al panel</h2>
      <p className="mt-3">La cookie apf_session permite mantener la sesión hasta ocho horas. Al cerrar sesión se elimina. Si la bloqueas, el panel puede pedirte que vuelvas a entrar.</p>
      <h2 className="mt-9 text-xl font-semibold">Durante el registro</h2>
      <p className="mt-3">La pestaña puede recordar el aviso de recenso y el recibo de tu solicitud mediante sessionStorage. Guarda tu referencia antes de cerrar la pestaña o borrar los datos del sitio.</p>
      <h2 className="mt-9 text-xl font-semibold">Tus preferencias</h2>
      <p className="mt-3">Puedes revisar y borrar las cookies y el almacenamiento desde la configuración de privacidad de tu navegador. Esto no elimina una solicitud enviada.</p>
      <a className="mt-8 inline-block max-w-full break-words rounded-lg bg-black/10 px-4 py-3 font-semibold hover:bg-black/15" href="mailto:contacto@apertesuforaven.com">contacto@apertesuforaven.com</a>
    </article>
  );
}
