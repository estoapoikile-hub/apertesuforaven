"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { SECCIONALES, type FilaSocio } from "@/lib/datos/tipos";
import { guardarPerfil, cambiarClave } from "../perfil";

const entrada =
  "mt-1 block w-full min-w-0 rounded-lg border border-rule bg-background px-3 py-3 text-base font-normal text-forest-950 focus:outline-2 focus:outline-forest-700";
const grupo = "grid min-w-0 gap-4 border-t border-rule py-5 sm:grid-cols-2";
const boton =
  "rounded-lg bg-forest-800 px-5 py-3 text-sm font-semibold text-white hover:bg-forest-950 disabled:opacity-60";
const textos = {
  academico: "Formación académica",
  profesional: "Experiencia profesional",
  cursos: "Títulos y cursos adicionales",
  habilidades: "Habilidades",
  instituciones: "Instituciones y empresas",
};

export function Editor({ socio: s, admin }: { socio: FilaSocio; admin: boolean }) {
  const p = s.perfil;
  const [guardando, iniciar] = useTransition();
  const [mensaje, avisar] = useState("");
  const [version, actualizar] = useState(s.actualizado_en);
  const [cambios, editar] = useState(false);
  function campo(
    name: string,
    titulo: string,
    valor: string | number | null | undefined,
    opciones: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) {
    return (
      <label className="min-w-0">
        {titulo}
        <input className={entrada} name={name} defaultValue={valor ?? ""} {...opciones} />
      </label>
    );
  }
  return (
    <details
      id="editar"
      className="mt-5 scroll-mt-24 rounded-xl border border-rule bg-paper open:ring-1 open:ring-forest-200"
      open
    >
      <summary className="cursor-pointer p-5 text-lg font-semibold text-forest-900">
        {admin ? "Editar expediente" : "Editar mi perfil"}
      </summary>
      <form
        className="px-5 pb-5 text-sm font-semibold sm:px-7"
        onChange={() => {
          editar(true);
          avisar("");
        }}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          iniciar(async () => {
            try {
              const resultado = await guardarPerfil(form);
              if (!resultado.version) return avisar(resultado.error ?? "No pudimos guardar.");
              actualizar(resultado.version);
              editar(false);
              avisar("Cambios guardados.");
            } catch {
              avisar("No se pudo confirmar el guardado. Revisa tu conexión y vuelve a intentarlo.");
            }
          });
        }}
      >
        <input type="hidden" name="id" value={s.id} />
        <input type="hidden" name="version" value={version} />
        <fieldset key={version} disabled={guardando} className="min-w-0">
          {admin && (
            <div className={grupo}>
              <h3 className="col-span-full text-lg">Identificación</h3>
              {campo("nombre", "Nombres", s.nombre, { required: true, maxLength: 160 })}
              {campo("apellido", "Apellidos", s.apellido, { required: true, maxLength: 160 })}
              {campo("cedula", "Cédula", s.cedula, {
                required: true,
                pattern: "[VvEe]-[0-9]{1,9}",
                title: "Ejemplo V-12345678",
              })}
              <label>
                Seccional
                <select className={entrada} name="seccional" defaultValue={s.seccional}>
                  {SECCIONALES.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          <div className={grupo}>
            <div className="col-span-full">
              <h3 className="text-lg">Contacto privado</h3>
              <p className="mt-1 font-normal text-muted">
                El correo de contacto se guarda en la ficha. El correo para iniciar sesión se mantiene.
              </p>
            </div>
            {campo("correo", "Correo de contacto", s.correo, { required: true, type: "email", maxLength: 254 })}
            {campo("telefono", "Teléfono", s.telefono, {
              required: true,
              type: "tel",
              minLength: 7,
              maxLength: 40,
            })}
            {campo("ubicacion", "Ciudad, estado y país", p.ubicacion, { maxLength: 240 })}
            {campo("edad", "Edad", p.edad, { type: "number", min: 1, max: 120 })}
            {campo("nombrePromocion", "Nombre de la promoción", p.nombrePromocion, { maxLength: 160 })}
            {campo("estatusLaboral", "Situación laboral", p.estatusLaboral, {
              maxLength: 180,
              placeholder: "Por ejemplo, por cuenta propia",
            })}
            <label>
              Ocupación
              <select className={entrada} name="ocupacion" defaultValue={p.ocupacion ?? ""}>
                <option value="">Sin indicar</option>
                <option value="ocupado">Con ocupación</option>
                <option value="desocupado">Sin ocupación</option>
              </select>
            </label>
            <label>
              ¿Ofrece consultorías?
              <select className={entrada} name="consultorias" defaultValue={p.consultorias ?? ""}>
                <option value="">Sin indicar</option>
                <option value="si">Sí</option>
                <option value="no">No</option>
              </select>
            </label>
          </div>
          <div className={grupo}>
            <div className="col-span-full">
              <h3 className="text-lg">Perfil público</h3>
              <p className="mt-1 font-normal text-muted">
                Estos datos se muestran en el directorio junto al nombre, la seccional y el número de socio. Evita
                incluir datos personales.
              </p>
              <Link
                className="mt-2 inline-block text-forest-800 underline"
                href={`/directorio/${s.id}`}
                target="_blank"
              >
                Ver perfil publicado ↗
              </Link>
            </div>
            {campo("especialidad", "Especialidad", s.especialidad, { maxLength: 120 })}
            {campo("graduacion", "Año de graduación", s.promocion ?? p.graduacion, {
              type: "number",
              min: 1900,
              max: 2100,
            })}
            {Object.entries(textos).map(([key, label]) => (
              <label key={key}>
                {label}
                <textarea
                  name={key}
                  defaultValue={p[key as keyof typeof textos] ?? ""}
                  maxLength={3000}
                  rows={3}
                  className={entrada}
                />
              </label>
            ))}
            <label>
              Disponibilidad inmediata
              <select className={entrada} name="disponibilidad" defaultValue={p.disponibilidad ?? ""}>
                <option value="">Sin indicar</option>
                <option value="si">Sí</option>
                <option value="no">No</option>
              </select>
            </label>
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-4">
          <button className={boton} disabled={!cambios || guardando}>
            {guardando ? "Guardando…" : "Guardar cambios"}
          </button>
          <button
            type="reset"
            disabled={guardando || !cambios}
            onClick={() => {
              editar(false);
              avisar("");
            }}
            className="p-3 text-forest-800 disabled:opacity-50"
          >
            Descartar cambios
          </button>
          <p role="status" className={mensaje && cambios ? "text-red-800" : "text-forest-800"}>
            {mensaje || (cambios && "Cambios sin guardar")}
          </p>
        </div>
      </form>
    </details>
  );
}

export function Clave() {
  const [estado, accion, pendiente] = useActionState(cambiarClave, "");
  return (
    <details className="mt-4 rounded-xl border border-rule bg-paper p-5 text-sm font-semibold">
      <summary className="cursor-pointer text-forest-800">Cambiar contraseña</summary>
      <form action={accion} className="mt-4 grid gap-3">
        <label>
          Contraseña actual
          <input className={entrada} name="actual" type="password" required autoComplete="current-password" />
        </label>
        <label>
          Nueva contraseña (mínimo 12 caracteres)
          <input
            className={entrada}
            name="nueva"
            type="password"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
          />
        </label>
        <label>
          Repite la contraseña
          <input className={entrada} name="repetir" type="password" required autoComplete="new-password" />
        </label>
        <button className={boton} disabled={pendiente}>
          {pendiente ? "Guardando…" : "Actualizar contraseña"}
        </button>
        <p role="status">{estado}</p>
      </form>
    </details>
  );
}
