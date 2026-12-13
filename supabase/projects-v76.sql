-- Run once in Supabase SQL Editor. Safe to run again.
begin;
create table if not exists public.juju_projects_v76 (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision > 0),
  entries jsonb not null default '{}'::jsonb check (jsonb_typeof(entries) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.juju_projects_v76 enable row level security;
revoke all on public.juju_projects_v76 from public, anon, authenticated;
grant select, insert, update on public.juju_projects_v76 to authenticated;
drop policy if exists juju_projects_private on public.juju_projects_v76;
create policy juju_projects_private on public.juju_projects_v76
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
commit;
