/*
 * Live since 18 Dec 2026 (checked again 28 Dec; written from the security audit, B-01, B-05, B-10, B-14). For a new project: run once in the SQL editor,
 * after 20261225000000_profile_sky_clean_previews.sql. It only adds: no table, column or row is dropped or deleted, apart from the
 * Premium message counts older than 31 days, which ask_qloudy already deletes as soon as their owner writes again.
 *  1. Taking something down without the SQL editor: take_down() hides a theme with a reason its maker reads and names its public
 *     pictures; clear_picture() takes off someone's photo or cover and names the file. Only the server's secret key may call them:
 *     the admin function (functions/_shared/admin.ts) checks the admin role, then deletes the named files from the public bucket.
 *  2. The public bucket takes files of 2 MB at most (it took 32 MB). Photos, covers and previews are all well under 1 MB.
 *  3. Premium message counts older than 31 days are deleted every night for everyone, not only when that person writes again.
 *  4. One account follows at most 200 profiles a day.
 */
begin;

-- 1. take downs
create function public.take_down(what uuid, why text) returns text[] language plpgsql security definer set search_path = '' as $$
declare pics text[];
begin
  update public.themes set hidden = btrim(why) where id = what; -- its file stays: hidden, it opens for its maker alone
  if not found then return null; end if;
  select coalesce(array_agg(distinct p) filter (where p is not null), '{}') into pics
    from (select picture as p from public.themes where id = what union all select picture from public.theme_versions where theme = what) x;
  return pics;
end $$;
create function public.clear_picture(who uuid, part text) returns text language plpgsql security definer set search_path = '' as $$
declare was text;
begin
  if part = 'avatar' then
    select avatar into was from public.profiles where id = who;
    update public.profiles set avatar = null where id = who;
  elsif part = 'cover' then
    select cover into was from public.profiles where id = who;
    update public.profiles set cover = null where id = who;
  else
    raise exception 'avatar or cover' using errcode = '22023';
  end if;
  return was;
end $$;
revoke execute on function public.take_down(uuid, text), public.clear_picture(uuid, text) from public, anon, authenticated;
grant execute on function public.take_down(uuid, text), public.clear_picture(uuid, text) to service_role;

-- 2. never raised, only lowered
update storage.buckets set file_size_limit = 2097152 where id = 'themes' and (file_size_limit is null or file_size_limit > 2097152);

-- 3. as ask_qloudy does it for one account, for everyone; at a quarter past three, Italian time in winter
create function public.prune_qloudy_asks() returns void language sql security definer set search_path = '' as $$
  delete from public.qloudy_asks where asked_at < now() - interval '31 days'
$$;
revoke execute on function public.prune_qloudy_asks() from public, anon, authenticated;
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    perform cron.schedule('prune-qloudy-asks', '15 2 * * *', 'select public.prune_qloudy_asks()');
  end if;
end $$;

-- 4. follows
create function public.follow_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.follows where follower = new.follower and created_at > now() - interval '1 day') >= 200 then
    raise exception 'follow limit: 200 a day' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger follow_limit before insert on public.follows for each row execute function public.follow_limit();

commit;
