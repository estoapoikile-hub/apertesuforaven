-- Estructura gremial: socios, cuentas de acceso, cuotas y comunicados.
-- Igual que solicitudes_registro: RLS activo y todo revocado salvo service_role.

create type rol_gremio as enum ('super_admin', 'seccional', 'socio');

create table public.socios (
  id uuid primary key default gen_random_uuid(),
  numero bigserial not null unique,
  numero_socio text generated always as ('S' || lpad(numero::text, 4, '0')) stored unique,
  solicitud_origen uuid unique,
  cedula text not null unique,
  nombre text not null,
  apellido text not null,
  seccional text not null check (seccional in (
    'Mérida','Zulia','Táchira','Trujillo','Barinas','Portuguesa','Bolívar','Amazonas','Monagas','Capital'
  )),
  correo text not null,
  telefono text not null,
  promocion int,
  especialidad text,
  perfil jsonb not null default '{}' check (jsonb_typeof(perfil) = 'object'),
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table public.usuarios (
  id uuid primary key default gen_random_uuid(),
  correo text not null unique,
  password_hash text not null,
  rol rol_gremio not null default 'socio',
  seccional text check (seccional is null or seccional in (
    'Mérida','Zulia','Táchira','Trujillo','Barinas','Portuguesa','Bolívar','Amazonas','Monagas','Capital'
  )),
  socio_id uuid unique references public.socios(id),
  nombre text not null,
  cargo text,
  iniciales text not null,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create unique index usuarios_por_correo on public.usuarios (lower(correo));

create table public.cuotas (
  id uuid primary key default gen_random_uuid(),
  socio_id uuid not null references public.socios(id),
  anio int not null,
  mes smallint not null check (mes between 1 and 12),
  monto_bs numeric(12,2) not null check (monto_bs > 0),
  pagado_en timestamptz not null default now(),
  registrado_por uuid references public.usuarios(id),
  unique (socio_id, anio, mes)
);

create table public.comunicados (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  cuerpo text not null,
  alcance text not null check (alcance in ('nacional', 'seccional')),
  seccional text,
  creado_por uuid references public.usuarios(id),
  creado_en timestamptz not null default now()
);

alter table public.solicitudes_registro
  add column monto_bs numeric(12,2),
  add column aprobada_por uuid,
  add column aprobada_en timestamptz;

-- Se necesita aprobar o rechazar el pago de una solicitud desde el panel.
grant update (estado_pago, monto_bs, aprobada_por, aprobada_en)
  on public.solicitudes_registro to service_role;

alter table public.socios enable row level security;
revoke all on public.socios from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.socios to service_role;

alter table public.usuarios enable row level security;
revoke all on public.usuarios from public, anon, authenticated, service_role;
grant select, insert, update on public.usuarios to service_role;

alter table public.cuotas enable row level security;
revoke all on public.cuotas from public, anon, authenticated, service_role;
grant select, insert on public.cuotas to service_role;

alter table public.comunicados enable row level security;
revoke all on public.comunicados from public, anon, authenticated, service_role;
grant select, insert on public.comunicados to service_role;

-- Cuenta inicial de administración nacional. La contraseña solo la conoce el responsable.
insert into public.usuarios (correo, password_hash, rol, nombre, cargo, iniciales)
values ('admin@apertesuforaven.com', 'scrypt$16384$8$1$QJxMD2lIbVJ/obxE6B95Kw==$EykTVbp9Sd9IWRKsJeKxu2rFlgIFfP2fDoEeQm7kmr1cEesmZpf2hpuiQcQSoBLiVbAkkv/wiSMZ1oAv1Znfsg==', 'super_admin', 'Ramón Briceño', 'Presidente · Dirección Nacional', 'RB');
