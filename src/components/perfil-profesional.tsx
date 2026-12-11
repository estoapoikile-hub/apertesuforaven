import type { Socio } from "@/lib/types";

type Perfil = Pick<Socio, "academico" | "profesional" | "cursos" | "habilidades" | "instituciones">;

export function PerfilProfesional({ socio }: { socio: Perfil }) {
  return (
    <div className="mt-7 space-y-6">
      {[
        ["Perfil académico", socio.academico],
        ["Perfil profesional", socio.profesional],
      ].map(([nombre, valor]) => <section data-revelar key={nombre}>
        <h2 className="text-xl text-forest-950">{nombre}</h2>
        <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted">{valor}</p>
      </section>)}
      <div className="grid gap-5 sm:grid-cols-2">
        {[
          { nombre: "Títulos y cursos adicionales", valores: socio.cursos },
          { nombre: "Habilidades", valores: socio.habilidades },
          { nombre: "Instituciones y empresas", valores: socio.instituciones },
        ].map(({ nombre, valores }) => <section data-revelar key={nombre}>
          <h2 className="text-lg text-forest-950">{nombre}</h2>
          <ul className="mt-1 list-inside list-disc text-sm leading-relaxed text-muted">
            {valores.map(v => <li key={v}>{v}</li>)}
          </ul>
        </section>)}
      </div>
    </div>
  );
}
