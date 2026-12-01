-- ================= PROFILES =================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  badge text,
  role text not null default 'creator' check (role in ('creator','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url'
  ) on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ================= CODES =================
create table if not exists public.codes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,60}$'),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 300),
  category text not null default 'status',
  rating text not null default 'general' check (rating in ('general','18+')),
  app_version text not null default '',
  cover_url text,
  global_css text not null default '' check (char_length(global_css) <= 150000),
  tags jsonb not null default '[]'::jsonb check (jsonb_typeof(tags) = 'array'),
  regex_rules jsonb not null default '[]'::jsonb check (jsonb_typeof(regex_rules) = 'array'),
  prompt text not null default '' check (char_length(prompt) <= 50000),
  sample_input text not null default '',
  editable_texts jsonb not null default '[]'::jsonb,
  status text not null default 'published' check (status in ('published','hidden')),
  char_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists codes_created_idx on public.codes (created_at desc);

create or replace function public.codes_before_write()
returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' then
    new.author_id := old.author_id;      -- กันเปลี่ยนเจ้าของโค้ด
    new.created_at := old.created_at;
  end if;
  new.char_count := char_length(new.global_css) + char_length(new.prompt)
                  + char_length(new.tags::text) + char_length(new.regex_rules::text);
  if new.char_count > 400000 then raise exception 'โค้ดยาวเกินกำหนด'; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists codes_before_write on public.codes;
create trigger codes_before_write before insert or update on public.codes
  for each row execute function public.codes_before_write();

-- ================= REACTIONS & COMMENTS =================
create table if not exists public.reactions (
  code_id uuid not null references public.codes(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('like','save','fire')),
  created_at timestamptz not null default now(),
  primary key (code_id, user_id, kind)
);
create index if not exists reactions_code_idx on public.reactions (code_id);

create table if not exists public.comments (
  id bigint generated always as identity primary key,
  code_id uuid not null references public.codes(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists comments_code_idx on public.comments (code_id);

-- ================= VIEW สำหรับหน้าคลัง =================
create or replace view public.code_cards with (security_invoker = on) as
select c.id, c.slug, c.title, c.description, c.category, c.rating, c.cover_url,
       c.char_count, c.created_at, c.updated_at, c.author_id,
       p.display_name as author_name, p.avatar_url as author_avatar,
       (select count(*) from public.reactions r where r.code_id = c.id and r.kind = 'like')::int as likes
from public.codes c join public.profiles p on p.id = c.author_id
where c.status = 'published';

-- ================= RLS =================
alter table public.profiles  enable row level security;
alter table public.codes     enable row level security;
alter table public.reactions enable row level security;
alter table public.comments  enable row level security;

create policy "profiles: read all"    on public.profiles for select using (true);
create policy "profiles: update self" on public.profiles for update to authenticated using (id = auth.uid());
revoke update on public.profiles from authenticated, anon;
grant update (display_name, avatar_url) on public.profiles to authenticated; -- role/badge แก้เองไม่ได้

create policy "codes: read"   on public.codes for select using (status = 'published' or author_id = auth.uid() or public.is_admin());
create policy "codes: insert" on public.codes for insert to authenticated with check (author_id = auth.uid());
create policy "codes: update" on public.codes for update to authenticated using (author_id = auth.uid() or public.is_admin());
create policy "codes: delete" on public.codes for delete to authenticated using (author_id = auth.uid() or public.is_admin());

create policy "reactions: read"   on public.reactions for select using (true);
create policy "reactions: insert" on public.reactions for insert to authenticated with check (user_id = auth.uid());
create policy "reactions: delete" on public.reactions for delete to authenticated using (user_id = auth.uid());

create policy "comments: read"   on public.comments for select using (true);
create policy "comments: insert" on public.comments for insert to authenticated with check (user_id = auth.uid());
create policy "comments: delete" on public.comments for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- ================= STORAGE: รูปปก =================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 3145728, array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do nothing;

create policy "covers: upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "covers: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

-- ================= ตั้งจูเป็นแอดมิน (รันหลังล็อกอินครั้งแรก) =================
-- update public.profiles
--   set role = 'admin', badge = 'คนน่ารักสุดๆ ของนกอ้วน'
--   where id = (select id from auth.users where email = 'อีเมล-google-ของจู@gmail.com');
