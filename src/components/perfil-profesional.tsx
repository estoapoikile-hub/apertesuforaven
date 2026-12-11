import type { PerfilSocio } from "@/lib/types";

export function PerfilProfesional({ perfil }: { perfil: PerfilSocio }) {
  return (
    <div className="mt-7 space-y-6">
      {[
        ["Perfil académico", perfil.academico],
        ["Perfil profesional", perfil.profesional],
      ].map(([nombre, valor]) => valor && <section data-revelar key={nombre}>
        <h2 className="text-xl text-forest-950">{nombre}</h2>
        <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted">{valor}</p>
      </section>)}
      <div className="grid gap-5 sm:grid-cols-2">
        {[
          { nombre: "Títulos y cursos adicionales", valor: perfil.cursos },
          { nombre: "Habilidades", valor: perfil.habilidades },
          { nombre: "Instituciones y empresas", valor: perfil.instituciones },
        ].map(({ nombre, valor }) => valor && <section data-revelar key={nombre}>
          <h2 className="text-lg text-forest-950">{nombre}</h2>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted">{valor}</p>
        </section>)}
      </div>
    </div>
  );
}
