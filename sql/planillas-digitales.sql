-- =============================================================================
--  Planillas digitales DTF (UV y textil) · Imagine & Stamp
--  Proyecto Supabase principal: gekbdjdwyimrotjpsqrk
--  Correr COMPLETO en el SQL Editor. Se puede volver a correr sin romper nada.
--  Plan: docs/planes/dtf-planillas.md (§ Tienda digital)
--
--  Seguridad (estandar-calidad.md + reglas de Supabase):
--  * El catálogo (planillas) es de lectura pública, solo las activas.
--  * La liga de Drive vive en planillas_archivos: el público NO la puede leer nunca.
--  * Los pedidos solo se pueden CREAR desde la página (siempre como 'pendiente');
--    nadie anónimo puede leerlos ni cambiarlos.
--  * La liga de descarga solo la entrega la función planilla_descarga(token)
--    cuando el pedido está 'pagado'.
--  * Solo los correos en planillas_admins administran (tener cuenta no basta).
--  * Los archivos pesados (PNG 300 DPI) van en Google Drive, nunca en Supabase.
-- =============================================================================

create extension if not exists pgcrypto;

-- 0) Cerrar la tabla vieja e insegura (digital-downloads-setup.sql) ------------
--    Tenía lectura y edición abiertas a cualquiera. No tiene productos ni ligas.
do $$ begin
  if to_regclass('public.digital_orders') is not null then
    drop policy if exists "Anon read digital_orders" on public.digital_orders;
    drop policy if exists "Anon insert digital_orders" on public.digital_orders;
    drop policy if exists "Anon update digital_orders" on public.digital_orders;
  end if;
end $$;

-- 0b) Quién es administrador: SOLO los correos de esta lista (no basta con tener cuenta).
create table if not exists public.planillas_admins (email text primary key);
alter table public.planillas_admins enable row level security;
revoke all on public.planillas_admins from anon, authenticated;
-- >>> René: cambia el correo por el que usas para entrar al panel y corre esta línea <<<
insert into public.planillas_admins (email) values ('CORREO_DEL_ADMIN@ejemplo.com') on conflict do nothing;

create or replace function public.es_admin_planillas() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.planillas_admins where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
grant execute on function public.es_admin_planillas() to anon, authenticated;

-- 1) Catálogo público ---------------------------------------------------------
create table if not exists public.planillas (
  id           bigint generated always as identity primary key,
  codigo       text not null unique,                 -- ej. UV-001, TX-001
  tipo         text not null check (tipo in ('uv', 'textil')),
  titulo       text not null,
  tema         text not null default 'varios',       -- navidad, flores, frases, mascotas...
  descripcion  text,
  precio       numeric(10,2) not null check (precio > 0),
  preview_url  text not null,                        -- WebP con marca de agua (baja resolución)
  medida       text not null default '58 × 100 cm',
  activa       boolean not null default true,
  orden        int not null default 0,
  created_at   timestamptz not null default now()
);
alter table public.planillas enable row level security;
drop policy if exists "planillas: publico lee activas" on public.planillas;
create policy "planillas: publico lee activas" on public.planillas
  for select to anon, authenticated using (activa or public.es_admin_planillas());
drop policy if exists "planillas: admin escribe" on public.planillas;
create policy "planillas: admin escribe" on public.planillas
  for all to authenticated using (public.es_admin_planillas()) with check (public.es_admin_planillas());

-- 2) Archivos privados (liga de Drive). Sin acceso público --------------------
create table if not exists public.planillas_archivos (
  planilla_id  bigint primary key references public.planillas(id) on delete cascade,
  drive_url    text not null
);
alter table public.planillas_archivos enable row level security;
drop policy if exists "archivos: solo admin" on public.planillas_archivos;
create policy "archivos: solo admin" on public.planillas_archivos
  for all to authenticated using (public.es_admin_planillas()) with check (public.es_admin_planillas());
revoke all on public.planillas_archivos from anon;

-- 3) Pedidos -----------------------------------------------------------------
create table if not exists public.planilla_pedidos (
  id            uuid primary key default gen_random_uuid(),
  folio         text not null unique default ('PL-' || to_char(now() at time zone 'America/Mexico_City', 'YYMMDD') || '-' || upper(substr(md5(random()::text), 1, 4))),
  token         uuid not null unique default gen_random_uuid(),   -- va en la liga de descarga
  planilla_ids  bigint[] not null check (cardinality(planilla_ids) between 1 and 30),
  total         numeric(10,2) not null check (total >= 0),
  nombre        text not null check (char_length(nombre) between 2 and 80),
  whatsapp      text not null check (whatsapp ~ '^[0-9+ ]{10,16}$'),
  metodo_pago   text not null default 'transferencia' check (metodo_pago in ('transferencia', 'mercadopago')),
  estado        text not null default 'pendiente' check (estado in ('pendiente', 'pagado', 'cancelado')),
  pago_ref      text,
  descargas     int not null default 0,
  max_descargas int not null default 5,
  created_at    timestamptz not null default now(),
  pagado_at     timestamptz
);
alter table public.planilla_pedidos enable row level security;

-- Sin permiso directo de inserción: los pedidos solo entran por planilla_crear_pedido().
drop policy if exists "pedidos: publico crea pendiente" on public.planilla_pedidos;
drop policy if exists "pedidos: admin lee y edita" on public.planilla_pedidos;
create policy "pedidos: admin lee y edita" on public.planilla_pedidos
  for all to authenticated using (public.es_admin_planillas()) with check (public.es_admin_planillas());

-- El total lo calcula la base de datos con los precios reales (nadie lo puede bajar).
create or replace function public.planilla_pedidos_total() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    select coalesce(sum(p.precio), 0) into new.total
      from public.planillas p where p.id = any(new.planilla_ids) and p.activa;
    if new.total = 0 then raise exception 'Planillas no válidas'; end if;
    new.max_descargas := 5;
  end if;
  return new;
end $$;
drop trigger if exists trg_planilla_pedidos_total on public.planilla_pedidos;
create trigger trg_planilla_pedidos_total before insert on public.planilla_pedidos
  for each row execute function public.planilla_pedidos_total();

-- La página crea el pedido con esta función y recibe folio, total y token
-- (así no hace falta dar permiso de lectura sobre la tabla).
create or replace function public.planilla_crear_pedido(p_ids bigint[], p_nombre text, p_whatsapp text, p_metodo text default 'transferencia')
returns table (folio text, total numeric, token uuid)
language plpgsql security definer set search_path = public as $$
declare r public.planilla_pedidos;
begin
  insert into public.planilla_pedidos (planilla_ids, total, nombre, whatsapp, metodo_pago)
  values (p_ids, 0, trim(p_nombre), regexp_replace(p_whatsapp, '[^0-9+ ]', '', 'g'), coalesce(p_metodo, 'transferencia'))
  returning * into r;
  return query select r.folio, r.total, r.token;
end $$;
revoke all on function public.planilla_crear_pedido(bigint[], text, text, text) from public;
grant execute on function public.planilla_crear_pedido(bigint[], text, text, text) to anon, authenticated;

-- 4) Descarga: entrega las ligas solo si el pedido está pagado -----------------
create or replace function public.planilla_descarga(p_token uuid)
returns table (estado text, folio text, codigo text, titulo text, drive_url text, descargas_restantes int)
language plpgsql security definer set search_path = public as $$
declare ped public.planilla_pedidos;
begin
  select * into ped from public.planilla_pedidos where token = p_token;
  if not found then return; end if;

  if ped.estado <> 'pagado' then
    return query select ped.estado, ped.folio, null::text, null::text, null::text, 0;
    return;
  end if;

  if ped.descargas >= ped.max_descargas then
    return query select 'agotado'::text, ped.folio, null::text, null::text, null::text, 0;
    return;
  end if;

  update public.planilla_pedidos set descargas = descargas + 1 where id = ped.id;

  return query
    select 'pagado'::text, ped.folio, p.codigo, p.titulo, a.drive_url, ped.max_descargas - ped.descargas - 1
      from public.planillas p
      join public.planillas_archivos a on a.planilla_id = p.id
     where p.id = any(ped.planilla_ids);
end $$;
revoke all on function public.planilla_descarga(uuid) from public;
grant execute on function public.planilla_descarga(uuid) to anon, authenticated;

-- 5) Índices ------------------------------------------------------------------
create index if not exists planillas_tipo_idx on public.planillas (tipo, activa, orden);
create index if not exists planilla_pedidos_estado_idx on public.planilla_pedidos (estado, created_at desc);

-- 6) Fotos de muestra (bucket público planillas-preview) ----------------------
--    Crea el bucket si no existe; todos pueden VER las fotos, solo el admin sube o borra.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('planillas-preview', 'planillas-preview', true, 204800, array['image/webp'])
on conflict (id) do update set public = true, file_size_limit = 204800, allowed_mime_types = array['image/webp'];

drop policy if exists "planillas-preview: admin sube" on storage.objects;
create policy "planillas-preview: admin sube" on storage.objects
  for insert to authenticated with check (bucket_id = 'planillas-preview' and public.es_admin_planillas());
drop policy if exists "planillas-preview: admin cambia" on storage.objects;
create policy "planillas-preview: admin cambia" on storage.objects
  for update to authenticated using (bucket_id = 'planillas-preview' and public.es_admin_planillas());
drop policy if exists "planillas-preview: admin borra" on storage.objects;
create policy "planillas-preview: admin borra" on storage.objects
  for delete to authenticated using (bucket_id = 'planillas-preview' and public.es_admin_planillas());
drop policy if exists "planillas-preview: admin ve" on storage.objects;
create policy "planillas-preview: admin ve" on storage.objects
  for select to authenticated using (bucket_id = 'planillas-preview' and public.es_admin_planillas());

-- 7) Descarga más segura (22/12): si alguna planilla pagada no tiene link de Drive,
--    NO se gasta una descarga y el cliente ve «Confirmando tu pago» mientras René lo arregla.
create or replace function public.planilla_descarga(p_token uuid)
returns table (estado text, folio text, codigo text, titulo text, drive_url text, descargas_restantes int)
language plpgsql security definer set search_path = public as $$
declare ped public.planilla_pedidos; faltan int;
begin
  select * into ped from public.planilla_pedidos where token = p_token;
  if not found then return; end if;

  if ped.estado <> 'pagado' then
    return query select ped.estado, ped.folio, null::text, null::text, null::text, 0;
    return;
  end if;

  select count(*) into faltan from unnest(ped.planilla_ids) as x(id)
   where not exists (select 1 from public.planillas_archivos a where a.planilla_id = x.id);
  if faltan > 0 then
    return query select 'pendiente'::text, ped.folio, null::text, null::text, null::text, 0;
    return;
  end if;

  if ped.descargas >= ped.max_descargas then
    return query select 'agotado'::text, ped.folio, null::text, null::text, null::text, 0;
    return;
  end if;

  update public.planilla_pedidos set descargas = descargas + 1 where id = ped.id;

  return query
    select 'pagado'::text, ped.folio, p.codigo, p.titulo, a.drive_url, ped.max_descargas - ped.descargas - 1
      from public.planillas p
      join public.planillas_archivos a on a.planilla_id = p.id
     where p.id = any(ped.planilla_ids);
end $$;
revoke all on function public.planilla_descarga(uuid) from public;
grant execute on function public.planilla_descarga(uuid) to anon, authenticated;
