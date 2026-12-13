-- Run once in Supabase SQL Editor. Safe to run again.
begin;
create table if not exists public.juju_vault_v1 (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision > 0),
  entries jsonb not null default '{}'::jsonb check (jsonb_typeof(entries) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.juju_vault_v1 enable row level security;
revoke all on public.juju_vault_v1 from public, anon, authenticated;
grant select, insert, update on public.juju_vault_v1 to authenticated;
drop policy if exists juju_vault_private on public.juju_vault_v1;
create policy juju_vault_private on public.juju_vault_v1
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
commit;
