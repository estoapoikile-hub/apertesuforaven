import type { Metadata } from "next";
import { ListaEntradas } from "@/components/lista-entradas";

export const metadata: Metadata = {
  title: "Blog forestal | APERTESUFORAVEN",
  description: "Artículos sobre el trabajo de campo, la conservación de cuencas y la vida gremial de los técnicos forestales en Venezuela.",
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:pt-20">
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-forest-800 pb-6 sm:pb-8">
        <h1 className="text-[clamp(2.8rem,6vw,5rem)] text-forest-950">Blog forestal</h1>
        <p className="max-w-md leading-relaxed text-muted">
          Una edición de prueba sobre el trabajo de campo, el cuidado de las cuencas y la vida del gremio forestal en Venezuela.
        </p>
      </header>

      <ListaEntradas />
    </div>
  );
}
