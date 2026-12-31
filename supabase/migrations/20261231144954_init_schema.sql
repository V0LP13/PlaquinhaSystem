-- ============================================
-- PlaquinhaSystem - Schema Supabase
-- Execute no SQL Editor do Supabase
-- ============================================

-- Extensoes (uuid-ossp costuma ja existir; gen_random_uuid() nativo tambem funciona)
create extension if not exists "pgcrypto";

-- Enum de status da placa
do $$ begin
  create type public.plate_status as enum ('available', 'linked', 'disabled');
exception when duplicate_object then null; end $$;

-- Enum de tipo de acesso
do $$ begin
  create type public.access_type as enum ('qr', 'nfc', 'unknown');
exception when duplicate_object then null; end $$;

-- Tabela de placas
create table if not exists public.plates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  establishment_name text not null default '',
  category text not null default '',
  destination_url text not null default '',
  status public.plate_status not null default 'available',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint plates_code_format check (code ~ '^[A-Z0-9]+-[A-Z0-9]+$'),
  constraint plates_destination_url_check check (
    destination_url = '' or destination_url ~* '^https?://'
  )
);

-- Tabela de logs de acesso
create table if not exists public.access_logs (
  id uuid primary key default gen_random_uuid(),
  plate_id uuid not null references public.plates(id) on delete cascade,
  access_type public.access_type not null default 'unknown',
  created_at timestamptz not null default now()
);

-- Indices
create index if not exists idx_plates_code on public.plates(code);
create index if not exists idx_plates_status on public.plates(status);
create index if not exists idx_plates_created_at on public.plates(created_at desc);
create index if not exists idx_access_logs_plate_id on public.access_logs(plate_id);
create index if not exists idx_access_logs_created_at on public.access_logs(created_at desc);
create index if not exists idx_access_logs_plate_created on public.access_logs(plate_id, created_at desc);

-- updated_at automatico
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_plates_updated_at on public.plates;
create trigger trg_plates_updated_at
before update on public.plates
for each row execute function public.set_updated_at();

-- ============================================
-- RLS
-- ============================================
alter table public.plates enable row level security;
alter table public.access_logs enable row level security;

-- Limpa politicas antigas (idempotente)
drop policy if exists "plates_select_admin" on public.plates;
drop policy if exists "plates_insert_admin" on public.plates;
drop policy if exists "plates_update_admin" on public.plates;
drop policy if exists "plates_delete_admin" on public.plates;
drop policy if exists "access_logs_select_admin" on public.access_logs;
drop policy if exists "access_logs_insert_admin" on public.access_logs;

-- Apenas usuarios autenticados (admin) podem gerenciar placas
create policy "plates_select_admin"
  on public.plates for select
  to authenticated
  using (true);

create policy "plates_insert_admin"
  on public.plates for insert
  to authenticated
  with check (true);

create policy "plates_update_admin"
  on public.plates for update
  to authenticated
  using (true)
  with check (true);

create policy "plates_delete_admin"
  on public.plates for delete
  to authenticated
  using (true);

-- Logs: admin le; insercao feita pelo servidor (service role) OU por authenticated
create policy "access_logs_select_admin"
  on public.access_logs for select
  to authenticated
  using (true);

create policy "access_logs_insert_admin"
  on public.access_logs for insert
  to authenticated
  with check (true);

-- OBS: O redirecionamento publico (/r/[code] e /n/[code]) usa a SUPABASE_SERVICE_ROLE_KEY
-- no servidor, portanto NAO precisa de policy para anon. Isso mantem os dados protegidos.
-- NUNCA exponha a service role key no navegador.

-- ============================================
-- OPCIONAL (recomendado): restringir admin por e-mail
-- Substitua o e-mail abaixo pelo seu e rode APOS criar o usuario no Auth.
-- Isso garante que mesmo outro usuario autenticado nao acesse os dados.
-- ============================================
-- drop policy if exists "plates_select_admin" on public.plates;
-- create policy "plates_select_admin" on public.plates for select to authenticated
--   using ((auth.jwt() ->> 'email') = 'SEU_EMAIL_AQUI');
-- (repita para insert/update/delete e access_logs_select_admin conforme necessidade)

-- ============================================
-- OPCIONAL: RPC segura para redirecionamento publico sem service role
-- (nao usada por padrao; o app usa service role no server)
-- ============================================
-- create or replace function public.resolve_plate(p_code text)
-- returns table (id uuid, destination_url text, status public.plate_status)
-- language sql security definer stable as $$
--   select id, destination_url, status from public.plates where code = p_code limit 1;
-- $$;
-- revoke all on function public.resolve_plate(text) from public;
-- grant execute on function public.resolve_plate(text) to anon, authenticated;
