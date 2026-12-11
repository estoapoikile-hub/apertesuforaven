import { useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import type { Recibo } from "./registro";

const opcionesSiNo = [["si", "Sí"], ["no", "No"]];

type CampoProps = ComponentProps<"input"> & { etiqueta: string; name: string };

function limitarGraduacion(campo: HTMLInputElement | null) {
  if (campo) campo.max = new Intl.DateTimeFormat("es-VE", { year: "numeric", timeZone: "America/Caracas" }).format(new Date());
}

function Campo({ etiqueta, name, required = true, ...props }: CampoProps) {
  return (
    <label className="registro-campo">
      <span>{etiqueta}</span>
      <input name={name} required={required} {...props} />
    </label>
  );
}

function Texto({ etiqueta, name, ejemplo, requerido = true }: { etiqueta: string; name: string; ejemplo?: string; requerido?: boolean }) {
  return (
    <label className="registro-campo">
      <span>{etiqueta}</span>
      <textarea name={name} rows={3} required={requerido} maxLength={3000} placeholder={ejemplo} />
    </label>
  );
}

function Opciones({ titulo, name, opciones }: { titulo: string; name: string; opciones: string[][] }) {
  return (
    <fieldset className="registro-opciones">
      <legend>{titulo}</legend>
      <div>
        {opciones.map(([valor, etiqueta]) => (
          <label key={valor}><input type="radio" name={name} value={valor} required />{etiqueta}</label>
        ))}
      </div>
    </fieldset>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <fieldset className="registro-grupo"><legend data-revelar>{titulo}</legend><div>{children}</div></fieldset>;
}

export function Formulario({ recibido }: { recibido: (recibo: Recibo) => void }) {
  const [recenso, setRecenso] = useState(false);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const solicitud = useRef("");
  const ocupado = useRef(false);
  const tituloArchivo = useRef<HTMLInputElement>(null);

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ocupado.current) return;
    const form = event.currentTarget;
    const datos = new FormData(form);
    const titulo = datos.get("titulo");
    if (!(titulo instanceof File) || !titulo.size || titulo.size > 3 * 1024 * 1024) {
      setError("Selecciona una copia del título de hasta 3 MB.");
      tituloArchivo.current?.focus();
      return;
    }
    const tramite = recenso ? "recenso" : "nuevo-ingreso";
    datos.set("tipo", tramite);
    datos.set("cedula", datos.get("tipoDocumento") + "-" + datos.get("numeroDocumento"));
    datos.delete("tipoDocumento");
    datos.delete("numeroDocumento");
    solicitud.current ||= crypto.randomUUID();
    datos.set("solicitudId", solicitud.current);
    setError("");
    ocupado.current = true;
    setEnviando(true);
    try {
      const response = await fetch("/api/registro", { method: "POST", body: datos });
      const respuesta = await response.json().catch(() => null);
      if (!response.ok || !respuesta?.referencia) {
        setError(respuesta?.error || "No pudimos guardar tu solicitud. Tus datos siguen en el formulario. Vuelve a intentarlo.");
        return;
      }
      recibido({ referencia: respuesta.referencia, tipo: tramite, requierePago: tramite === "nuevo-ingreso" });
    } catch {
      setError("Revisa tu conexión y vuelve a enviar el formulario. Tus datos siguen aquí.");
    } finally {
      ocupado.current = false;
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="registro-formulario">
      <fieldset disabled={enviando} className="registro-contenedor">
        <div className="registro-recenso">
          <label className="registro-recenso-check">
            <input type="checkbox" checked={recenso} onChange={(event) => { solicitud.current = ""; setRecenso(event.target.checked); }} />
            <span><strong>Re censo</strong> — ya soy socio y solo actualizo mis datos</span>
          </label>
          <p className="registro-recenso-ayuda">{recenso
            ? "Vas a actualizar tu ficha de socio existente. Este censo no requiere pago."
            : "Sin marcar, la ficha se toma como solicitud de nuevo ingreso: al guardar te mostramos los datos del Pago Móvil (USD 5)."}</p>
        </div>
        <Grupo titulo="Identificación y contacto">
          <Campo name="nombre" etiqueta="Nombres y apellidos" autoComplete="name" maxLength={160} />
          <div className="registro-campo">
            <label htmlFor="registro-cedula">Cédula de identidad</label>
            <div className="registro-cedula">
              <select name="tipoDocumento" aria-label="Tipo de cédula" defaultValue="V"><option>V</option><option>E</option></select>
              <input id="registro-cedula" name="numeroDocumento" inputMode="numeric" pattern="[0-9]{1,9}" maxLength={9} required placeholder="Número sin puntos" />
            </div>
          </div>
          <Campo name="edad" etiqueta="Edad en años" type="number" min={1} max={120} inputMode="numeric" />
          <Campo name="ubicacion" etiqueta="Ubicación actual" placeholder="Ciudad, estado y país" maxLength={240} />
          <Campo name="correo" etiqueta="Correo electrónico" type="email" autoComplete="email" maxLength={254} />
          <Campo name="telefono" etiqueta="Teléfono de contacto" type="tel" autoComplete="tel" minLength={7} maxLength={40} />
          {recenso
            ? <Campo key="numeroSocio" name="numeroSocio" etiqueta="Número de socio (opcional)" maxLength={60} required={false} />
            : <Campo key="origen" name="origen" etiqueta="¿Cómo conociste la asociación? (opcional)" maxLength={200} required={false} />}
        </Grupo>
        <Grupo titulo="Formación académica">
          <Campo ref={limitarGraduacion} name="graduacion" etiqueta="Año de graduación" type="number" inputMode="numeric" min={1900} />
          <Campo name="nombrePromocion" etiqueta="Nombre de la promoción (opcional)" maxLength={160} required={false} />
          <label className="registro-campo registro-ancho">
            <span>Copia del título</span>
            <input ref={tituloArchivo} name="titulo" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" required aria-describedby="registro-titulo-ayuda" />
            <small id="registro-titulo-ayuda">PDF, JPG o PNG de hasta 3 MB.</small>
          </label>
          <Texto name="academico" etiqueta="Perfil académico" ejemplo="Indica tu título, institución y área de formación." />
          <Texto name="cursos" etiqueta="Títulos y cursos adicionales (opcional)" requerido={false} />
        </Grupo>
        <Grupo titulo="Experiencia profesional">
          <Texto name="profesional" etiqueta="Perfil profesional" ejemplo="Describe tu experiencia o el área en la que quieres trabajar." />
          <Texto name="habilidades" etiqueta="Habilidades" ejemplo="Por ejemplo, inventario forestal o cartografía." />
          <div className="registro-ancho">
            <Texto name="instituciones" etiqueta="Instituciones o empresas donde has trabajado (opcional)" requerido={false} />
          </div>
        </Grupo>
        <Grupo titulo="Situación laboral">
          <Opciones name="ocupacion" titulo="¿Tienes una ocupación actualmente?" opciones={[["ocupado", "Ocupado/a"], ["desocupado", "Desocupado/a"]]} />
          <Campo name="estatusLaboral" etiqueta="Estatus laboral" placeholder="Por cuenta propia, en búsqueda, jubilado/a…" maxLength={180} />
          <Opciones name="disponibilidad" titulo="¿Puedes empezar a trabajar de inmediato?" opciones={opcionesSiNo} />
          <Opciones name="consultorias" titulo="¿Ofreces consultorías o asesorías?" opciones={opcionesSiNo} />
        </Grupo>
        <p className="registro-nota">{recenso
          ? "La asociación usará estos datos y la copia de tu título para actualizar tu ficha de socio. No requiere pago."
          : "La asociación usará estos datos y la copia de tu título para revisar tu solicitud. El siguiente paso es el Pago Móvil por el equivalente a USD 5."}</p>
        {error && <p className="registro-error" role="alert">{error}</p>}
        <button className="registro-accion" type="submit">{enviando ? "Guardando solicitud…" : recenso ? "Guardar censo" : "Guardar y continuar al pago"}</button>
      </fieldset>
    </form>
  );
}
