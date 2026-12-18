"use client";

import { useActionState, useState } from "react";
import { darAltaSocio, nuevoComunicado, nombrarPresidente, aprobarIngreso, rechazarIngreso, type AccionEstado } from "@/app/panel/admin/acciones";
import { registrarPagoCuota, type PagoEstado } from "@/app/panel/seccional/acciones";
import { MESES, type FilaComunicado, type FilaSolicitud } from "@/lib/datos/tipos";
import { SECCIONALES } from "@/lib/datos/tipos";

const entrada =
  "w-full rounded-md border border-rule bg-background px-3 py-2 text-sm text-forest-950 outline-none transition focus:border-forest-700 focus:ring-4 focus:ring-forest-200/50";
const boton =
  "accion-tactil bg-forest-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-900 disabled:cursor-wait disabled:opacity-70";
const botonSecundario =
  "accion-tactil border border-rule px-3.5 py-2 text-xs font-semibold text-forest-900 transition hover:border-red-300 hover:text-red-800 disabled:opacity-50";

export function CredencialUnaVez({ estado }: { estado: AccionEstado }) {
  if (estado?.credencial && estado.credencial.claveTemporal) {
    return (
      <div role="status" className="aparecer mt-3 rounded-md border border-gold-500 bg-gold-50 px-4 py-3 text-sm">
        <p className="font-semibold text-forest-950">Entrega estas credenciales al interesado (no volverán a mostrarse):</p>
        <p className="mt-1 text-forest-900">
          Correo: <span className="font-semibold">{estado.credencial.correo}</span> · Contraseña provisional:{" "}
          <span className="font-mono font-semibold text-forest-800">{estado.credencial.claveTemporal}</span>
        </p>
      </div>
    );
  }
  if (estado?.mensaje) {
    return (
      <p role="status" className={`aparecer mt-3 text-sm ${estado.ok ? "text-forest-700" : "text-red-700"}`}>
        {estado.mensaje}
      </p>
    );
  }
  return null;
}

export function AprobarSolicitud({ solicitud }: { solicitud: FilaSolicitud }) {
  const [aprobado, accionAprobar, cargandoA] = useActionState<AccionEstado, FormData>(aprobarIngreso, undefined);
  const [rechazado, accionRechazar, cargandoR] = useActionState<AccionEstado, FormData>(rechazarIngreso, undefined);
  if (aprobado?.ok || rechazado?.ok) {
    return (
      <li className="px-6 py-4">
        <p role="status" className="text-sm font-semibold text-forest-700">
          {aprobado?.mensaje ?? rechazado?.mensaje}
        </p>
        <CredencialUnaVez estado={aprobado} />
      </li>
    );
  }
  const graduacion = solicitud.perfil.graduacion;
  const academico = solicitud.perfil.academico;
  return (
    <li className="px-6 py-4">
      <p className="font-semibold text-forest-900">{solicitud.nombre}</p>
      <p className="mt-0.5 text-xs text-muted">
        {solicitud.cedula} · {solicitud.correo} · {solicitud.telefono} · Recibida el{" "}
        {new Intl.DateTimeFormat("es-VE", { dateStyle: "medium", timeZone: "America/Caracas" }).format(new Date(solicitud.creado_en))}
      </p>
      {solicitud.perfil.nombrePromocion && (
        <p className="mt-1 wrap-anywhere text-sm">Nombre de la promoción: {solicitud.perfil.nombrePromocion}</p>
      )}
      {academico && <p className="mt-1 text-xs text-forest-900/70">Perfil académico: {academico.slice(0, 140)}</p>}
      <form action={accionAprobar} className="mt-3 grid gap-3">
        <input type="hidden" name="solicitudId" value={solicitud.id} />
        <div className="grid gap-3 text-sm font-semibold sm:grid-cols-2">
          <label>Seccional
          <select name="seccional" required aria-label="Seccional a asignar" className={entrada} defaultValue="">
            <option value="" disabled>Seccional…</option>
            {SECCIONALES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
          <label>Año de graduación<input name="promocion" type="number" inputMode="numeric" min={1900} max={2100} aria-label="Promoción"
            placeholder={`Promoción${graduacion ? ` (${graduacion})` : ""}`} defaultValue={graduacion ?? ""} className={entrada} /></label>
          <label>Especialidad<input name="especialidad" maxLength={120} className={entrada}/></label>
          {solicitud.monto_bs != null && Number(solicitud.monto_bs) === 0 ? <span className="self-center text-sm text-forest-700">Inscripción gratuita</span> : <label>Importe pagado en Bs.<input name="monto" required inputMode="decimal" aria-label="Importe pagado en bolívares"
            placeholder="Bs. pagados" className={entrada} /></label>}
        </div>
        <button type="submit" disabled={cargandoA} className={boton}>{cargandoA ? "Aprobando…" : "Aprobar"}</button>
      </form>
      <form action={accionRechazar} className="mt-2" onSubmit={event=>{if(!window.confirm(`¿Rechazar la solicitud de ${solicitud.nombre}?`)) event.preventDefault();}}>
        <input type="hidden" name="solicitudId" value={solicitud.id} />
        <button type="submit" disabled={cargandoR} className={botonSecundario}>
          {cargandoR ? "Rechazando…" : "Rechazar solicitud"}
        </button>
      </form>
      {(!aprobado?.ok && (aprobado?.mensaje || rechazado?.mensaje)) && (
        <p role="alert" className="mt-2 text-sm text-red-700">{aprobado?.mensaje ?? rechazado?.mensaje}</p>
      )}
    </li>
  );
}

export function AltaSocioForm() {
  const [estado, accion, cargando] = useActionState<AccionEstado, FormData>(darAltaSocio, undefined);
  return (
    <form action={accion} className="grid gap-3 px-6 py-5 sm:grid-cols-2">
      <label className="text-xs font-semibold text-muted">Nombre
        <input name="nombre" required maxLength={120} className={entrada} /></label>
      <label className="text-xs font-semibold text-muted">Apellido
        <input name="apellido" required maxLength={120} className={entrada} /></label>
      <label className="text-xs font-semibold text-muted">Cédula (V-12345678)
        <input name="cedula" required pattern="[VE]-\d{1,9}" maxLength={16} className={entrada} placeholder="V-12345678" /></label>
      <label className="text-xs font-semibold text-muted">Correo electrónico
        <input name="correo" type="email" required maxLength={254} className={entrada} /></label>
      <label className="text-xs font-semibold text-muted">Teléfono
        <input name="telefono" required maxLength={40} className={entrada} /></label>
      <label className="text-xs font-semibold text-muted">Seccional
        <select name="seccional" required className={entrada} defaultValue="">
          <option value="" disabled>Elige…</option>
          {SECCIONALES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select></label>
      <label className="text-xs font-semibold text-muted">Año de graduación (opcional)
        <input name="promocion" type="number" inputMode="numeric" min={1900} max={2100} className={entrada} /></label>
      <label className="text-xs font-semibold text-muted">Especialidad (opcional)
        <input name="especialidad" maxLength={120} className={entrada} /></label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={cargando} className={boton}>{cargando ? "Registrando…" : "Registrar socio y crear su cuenta"}</button>
        <CredencialUnaVez estado={estado} />
      </div>
    </form>
  );
}

type SocioParaPresidencia = { id: string; nombre: string; apellido: string; numeroSocio: string };

export function AsignarPresidente({
  seccional,
  socios,
  presidenteActual,
}: {
  seccional: string;
  socios: SocioParaPresidencia[];
  presidenteActual: string | null;
}) {
  const [estado, accion, cargando] = useActionState<AccionEstado, FormData>(nombrarPresidente, undefined);
  return (
    <form action={accion} className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-end">
      <input type="hidden" name="seccional" value={seccional} />
      <label className="min-w-0 flex-1 text-xs font-semibold text-muted">
        Presidente de la seccional {seccional}
        {presidenteActual && <span className="ml-1 font-normal text-forest-700">(actual: {presidenteActual})</span>}
        <select name="socioId" required className={entrada} defaultValue="">
          <option value="" disabled>Elige un socio registrado…</option>
          {socios.map((s) => (
            <option key={s.id} value={s.id}>{s.nombre} {s.apellido} · {s.numeroSocio}</option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={cargando || socios.length === 0} className={boton}>
        {cargando ? "Asignando…" : "Asignar presidencia"}
      </button>
      {socios.length === 0 && <p className="text-xs text-muted">Sin socios registrados todavía en esta seccional.</p>}
      <div className="sm:col-span-full"><CredencialUnaVez estado={estado} /></div>
    </form>
  );
}

export function ComunicadoForm({comunicado}: {comunicado?: FilaComunicado}) {
  const [estado, accion, cargando] = useActionState<AccionEstado, FormData>(nuevoComunicado, undefined);
  const [alcance, setAlcance] = useState<string>(comunicado?.alcance ?? "nacional");
  return (
    <form action={accion} className={comunicado ? "grid gap-3 py-4" : "grid gap-3 px-6 py-5"}>
      {comunicado && <input type="hidden" name="id" value={comunicado.id}/>}
      <label className="text-xs font-semibold text-muted">Título
        <input name="titulo" defaultValue={comunicado?.titulo} required maxLength={160} className={entrada} /></label>
      <label className="text-xs font-semibold text-muted">Cuerpo
        <textarea name="cuerpo" defaultValue={comunicado?.cuerpo} required rows={4} maxLength={3000} className={entrada} /></label>
      <div className="grid gap-3">
        <label className="text-xs font-semibold text-muted">Alcance
          <select name="alcance" value={alcance} onChange={(e) => setAlcance(e.target.value)} className={entrada}>
            <option value="nacional">Todo el gremio</option>
            <option value="seccional">Una seccional</option>
          </select></label>
        {alcance === "seccional" && (
          <label className="text-xs font-semibold text-muted">Seccional
            <select name="seccional" required className={entrada} defaultValue={comunicado?.seccional ?? ""}>
              <option value="" disabled>Elige…</option>
              {SECCIONALES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select></label>
        )}
      </div>
      <div>
        <button type="submit" disabled={cargando} className={boton}>{cargando ? "Guardando…" : comunicado ? "Guardar cambios" : "Publicar comunicado"}</button>
        <CredencialUnaVez estado={estado} />
      </div>
    </form>
  );
}

export function RegistrarPago({
  socioId,
  mesesPagados,
  cuotaMensualBs,
}: {
  socioId: string;
  mesesPagados: number[];
  cuotaMensualBs: number;
}) {
  const [estado, accion, cargando] = useActionState<PagoEstado, FormData>(registrarPagoCuota, undefined);
  const pendientes = MESES.map((_, i) => i + 1).filter((m) => !mesesPagados.includes(m));
  if (pendientes.length === 0 && !estado?.mensaje) {
    return <span className="text-xs font-semibold text-forest-700">Año completo pagado</span>;
  }
  return (
    <form action={accion} className="flex flex-wrap items-center justify-end gap-2">
      <input type="hidden" name="socioId" value={socioId} />
      <select name="mes" required aria-label="Mes a registrar" className={`${entrada} w-auto`} defaultValue={pendientes[0] ?? ""}>
        {pendientes.map((m) => <option key={m} value={m}>{MESES[m - 1]}</option>)}
      </select>
      <input name="monto" readOnly value={cuotaMensualBs.toFixed(2)}
        aria-label="Monto en bolívares" className={`${entrada} w-24`} />
      <button type="submit" disabled={cargando} className={boton}>{cargando ? "…" : "Registrar pago"}</button>
      {estado?.mensaje && (
        <p role="status" className={`w-full text-right text-xs ${estado.ok ? "text-forest-700" : "text-red-700"}`}>
          {estado.mensaje}
        </p>
      )}
    </form>
  );
}
