"use client";
import { useState } from "react";
import Link from "next/link";
import { SECCIONALES, type FilaSocio } from "@/lib/datos/tipos";

type Fila = Pick<FilaSocio, "id" | "nombre" | "apellido" | "numero_socio" | "cedula" | "seccional"> & {
  meses: number;
};
const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[.\s-]/g, "");
const control = "mt-1 w-full rounded-lg border border-rule bg-background p-3 text-base font-normal";
export function Lista({ filas }: { filas: Fila[] }) {
  const [texto, buscar] = useState("");
  const [region, filtrar] = useState("");
  const [estado, elegir] = useState("");
  const visibles = filas.filter(
    (s) =>
      (!region || s.seccional === region) &&
      (!estado || (s.meses === 12) === (estado === "solvente")) &&
      normalizar([s.nombre, s.apellido, s.cedula, s.numero_socio].join(" ")).includes(normalizar(texto)),
  );
  return (
    <div className="text-sm">
      <div className="grid gap-3 p-5 font-semibold sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        <label className="min-w-0 sm:col-span-2 lg:col-span-1">
          Buscar socio
          <input
            type="search"
            className={control}
            placeholder="Nombre, cédula o número"
            value={texto}
            onChange={(e) => buscar(e.target.value)}
          />
        </label>
        <label>
          Seccional
          <select className={control} value={region} onChange={(e) => filtrar(e.target.value)}>
            <option value="">Todas</option>
            {SECCIONALES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Cuotas
          <select className={control} value={estado} onChange={(e) => elegir(e.target.value)}>
            <option value="">Todos los estados</option>
            <option value="solvente">Solvente</option>
            <option value="pendiente">Pendiente</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 bg-sand/50 px-5 py-3">
        <span role="status">
          {visibles.length ? `${visibles.length} de ${filas.length} socios` : "No hay coincidencias"}
        </span>
        <button
          onClick={() => {
            buscar("");
            filtrar("");
            elegir("");
          }}
          className="font-semibold text-forest-800 underline"
        >
          Limpiar filtros
        </button>
      </div>
      <ul className="divide-y divide-rule">
        {visibles.map((s) => (
          <li
            key={s.id}
            className="grid items-center gap-3 p-5 hover:bg-forest-100/20 sm:grid-cols-[1fr_auto] lg:grid-cols-[2fr_1fr_1fr_auto]"
          >
            <div className="min-w-0">
              <p className="wrap-anywhere text-base font-semibold">
                {s.nombre} {s.apellido}
              </p>
              <p className="text-muted">
                {s.numero_socio} · {s.cedula}
              </p>
            </div>
            <span>{s.seccional}</span>
            <span className={s.meses === 12 ? "text-forest-700" : "text-amber-800"}>{s.meses}/12 cuotas</span>
            <Link
              href={`/panel/expedientes/${s.id}#editar`}
              aria-label={`Editar ficha de ${s.nombre} ${s.apellido}`}
              className="rounded-lg bg-forest-800 px-4 py-3 text-center font-semibold text-white hover:bg-forest-950"
            >
              Editar ficha
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
