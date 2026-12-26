import { nombreAsociacion, telefonosContacto } from "@/lib/asociacion";
import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { Suspense } from "react";
import { Marca } from "@/components/marca";
import { EntradasScroll } from "@/components/entradas-scroll";
import { ChatAyuda } from "@/components/chat-ayuda";
import "./globals.css";
import { openGraph } from "@/lib/open-graph";

const montserrat = localFont({
  src: "./fuentes/Montserrat.woff2",
  variable: "--font-montserrat",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://apertesuforaven.com"),
  openGraph,
  twitter: { card: "summary_large_image", images: openGraph.images },
  title: `APERTESUFORAVEN — ${nombreAsociacion}`,
  description:
    `${nombreAsociacion}. Directorio público, seccionales regionales y acceso para socios.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${montserrat.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <EntradasScroll />
        <header className="sticky top-0 z-30 border-b border-rule bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-2 py-3.5 min-[23rem]:px-4 sm:gap-4">
            <Link href="/" aria-label="APERTESUFORAVEN, inicio">
              <Marca />
            </Link>
            <nav aria-label="Navegación principal" className="flex items-center gap-2 text-[0.9375rem] text-forest-950 sm:gap-4 lg:gap-7">
              <Link href="/registro" className="nav-link hidden md:inline">Registro</Link>
              <Link href="/directorio" className="nav-link hidden md:inline">Directorio</Link>
              <Link href="/seccionales" className="nav-link hidden md:inline">Seccionales</Link>
              <Link href="/nosotros" className="nav-link hidden md:inline">Nosotros</Link>
              <Link href="/blog" className="nav-link">Blog</Link>
              <Link
                href="/login"
                className="accion-tactil inline-flex shrink-0 items-center rounded-md bg-forest-800 px-3 py-2 text-sm font-semibold text-white hover:bg-forest-950 sm:px-4"
              >
                Entrar
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <Suspense fallback={null}>
          <ChatAyuda />
        </Suspense>

        <footer className="mt-24 bg-forest-950 text-forest-100">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <div data-secuencia className="grid gap-10 md:grid-cols-4">
              <div className="md:col-span-2">
                <Marca claro />
                <p className="mt-5 max-w-sm text-sm leading-relaxed text-forest-100/75">
                  {nombreAsociacion}. Egresados de la Escuela Técnica Superior Forestal
                  de la Universidad de Los Andes, en Mérida.
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-gold-500">Plataforma</p>
                <ul className="mt-4 space-y-2 text-sm">
                  <li><Link href="/registro" className="hover:text-white">Censo gremial</Link></li>
                  <li><Link href="/directorio" className="hover:text-white">Directorio público</Link></li>
                  <li><Link href="/seccionales" className="hover:text-white">Seccionales</Link></li>
                  <li><Link href="/presidentes" className="hover:text-white">Presidentes · Archivo parcial en actualización</Link></li>
                  <li><Link href="/nosotros" className="hover:text-white">Nosotros</Link></li>
                  <li><Link href="/blog" className="hover:text-white">Blog forestal</Link></li>
                  <li><Link href="/login" className="hover:text-white">Entrar a mi panel</Link></li>
                </ul>
              </div>

              <div>
                <p className="text-sm font-semibold text-gold-500">Contacto</p>
                <ul className="mt-4 space-y-2 text-sm text-forest-100/80">
                  <li>
                    <a href="mailto:contacto@apertesuforaven.com" className="wrap-anywhere hover:text-white">
                      contacto@apertesuforaven.com
                    </a>
                  </li>
                  {telefonosContacto.map((telefono) => (
                    <li key={telefono}>
                      <a href={`tel:+58${telefono.slice(1).replace(" ", "")}`} className="inline-block py-1 hover:text-white hover:underline">{telefono}</a>
                    </li>
                  ))}
                  <li>ETSUFOR, Universidad de Los Andes</li>
                  <li>Chorros de Milla, Mérida</li>
                </ul>
              </div>
            </div>

            <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-forest-100/60 sm:flex-row sm:justify-between">
              <p>© 2026 APERTESUFORAVEN. Todos los derechos reservados.</p>
              <a
                href="https://nuwa.work"
                className="w-fit shrink-0 underline underline-offset-4 hover:text-white"
              >
                desarrollado por Nuwa
              </a>
              <p>8°37′ N, 71°09′ O</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
