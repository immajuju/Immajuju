-- Run once in the existing project's Supabase SQL Editor. Re-runnable.
begin;
alter table public.profiles add column if not exists banner_url text;
alter table public.profiles add column if not exists contacts jsonb default '[]'::jsonb;
alter table public.profiles enable row level security;
drop policy if exists juju_v64_owner_edit on public.profiles;
create policy juju_v64_owner_edit on public.profiles as restrictive
  for update to anon, authenticated
  using (id=(select auth.uid())) with check (id=(select auth.uid()));
grant update (banner_url, avatar_url, contacts) on public.profiles to authenticated;

-- Preserve existing policies. Require the signed-in author for new code posts.
alter table public.codes enable row level security;
drop policy if exists juju_v64_author on public.codes;
create policy juju_v64_author on public.codes as restrictive
  for insert to anon, authenticated
  with check ((select auth.uid()) is not null and author_id=(select auth.uid())
    and not coalesce((select auth.jwt()->>'is_anonymous')::boolean,false));
revoke insert on public.codes from anon;

-- Uploaded images are public. Only the owner can create or remove their files.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('juju-creator-media','juju-creator-media',true,5242880,array['image/webp','image/png'])
on conflict(id) do update set public=true,file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists juju_media_add on storage.objects;
create policy juju_media_add on storage.objects for insert to authenticated
  with check (bucket_id='juju-creator-media' and (storage.foldername(name))[1]=(select auth.uid())::text
    and name ~ '^[a-f0-9-]+/(avatar|banner)-[a-f0-9-]+[.](png|webp)$');
drop policy if exists juju_media_list_own on storage.objects;
create policy juju_media_list_own on storage.objects for select to authenticated
  using (bucket_id='juju-creator-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists juju_media_remove on storage.objects;
create policy juju_media_remove on storage.objects for delete to authenticated
  using (bucket_id='juju-creator-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
