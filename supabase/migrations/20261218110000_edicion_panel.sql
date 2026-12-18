grant update (titulo, cuerpo, alcance, seccional) on public.comunicados to service_role;

create table public.contenido_panel (
  id uuid primary key default gen_random_uuid(),
  categoria text not null check (categoria in ('oferta','evento','convocatoria','acta')),
  titulo text not null,
  fecha text,
  lugar text,
  tipo text,
  detalle text,
  enlace text,
  visible boolean not null default true,
  creado_en timestamptz not null default now()
);
alter table public.contenido_panel enable row level security;
revoke all on public.contenido_panel from public, anon, authenticated, service_role;
grant select, insert, update on public.contenido_panel to service_role;

create function public.actualizar_nombre_socio() returns trigger
language plpgsql set search_path = '' as $$
begin
  update public.usuarios set nombre = trim(new.nombre || ' ' || new.apellido),
    iniciales = upper(left(new.nombre,1) || left(new.apellido,1))
    where socio_id = new.id;
  return new;
end;
$$;
create trigger sincronizar_nombre after update of nombre, apellido on public.socios
for each row when (old.nombre is distinct from new.nombre or old.apellido is distinct from new.apellido)
execute function public.actualizar_nombre_socio();

-- Conservar los contenidos previos y su orden de lectura.
insert into public.contenido_panel (categoria, creado_en, titulo, lugar, tipo, detalle) values ('oferta', now() - interval '0 seconds', 'Inventario forestal — Reserva de Caparo', 'Barinas', 'Contrato por obra', 'Brigada de 6 meses, experiencia en parcelas permanentes.');
insert into public.contenido_panel (categoria, creado_en, titulo, lugar, tipo, detalle) values ('oferta', now() - interval '1 seconds', 'Perito avaluador de predios rurales', 'Mérida', 'Consultoría', 'Avalúos forestales para litigios de tierras.');
insert into public.contenido_panel (categoria, creado_en, titulo, lugar, tipo, detalle) values ('oferta', now() - interval '2 seconds', 'Asistente técnico de vivero forestal', 'Táchira', 'Empleo fijo', 'Producción de plantas nativas para restauración.');
insert into public.contenido_panel (categoria, creado_en, fecha, titulo, lugar) values ('evento', now() - interval '0 seconds', '5 dic', 'Asamblea ordinaria seccional', 'Sede ULA, Barinas');
insert into public.contenido_panel (categoria, creado_en, fecha, titulo, lugar) values ('evento', now() - interval '1 seconds', '12 dic', 'Jornada de reforestación — Caparo', 'Reserva Forestal de Caparo');
insert into public.contenido_panel (categoria, creado_en, fecha, titulo, lugar) values ('evento', now() - interval '2 seconds', '16 ene', 'Taller de inventario con drones', 'En línea');
insert into public.contenido_panel (categoria, creado_en, fecha, titulo) values ('acta', now() - interval '0 seconds', '7 nov 2026', 'Acta de asamblea ordinaria · noviembre');
insert into public.contenido_panel (categoria, creado_en, fecha, titulo) values ('acta', now() - interval '1 seconds', '3 oct 2026', 'Acta de junta directiva · octubre');
insert into public.contenido_panel (categoria, creado_en, fecha, titulo, lugar, tipo) values ('convocatoria', now() - interval '0 seconds', '5 dic', 'Asamblea ordinaria de la seccional', 'Sede ULA, Barinas', 'Asamblea');
insert into public.contenido_panel (categoria, creado_en, fecha, titulo, lugar, tipo) values ('convocatoria', now() - interval '1 seconds', '12 dic', 'Jornada de reforestación — Caparo', 'Reserva Forestal de Caparo', 'Campo');
insert into public.contenido_panel (categoria, creado_en, fecha, titulo, lugar, tipo) values ('convocatoria', now() - interval '2 seconds', '16 ene', 'Taller de inventario forestal con drones', 'En línea', 'Formación');
grant usage on sequence public.socios_numero_seq to service_role;
