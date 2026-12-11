-- AVAL · sitio de práctica SED. DATOS FICTICIOS.
create table public.catalogo_items (
  id bigint generated always as identity primary key,
  codigo text not null unique,
  categoria text not null,
  nombre text not null,
  descripcion text not null,
  costo_cop integer not null default 0 check (costo_cop >= 0),
  tiempo_respuesta_horas integer not null check (tiempo_respuesta_horas > 0),
  orden smallint not null default 0,
  es_ficticio boolean not null default true check (es_ficticio = true),
  creado_en timestamptz not null default now()
);

comment on table public.catalogo_items is 'AVAL - sitio de práctica SED. DATOS FICTICIOS, no reales.';

alter table public.catalogo_items enable row level security;

-- Solo lectura pública. Sin políticas de escritura.
create policy "Lectura publica del catalogo"
  on public.catalogo_items for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate on public.catalogo_items from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.catalogo_items to anon, authenticated;
