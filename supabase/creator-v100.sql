-- Creator Hub V100. Run after profiles exists. No changes to existing posts or Vault.
begin;
create table if not exists public.juju_releases (
 id uuid primary key, work_id uuid not null, rev integer not null check(rev>0),
 author_id uuid not null references auth.users(id) on delete cascade,
 author_name text not null, source_id uuid, credits jsonb not null,
 title text not null check(char_length(title) between 1 and 90),
 guide text not null check(char_length(guide)<=1200),
 testing text not null check(testing in ('draft','web','app','both')),
 slot text not null check(slot in ('status','dialog','event','footer','summary')),
 pack jsonb not null check(octet_length(pack::text)<=650000),
 remix boolean not null default false, visible boolean not null default true,
 created_at timestamptz not null default now(), unique(work_id,rev)
);
create index if not exists juju_releases_recent on public.juju_releases(created_at desc);
create index if not exists juju_releases_author on public.juju_releases(author_id,created_at desc);
alter table public.juju_releases enable row level security;
revoke all on public.juju_releases from public,anon,authenticated;
grant select on public.juju_releases to anon,authenticated;
grant update (visible,remix) on public.juju_releases to authenticated;
drop policy if exists juju_read100 on public.juju_releases;
create policy juju_read100 on public.juju_releases for select using (visible or author_id=(select auth.uid()));
drop policy if exists juju_manage100 on public.juju_releases;
create policy juju_manage100 on public.juju_releases for update to authenticated using(author_id=(select auth.uid())) with check(author_id=(select auth.uid()));

create or replace function public.juju_publish100(p_pack jsonb,p_title text,p_guide text,p_testing text,p_slot text,p_remix boolean,p_source uuid default null,p_previous uuid default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid(); rid uuid:=gen_random_uuid(); wid uuid:=rid; v integer:=1;
 src public.juju_releases%rowtype; prev public.juju_releases%rowtype;
 chain jsonb:='[]'; creator text; line text; node jsonb;
begin
 if uid is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'login required'; end if;
 select left(display_name,64) into creator from public.profiles where id=uid;
 if nullif(trim(creator),'') is null then raise exception 'profile required'; end if;
 if p_pack->>'format' is distinct from 'rubii-style-pack' or p_pack->'version' is distinct from '1'::jsonb
 or jsonb_typeof(p_pack->'tags') is distinct from 'array' or jsonb_typeof(p_pack->'regex_rules') is distinct from 'array'
 or (p_pack::text ~* '(_event[^a-z])' and p_pack::text ~* '<img') then raise exception 'invalid pack or private image'; end if;
 if p_source is null and p_previous is null and coalesce(p_pack->>'intro','') ~* 'JUJU100/' then raise exception 'missing origin'; end if;
 if trim(p_title) ~* 'script|[<>]' then raise exception 'invalid title'; end if;
 if creator ~* 'script|[<>]' then creator:='Creator '||left(uid::text,8); end if;
 if p_previous is not null then
  select * into prev from public.juju_releases where id=p_previous and author_id=uid for update;
  if not found or prev.source_id is distinct from p_source or prev.slot<>p_slot then raise exception 'invalid revision'; end if;
  wid:=prev.work_id;
  select max(rev)+1 into v from public.juju_releases where work_id=wid;
 end if;
 if p_source is not null then
  select * into src from public.juju_releases where id=p_source and visible and remix for share;
  if not found or src.slot<>p_slot or jsonb_array_length(src.credits)>=10 then raise exception 'remix closed'; end if;
  if p_previous is null and (p_pack->>'intro') is distinct from (src.pack->>'intro') then raise exception 'wrong source'; end if;
  chain:=src.credits||jsonb_build_array(jsonb_build_object('id',src.id,'author',src.author_id,'name',src.author_name,'rev',src.rev));
  for node in select value from jsonb_array_elements(chain) loop
   perform 1 from public.juju_releases where id=(node->>'id')::uuid and visible and remix for share;
   if not found then raise exception 'remix closed'; end if;
  end loop;
 end if;
 select string_agg(value->>'name',' → ' order by ord) into line from jsonb_array_elements(chain) with ordinality as a(value,ord);
 p_pack:=p_pack||jsonb_build_object('name',trim(p_title),'by',concat_ws(' → ',line,creator),'intro','JUJU100/'||rid::text||' · v'||v);
 insert into public.juju_releases(id,work_id,rev,author_id,author_name,source_id,credits,title,guide,testing,slot,pack,remix)
 values(rid,wid,v,uid,creator,p_source,chain,trim(p_title),p_guide,p_testing,p_slot,p_pack,p_remix);
 return rid;
end $$;
revoke all on function public.juju_publish100(jsonb,text,text,text,text,boolean,uuid,uuid) from public,anon;
grant execute on function public.juju_publish100(jsonb,text,text,text,text,boolean,uuid,uuid) to authenticated;

create table if not exists public.juju_reports100(
 release_id uuid references public.juju_releases(id) on delete cascade,
 reporter uuid references auth.users(id) on delete cascade,
 reason text not null check(char_length(trim(reason)) between 1 and 500),
 created_at timestamptz not null default now(),primary key(release_id,reporter)
);
alter table public.juju_reports100 enable row level security;
revoke all on public.juju_reports100 from public,anon,authenticated;
grant insert(release_id,reporter,reason) on public.juju_reports100 to authenticated;
drop policy if exists juju_report100 on public.juju_reports100;
create policy juju_report100 on public.juju_reports100 for insert to authenticated with check(reporter=(select auth.uid()) and exists(select 1 from public.juju_releases r where r.id=release_id and r.visible));
commit;
