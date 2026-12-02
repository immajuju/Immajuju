-- =====================================================================
-- immajuju · Rubii Code Hub v2 — Incremental Migration (Safe to re-run)
-- Preserves existing profiles, admin role, codes, reactions, comments
-- Includes explicit GRANTs + RLS + auto-notifications + schema reload
-- =====================================================================

-- 1) Extend public.profiles for rich Creator Profile (/u/[id])
alter table public.profiles add column if not exists handle text;
alter table public.profiles add column if not exists bio text not null default '';
alter table public.profiles add column if not exists accent text not null default 'pearl';
alter table public.profiles add column if not exists emoji text not null default '🦋';
alter table public.profiles add column if not exists rules jsonb not null default '[]'::jsonb;
alter table public.profiles add column if not exists contacts jsonb not null default '[]'::jsonb;

-- Keep role & badge admin-only while letting users edit their own profile fields
revoke update on public.profiles from authenticated, anon;
grant update (display_name, avatar_url, handle, bio, accent, emoji, rules, contacts)
  on public.profiles to authenticated;

-- 2) Extend public.codes for 3 code types, pinned, help badges, variables & 2-slot card builder
alter table public.codes add column if not exists is_pinned boolean not null default false;
alter table public.codes add column if not exists helps jsonb not null default '[]'::jsonb;
alter table public.codes add column if not exists vars jsonb not null default '[]'::jsonb;
alter table public.codes add column if not exists html text not null default '';
alter table public.codes add column if not exists card_meta jsonb;
alter table public.codes add column if not exists fillers jsonb not null default '{}'::jsonb;
alter table public.codes add column if not exists cover_bg text not null default 'linear-gradient(150deg,#3a1d4a,#7a4a92 60%,#f0b8d2)';
alter table public.codes add column if not exists views int not null default 0;

-- Refresh code_cards view to include is_pinned & counts
drop view if exists public.code_cards;
create view public.code_cards with (security_invoker = on) as
select c.id, c.slug, c.title, c.description, c.category, c.rating, c.cover_url, c.cover_bg,
       c.is_pinned, c.helps, c.char_count, c.views, c.created_at, c.updated_at, c.author_id,
       p.display_name as author_name, p.avatar_url as author_avatar,
       (select count(*) from public.reactions r where r.code_id = c.id and r.kind = 'like')::int as likes,
       (select count(*) from public.reactions r where r.code_id = c.id and r.kind = 'save')::int as saves,
       (select count(*) from public.reactions r where r.code_id = c.id and r.kind = 'fire')::int as fires
from public.codes c join public.profiles p on p.id = c.author_id
where c.status = 'published';

-- 3) Request Board (/requests)
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  detail text not null default '' check (char_length(detail) <= 1000),
  category text not null default 'card',
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','doing','done')),
  code_link text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists requests_created_idx on public.requests (created_at desc);

create table if not exists public.request_votes (
  request_id uuid not null references public.requests(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (request_id, user_id)
);

alter table public.requests enable row level security;
alter table public.request_votes enable row level security;

drop policy if exists "requests: read" on public.requests;
create policy "requests: read" on public.requests for select using (true);
drop policy if exists "requests: insert" on public.requests;
create policy "requests: insert" on public.requests for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "requests: update" on public.requests;
create policy "requests: update" on public.requests for update to authenticated using (author_id = auth.uid() or public.is_admin());
drop policy if exists "requests: delete" on public.requests;
create policy "requests: delete" on public.requests for delete to authenticated using (author_id = auth.uid() or public.is_admin());

drop policy if exists "request_votes: read" on public.request_votes;
create policy "request_votes: read" on public.request_votes for select using (true);
drop policy if exists "request_votes: insert" on public.request_votes;
create policy "request_votes: insert" on public.request_votes for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "request_votes: delete" on public.request_votes;
create policy "request_votes: delete" on public.request_votes for delete to authenticated using (user_id = auth.uid());

-- 4) Real Notifications Bell (likes & comments)
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('like','comment','update')),
  code_slug text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_recipient_idx on public.notifications (recipient_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "notifications: read own" on public.notifications;
create policy "notifications: read own" on public.notifications for select to authenticated using (recipient_id = auth.uid());
drop policy if exists "notifications: update own" on public.notifications;
create policy "notifications: update own" on public.notifications for update to authenticated using (recipient_id = auth.uid());

-- Auto-create notification on like
create or replace function public.notify_on_like()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
  v_slug text;
begin
  if new.kind <> 'like' then return new; end if;
  select author_id, slug into v_owner, v_slug from public.codes where id = new.code_id;
  if v_owner is not null and v_owner <> new.user_id then
    insert into public.notifications (recipient_id, actor_id, kind, code_slug)
    values (v_owner, new.user_id, 'like', v_slug);
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_on_like on public.reactions;
create trigger trg_notify_on_like after insert on public.reactions
  for each row execute function public.notify_on_like();

-- Auto-create notification on comment
create or replace function public.notify_on_comment()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
  v_slug text;
begin
  select author_id, slug into v_owner, v_slug from public.codes where id = new.code_id;
  if v_owner is not null and v_owner <> new.user_id then
    insert into public.notifications (recipient_id, actor_id, kind, code_slug, body)
    values (v_owner, new.user_id, 'comment', v_slug, left(new.body, 140));
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_on_comment on public.comments;
create trigger trg_notify_on_comment after insert on public.comments
  for each row execute function public.notify_on_comment();

-- 5) Explicit GRANTs for Data API (Required by Supabase)
grant usage on schema public to anon, authenticated;

grant select on public.profiles to anon, authenticated;
grant select on public.code_cards to anon, authenticated;

grant select on public.codes to anon, authenticated;
grant insert, update, delete on public.codes to authenticated;

grant select on public.reactions to anon, authenticated;
grant insert, delete on public.reactions to authenticated;

grant select on public.comments to anon, authenticated;
grant insert, delete on public.comments to authenticated;

grant select on public.requests to anon, authenticated;
grant insert, update, delete on public.requests to authenticated;

grant select on public.request_votes to anon, authenticated;
grant insert, delete on public.request_votes to authenticated;

grant select, update on public.notifications to authenticated;

grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
