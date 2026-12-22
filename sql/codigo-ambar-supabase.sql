-- ============================================================================
-- Código Ámbar — Supabase (proyecto temporal `codigoambar`, xtowrmnydjdhqaboyaet)
-- Ejecutar COMPLETO en: Supabase → SQL Editor → New query → pegar → Run.
-- Es idempotente: se puede volver a correr sin romper nada.
--
-- Seguridad:
--   * El público (anon) solo LEE productos activos.
--   * Solo los correos en `ca_admins` (que inicien sesión con Supabase Auth)
--     pueden crear, editar, borrar productos y subir fotos.
--   * Grants explícitos por rol (requisito de la Data API desde 30-oct-2026).
-- ============================================================================

-- 1) Administradores autorizados ---------------------------------------------
create table if not exists public.ca_admins (
  email text primary key
);
alter table public.ca_admins enable row level security;
revoke all on public.ca_admins from anon, authenticated;

-- ⚠️ Correo(s) que pueden entrar al panel. Para agregar al cliente después:
--    insert into public.ca_admins (email) values ('correo@delcliente.com') on conflict do nothing;
insert into public.ca_admins (email) values ('ima.gineandstamp@gmail.com')
on conflict do nothing;

create or replace function public.ca_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.ca_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.ca_is_admin() from public;
grant execute on function public.ca_is_admin() to anon, authenticated;

-- 2) Productos ----------------------------------------------------------------
-- Columnas = tipo `AmbarProduct` de src/modules/codigo-ambar/types.ts (en snake_case).
-- Categoría, unidades, marca y color se validan en la app (así el catálogo
-- puede crecer sin tocar la base).
create table if not exists public.ca_products (
  id                text primary key,
  sku               text not null unique,
  name              text not null,
  short_description text not null default '',
  description       text not null default '',
  category          text not null,
  units             text[] not null default '{}',
  brand             text not null default '',
  price             numeric(12,2) check (price is null or price >= 0),   -- null = "Cotizar"
  original_price    numeric(12,2) check (original_price is null or original_price >= 0),
  badge             text check (badge is null or badge in ('Más vendido','Nuevo','Oferta')),
  out_of_stock      boolean not null default false,
  active            boolean not null default true,
  light_mode        text not null default 'amber',
  images            text[] not null default '{}',   -- URL completa o nombre de archivo local del demo
  alt               text not null default '',
  specs             jsonb not null default '{}'::jsonb,
  is_kit            boolean not null default false,
  kit_includes      text[] not null default '{}',
  kit_savings       numeric(12,2),
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists ca_products_active_sort_idx on public.ca_products (active, sort_order);

create or replace function public.ca_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists ca_products_touch on public.ca_products;
create trigger ca_products_touch
  before update on public.ca_products
  for each row execute function public.ca_touch_updated_at();

alter table public.ca_products enable row level security;

drop policy if exists "ca_products public read" on public.ca_products;
create policy "ca_products public read" on public.ca_products
  for select to anon, authenticated
  using (active = true or public.ca_is_admin());

drop policy if exists "ca_products admin insert" on public.ca_products;
create policy "ca_products admin insert" on public.ca_products
  for insert to authenticated
  with check (public.ca_is_admin());

drop policy if exists "ca_products admin update" on public.ca_products;
create policy "ca_products admin update" on public.ca_products
  for update to authenticated
  using (public.ca_is_admin())
  with check (public.ca_is_admin());

drop policy if exists "ca_products admin delete" on public.ca_products;
create policy "ca_products admin delete" on public.ca_products
  for delete to authenticated
  using (public.ca_is_admin());

grant select on public.ca_products to anon;
grant select, insert, update, delete on public.ca_products to authenticated;

-- 3) Respaldos antes de cada carga masiva (para "Deshacer") -------------------
create table if not exists public.ca_import_backups (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  created_by  text not null default coalesce(auth.jwt() ->> 'email', ''),
  note        text not null default '',
  row_count   integer not null default 0,
  snapshot    jsonb not null
);
alter table public.ca_import_backups enable row level security;

drop policy if exists "ca_backups admin all" on public.ca_import_backups;
create policy "ca_backups admin all" on public.ca_import_backups
  for all to authenticated
  using (public.ca_is_admin())
  with check (public.ca_is_admin());

revoke all on public.ca_import_backups from anon;
grant select, insert, delete on public.ca_import_backups to authenticated;

-- 4) Fotos: bucket público `ca-product-images` ---------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ca-product-images', 'ca-product-images', true, 3145728,
        array['image/webp','image/jpeg','image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "ca images admin insert" on storage.objects;
create policy "ca images admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'ca-product-images' and public.ca_is_admin());

drop policy if exists "ca images admin update" on storage.objects;
create policy "ca images admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'ca-product-images' and public.ca_is_admin());

drop policy if exists "ca images admin delete" on storage.objects;
create policy "ca images admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'ca-product-images' and public.ca_is_admin());

-- 5) Ajustes del sitio (videos de intro y hero que el cliente cambia) --------
-- Una fila por clave; la clave 'media' guarda { intro: {...}, hero: {...} }.
create table if not exists public.ca_settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists ca_settings_touch on public.ca_settings;
create trigger ca_settings_touch
  before update on public.ca_settings
  for each row execute function public.ca_touch_updated_at();

alter table public.ca_settings enable row level security;

drop policy if exists "ca_settings public read" on public.ca_settings;
create policy "ca_settings public read" on public.ca_settings
  for select to anon, authenticated using (true);

drop policy if exists "ca_settings admin write" on public.ca_settings;
create policy "ca_settings admin write" on public.ca_settings
  for all to authenticated
  using (public.ca_is_admin())
  with check (public.ca_is_admin());

grant select on public.ca_settings to anon;
grant select, insert, update, delete on public.ca_settings to authenticated;

-- Bucket público `ca-media` para videos (máx. 20 MB por archivo) y sus portadas.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ca-media', 'ca-media', true, 20971520,
        array['video/mp4','video/webm','image/webp','image/jpeg','image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "ca media admin insert" on storage.objects;
create policy "ca media admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'ca-media' and public.ca_is_admin());

drop policy if exists "ca media admin update" on storage.objects;
create policy "ca media admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'ca-media' and public.ca_is_admin());

drop policy if exists "ca media admin delete" on storage.objects;
create policy "ca media admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'ca-media' and public.ca_is_admin());

-- 6) Opiniones de clientes (botón «Opina») -----------------------------------
-- El público puede DEJAR una opinión, que entra como 'pending' y NO se ve
-- hasta que el admin la aprueba en el panel. El público solo lee las aprobadas.
create table if not exists public.ca_reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  rating int not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 500),
  product_name text check (product_name is null or char_length(product_name) <= 140),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  created_at timestamptz not null default now()
);
create index if not exists ca_reviews_status_idx on public.ca_reviews (status, created_at desc);
alter table public.ca_reviews enable row level security;

drop policy if exists "ca reviews read" on public.ca_reviews;
create policy "ca reviews read" on public.ca_reviews
  for select to anon, authenticated
  using (status = 'approved' or public.ca_is_admin());

drop policy if exists "ca reviews insert" on public.ca_reviews;
create policy "ca reviews insert" on public.ca_reviews
  for insert to anon, authenticated
  with check (status = 'pending' or public.ca_is_admin());

drop policy if exists "ca reviews admin update" on public.ca_reviews;
create policy "ca reviews admin update" on public.ca_reviews
  for update to authenticated
  using (public.ca_is_admin()) with check (public.ca_is_admin());

drop policy if exists "ca reviews admin delete" on public.ca_reviews;
create policy "ca reviews admin delete" on public.ca_reviews
  for delete to authenticated
  using (public.ca_is_admin());

grant select, insert on public.ca_reviews to anon;
grant select, insert, update, delete on public.ca_reviews to authenticated;

-- 7) Pedidos y cotizaciones enviados desde el carrito ------------------------
-- El público solo puede CREAR (al mandar su pedido por WhatsApp); NO puede leer
-- ningún pedido (tienen nombres y teléfonos). Solo el admin los ve y cambia.
create table if not exists public.ca_orders (
  id uuid primary key default gen_random_uuid(),
  folio text not null unique check (char_length(folio) between 4 and 30),
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  customer_phone text not null default '' check (char_length(customer_phone) <= 20),
  company text check (company is null or char_length(company) <= 120),
  unit_type text check (unit_type is null or char_length(unit_type) <= 60),
  items_summary text not null default '' check (char_length(items_summary) <= 3000),
  total numeric(12,2) check (total is null or total >= 0),
  coupon_code text check (coupon_code is null or char_length(coupon_code) <= 30),
  delivery text check (delivery is null or char_length(delivery) <= 300),
  payment text check (payment is null or char_length(payment) <= 80),
  notes text not null default '' check (char_length(notes) <= 1000),
  status text not null default 'pendiente'
    check (status in ('pendiente', 'contactado', 'pagado', 'entregado', 'cancelado')),
  source text not null default 'web' check (source in ('web', 'panel')),
  created_at timestamptz not null default now()
);
create index if not exists ca_orders_created_idx on public.ca_orders (created_at desc);
alter table public.ca_orders enable row level security;

drop policy if exists "ca orders public insert" on public.ca_orders;
create policy "ca orders public insert" on public.ca_orders
  for insert to anon, authenticated
  with check ((status = 'pendiente' and source = 'web') or public.ca_is_admin());

drop policy if exists "ca orders admin read" on public.ca_orders;
create policy "ca orders admin read" on public.ca_orders
  for select to authenticated using (public.ca_is_admin());

drop policy if exists "ca orders admin update" on public.ca_orders;
create policy "ca orders admin update" on public.ca_orders
  for update to authenticated
  using (public.ca_is_admin()) with check (public.ca_is_admin());

drop policy if exists "ca orders admin delete" on public.ca_orders;
create policy "ca orders admin delete" on public.ca_orders
  for delete to authenticated using (public.ca_is_admin());

grant insert on public.ca_orders to anon;
grant select, insert, update, delete on public.ca_orders to authenticated;

-- Por seguridad: pedidos u opiniones que alguna versión anterior guardó en
-- ca_settings (tabla pública) se borran de ahí.
delete from public.ca_settings where key in ('orders', 'reviews');

-- 8) Comprobación rápida (debe mostrar 6 tablas y 2 buckets) ------------------
select 'tablas' as que, string_agg(table_name, ', ') as detalle
from information_schema.tables
where table_schema = 'public' and table_name like 'ca\_%'
union all
select 'bucket', id from storage.buckets where id in ('ca-product-images', 'ca-media');
