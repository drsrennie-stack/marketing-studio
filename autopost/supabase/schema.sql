-- AutoMedia: queue and publishing tables. Reuses public.mkt_pages (Page tokens) from Marketing Studio.
-- Signed-in members can read. Every write goes through the functions below. Tokens are never readable.
create table public.ap_members (user_id uuid primary key references auth.users(id) on delete cascade, added_at timestamptz not null default now());
create table public.ap_secrets (key text primary key, value text not null);
create table public.ap_settings (id boolean primary key default true check (id), paused boolean not null default true, changed_at timestamptz not null default now());
insert into public.ap_settings default values;
create table public.ap_brands (page_id text primary key references public.mkt_pages(page_id) on delete cascade, tz text not null default 'America/Los_Angeles');
create table public.ap_posts (
  id uuid primary key default gen_random_uuid(),
  page_id text not null references public.mkt_pages(page_id),
  caption text not null default '', ig_caption text, link text,
  media jsonb not null default '[]', networks text[] not null default '{}',
  scheduled_at timestamptz, status text not null default 'draft' check (status in ('draft','scheduled')),
  source text not null default 'app' check (source in ('app','claude')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.ap_jobs (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.ap_posts(id) on delete cascade,
  network text not null, auto boolean not null,
  status text not null default 'waiting' check (status in ('waiting','publishing','published','failed','missed','check')),
  due_at timestamptz not null, next_try timestamptz not null, lease_until timestamptz,
  attempts int not null default 0, state jsonb not null default '{}',
  error text, external_id text, permalink text, finished_at timestamptz,
  unique (post_id, network));
create index ap_jobs_due on public.ap_jobs (next_try) where status in ('waiting','publishing') and auto;
create index ap_posts_page on public.ap_posts (page_id);

alter table public.ap_members enable row level security;
alter table public.ap_secrets enable row level security;
alter table public.ap_settings enable row level security;
alter table public.ap_brands enable row level security;
alter table public.ap_posts enable row level security;
alter table public.ap_jobs enable row level security;
revoke all on public.ap_members, public.ap_secrets, public.ap_settings, public.ap_brands, public.ap_posts, public.ap_jobs from anon, authenticated;
grant select on public.ap_settings, public.ap_posts, public.ap_jobs to authenticated;

create function public.ap_is_member() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.ap_members where user_id = (select auth.uid())) $$;
create policy ap_read on public.ap_settings for select to authenticated using ((select public.ap_is_member()));
create policy ap_read on public.ap_posts for select to authenticated using ((select public.ap_is_member()));
create policy ap_read on public.ap_jobs for select to authenticated using ((select public.ap_is_member()));

create function public.ap_guard() returns void language plpgsql stable security definer set search_path = '' as
$$ begin if not public.ap_is_member() then raise exception 'Please sign in again.' using errcode = '42501'; end if; end $$;

create function public.ap_brand_list() returns table (page_id text, name text, instagram text, tz text)
language plpgsql stable security definer set search_path = '' as $$
begin perform public.ap_guard();
  return query select p.page_id, trim(p.page_name), p.ig_username, coalesce(b.tz, 'America/Los_Angeles')
  from public.mkt_pages p left join public.ap_brands b using (page_id) order by 2; end $$;

create function public.ap_set_tz(p_page text, p_tz text) returns void language plpgsql security definer set search_path = '' as $$
begin perform public.ap_guard();
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = p_tz) then raise exception 'Unknown time zone.'; end if;
  insert into public.ap_brands values (p_page, p_tz) on conflict (page_id) do update set tz = excluded.tz; end $$;

create function public.ap_set_paused(p boolean) returns void language plpgsql security definer set search_path = '' as $$
begin perform public.ap_guard(); update public.ap_settings set paused = p, changed_at = now() where id; end $$;

-- Shared by the app and by Claude. Not callable from the web.
create function public.ap_write_post(p jsonb, p_source text) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := nullif(p->>'id','')::uuid; v_page public.mkt_pages; v_nets text[]; v_media jsonb := coalesce(p->'media','[]');
  v_status text := coalesce(p->>'status','draft'); v_at timestamptz := nullif(p->>'scheduled_at','')::timestamptz;
  v_cap text := coalesce(p->>'caption',''); v_ig text := nullif(p->>'ig_caption',''); v_link text := nullif(trim(p->>'link'),''); m jsonb;
begin
  select * into v_page from public.mkt_pages where page_id = p->>'page_id';
  if not found then raise exception 'Pick a business first.'; end if;
  select coalesce(array_agg(distinct x), '{}') into v_nets from jsonb_array_elements_text(coalesce(p->'networks','[]')) x;
  if not v_nets <@ array['facebook','instagram','tiktok','linkedin','youtube','pinterest','threads','x','bluesky'] then raise exception 'Unknown network.'; end if;
  if jsonb_typeof(v_media) <> 'array' or jsonb_array_length(v_media) > 10 then raise exception 'Use up to 10 photos or videos.'; end if;
  for m in select * from jsonb_array_elements(v_media) loop
    if coalesce(m->>'url','') !~ '^https://[^\s]+$' or coalesce(m->>'type','') not in ('image','video') then raise exception 'One of the files is not usable.'; end if;
  end loop;
  if v_link is not null and v_link !~ '^https?://[^\s]+$' then raise exception 'The link should start with https://'; end if;
  if v_status = 'scheduled' then
    if v_at is null then raise exception 'Pick a date and time.'; end if;
    if v_at < now() - interval '5 minutes' then raise exception 'That time has already passed.'; end if;
    if cardinality(v_nets) = 0 then raise exception 'Pick at least one network.'; end if;
    if trim(v_cap) = '' and jsonb_array_length(v_media) = 0 then raise exception 'Write something or add a photo or video.'; end if;
    if 'facebook' = any(v_nets) and jsonb_array_length(v_media) > 1 and v_media @> '[{"type":"video"}]' then raise exception 'Facebook takes one video, or several photos, not a mix.'; end if;
    if 'instagram' = any(v_nets) then
      if v_page.ig_id is null then raise exception 'No Instagram account is linked to this business.'; end if;
      if jsonb_array_length(v_media) = 0 then raise exception 'Instagram needs a photo or video.'; end if;
      if char_length(coalesce(v_ig, v_cap)) > 2200 then raise exception 'Instagram captions stop at 2,200 characters.'; end if;
    end if;
  elsif v_status <> 'draft' then raise exception 'Unknown status.'; end if;

  if v_id is null then
    insert into public.ap_posts (page_id, source) values (v_page.page_id, p_source) returning id into v_id;
  else
    perform 1 from public.ap_posts where id = v_id for update;
    if not found then raise exception 'That post no longer exists.'; end if;
    perform 1 from public.ap_jobs where post_id = v_id for update;
    if exists (select 1 from public.ap_jobs where post_id = v_id and status in ('publishing','published','check')) then
      raise exception 'This post has already started going out. Use Reuse to make a new one.'; end if;
  end if;
  update public.ap_posts set page_id = v_page.page_id, caption = v_cap, ig_caption = v_ig, link = v_link, media = v_media,
    networks = v_nets, scheduled_at = v_at, status = v_status, updated_at = now() where id = v_id;
  delete from public.ap_jobs where post_id = v_id;
  if v_status = 'scheduled' then
    insert into public.ap_jobs (post_id, network, auto, due_at, next_try)
      select v_id, n, n in ('facebook','instagram'), v_at, v_at from unnest(v_nets) n;
  end if;
  return v_id;
end $$;

create function public.ap_save_post(p jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
begin perform public.ap_guard(); return public.ap_write_post(p, 'app'); end $$;

-- For Claude projects, through the Supabase connector. Always lands as a new draft: only the owner can schedule.
create function public.ap_claude_draft(p jsonb) returns uuid language sql security definer set search_path = '' as
$$ select public.ap_write_post((p - 'id') || '{"status":"draft"}', 'claude') $$;

create function public.ap_delete_post(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin perform public.ap_guard();
  perform 1 from public.ap_jobs where post_id = p_id for update;
  if exists (select 1 from public.ap_jobs where post_id = p_id and status = 'publishing') then raise exception 'This post is going out right now.'; end if;
  delete from public.ap_posts where id = p_id; end $$;

-- done: the owner posted it, or confirmed it went out. retry: send it again now.
create function public.ap_job_action(p_id uuid, p_action text) returns void language plpgsql security definer set search_path = '' as $$
begin perform public.ap_guard();
  if p_action = 'done' then
    update public.ap_jobs set status = 'published', error = null, finished_at = now() where id = p_id and (not auto or status in ('check','failed','missed')) and status <> 'published';
  elsif p_action = 'retry' then
    update public.ap_jobs set status = 'waiting', error = null, attempts = 0, state = '{}', due_at = now(), next_try = now(), lease_until = null where id = p_id and auto and status in ('failed','missed','check');
  else raise exception 'Unknown action.'; end if;
  if not found then raise exception 'This one has already changed. Refresh and look again.'; end if; end $$;

-- Hands due work to the publisher. Service role only.
create function public.ap_claim(p_limit int default 3) returns setof public.ap_jobs language plpgsql security definer set search_path = '' as $$
begin
  -- Died mid-publish: never resend, because it may already be live.
  update public.ap_jobs set status = 'check', lease_until = null, error = 'It may have posted. Look at the page before sending it again.'
    where status = 'publishing' and lease_until < now() and state ? 'commit';
  update public.ap_jobs set status = 'waiting', lease_until = null where status = 'publishing' and lease_until < now();
  if (select paused from public.ap_settings) then return; end if;
  -- Too late to be useful: do not flood the page when autoposting is switched back on.
  update public.ap_jobs set status = 'missed', error = 'Its time passed while autoposting was off.'
    where auto and status = 'waiting' and state = '{}' and attempts = 0 and due_at < now() - interval '2 hours';
  return query update public.ap_jobs j set status = 'publishing', lease_until = now() + interval '6 minutes', attempts = j.attempts + 1
    where j.id in (select id from public.ap_jobs where auto and status = 'waiting' and next_try <= now() order by next_try limit p_limit for update skip locked)
    returning j.*;
end $$;

create function public.ap_tick() returns void language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.ap_jobs where auto and ((status = 'waiting' and next_try <= now() and not (select paused from public.ap_settings)) or (status = 'publishing' and lease_until < now()))) then
    perform net.http_post(url := (select value from public.ap_secrets where key = 'fn_url') || '?action=run',
      headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select value from public.ap_secrets where key = 'anon_key'),
        'x-ap-secret', (select value from public.ap_secrets where key = 'cron_secret')), body := '{}'::jsonb, timeout_milliseconds := 5000);
  end if; end $$;

revoke execute on function public.ap_is_member(), public.ap_guard(), public.ap_brand_list(), public.ap_set_tz(text,text), public.ap_set_paused(boolean),
  public.ap_write_post(jsonb,text), public.ap_save_post(jsonb), public.ap_claude_draft(jsonb), public.ap_delete_post(uuid),
  public.ap_job_action(uuid,text), public.ap_claim(int), public.ap_tick() from public, anon, authenticated;
grant execute on function public.ap_is_member(), public.ap_brand_list(), public.ap_set_tz(text,text), public.ap_set_paused(boolean),
  public.ap_save_post(jsonb), public.ap_delete_post(uuid), public.ap_job_action(uuid,text) to authenticated;
grant execute on function public.ap_claim(int) to service_role;

insert into public.ap_brands select page_id, 'America/Chicago' from public.mkt_pages where biz_id = 'biz_refinery';

-- Photos and videos. Facebook and Instagram must be able to fetch them, so the bucket is public with random file names.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('autopost', 'autopost', true, 52428800, array['image/jpeg','video/mp4','video/quicktime']);
create policy ap_media_add on storage.objects for insert to authenticated with check (bucket_id = 'autopost' and (select public.ap_is_member()));
create policy ap_media_see on storage.objects for select to authenticated using (bucket_id = 'autopost' and (select public.ap_is_member()));
create policy ap_media_remove on storage.objects for delete to authenticated using (bucket_id = 'autopost' and (select public.ap_is_member()));
