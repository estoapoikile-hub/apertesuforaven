create table public.solicitudes_registro (
  id uuid primary key,
  referencia text not null unique,
  creada_en timestamptz not null default now(),
  tipo text not null check (tipo in ('recenso', 'nuevo-ingreso')),
  nombre text not null,
  cedula text not null,
  correo text not null,
  telefono text not null,
  perfil jsonb not null check (jsonb_typeof(perfil) = 'object'),
  titulo_mime text not null check (titulo_mime in ('application/pdf', 'image/jpeg', 'image/png')),
  titulo bytea not null check (octet_length(titulo) between 1 and 3145728),
  huella text not null,
  estado_pago text not null default 'pendiente' check (estado_pago in ('pendiente', 'aprobado', 'rechazado'))
);

alter table public.solicitudes_registro enable row level security;
revoke all on table public.solicitudes_registro from public, anon, authenticated, service_role;
grant insert, select on table public.solicitudes_registro to service_role;
