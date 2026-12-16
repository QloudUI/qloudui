/*
 * The website's visitors, for the admin page. Run it after 20261216150000_admin.sql, in the SQL editor, never with `supabase db push`.
 * No cookie and nothing kept in the browser. A visitor becomes a code made from their internet address, their browser's name and the
 * day's own random salt, so the same person isn't counted twice that day. Just after midnight the codes and the salt are deleted and
 * only the day's totals stay.
 */

-- salt: only while the day is open. The totals are written when it closes
create table public.site_days (day date primary key, salt uuid, visitors integer, made integer, had integer);
-- home: the internet address alone, also as a code. signed: they signed in. made: to an account made that day
create table public.site_today (day date not null, who bytea not null, home bytea not null, signed boolean not null, made boolean not null, primary key (day, home, who));
revoke all on public.site_days, public.site_today from anon, authenticated;
alter table public.site_days enable row level security; -- and no policy: only the functions below use them
alter table public.site_today enable row level security;

/** Closes the days that are over: their totals stay, their codes and salts go. */
create function public.close_site_days() returns void
language plpgsql security definer set search_path = '' as $$
begin
  lock table public.site_today in access exclusive mode; -- one closing at a time, and no visit in the middle of it
  update public.site_days d set salt = null, visitors = c.visitors, made = c.made, had = c.had
    from (select o.day, count(t.who) as visitors, count(*) filter (where t.made) as made, count(*) filter (where t.signed and not t.made) as had
      from public.site_days o left join public.site_today t on t.day = o.day where o.salt is not null group by o.day) c
    where c.day = d.day and d.day < (now() at time zone 'Europe/Rome')::date and d.salt is not null;
  if found then truncate public.site_today; end if; -- a day is closed before the next one gets its first row
end $$;
revoke execute on function public.close_site_days() from public, anon, authenticated;

/** Someone opened the website. Called by its pages, again once they sign in. */
create function public.count_visit() returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Rome')::date;
  headers jsonb := nullif(current_setting('request.headers', true), '')::jsonb;
  agent text := headers->>'user-agent';
  ip inet := (headers->>'cf-connecting-ip')::inet; -- Supabase sets it on every request; x-forwarded-for can be written by the caller
  is_in boolean := auth.uid() is not null;
  is_new boolean := exists (select 1 from auth.users u where u.id = auth.uid() and (u.created_at at time zone 'Europe/Rome')::date = today);
  address text := host(case family(ip) when 6 then network(set_masklen(ip, 64)) else ip end); -- a computer on IPv6 changes the second half by itself
  block text := host(case family(ip) when 6 then network(set_masklen(ip, 48)) else ip end); -- and one connection can have thousands of first halves
  seed text; home_code bytea; who_code bytea;
begin
  if ip is null or agent is null or headers->>'origin' is null or headers->>'origin' not in ('https://qloudui.com', 'https://www.qloudui.com') or agent ~* 'bot|crawl|spider|headless|lighthouse|preview' then return; end if;
  insert into public.site_days (day, salt) values (today, gen_random_uuid()) on conflict do nothing;
  if found then perform public.close_site_days(); end if; -- the first visit of a day
  select d.salt::text into seed from public.site_days d where d.day = today;
  if seed is null then return; end if; -- it came in just before midnight, and the day has closed
  home_code := sha256(convert_to(seed || block, 'UTF8'));
  who_code := sha256(convert_to(seed || address || agent, 'UTF8'));
  update public.site_today t set signed = t.signed or is_in, made = t.made or is_new where t.day = today and t.home = home_code and t.who = who_code;
  -- shortcut: 200 browsers a day for one address, so nobody runs the count up from home, and 20 MB (nearly 200,000 visitors) for a day in all. Raise them when real visitors reach them
  if found or pg_relation_size('public.site_today') > 20000000 or (select count(*) from public.site_today t where t.day = today and t.home = home_code) >= 200 then return; end if;
  insert into public.site_today values (today, who_code, home_code, is_in, is_new) on conflict do nothing;
end $$;
revoke execute on function public.count_visit() from public;
grant execute on function public.count_visit() to anon, authenticated;

-- five past midnight in Italy, in summer and in winter (the clock of pg_cron is UTC), so a day closes even if nobody comes after it
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    perform cron.schedule('close-site-days', '5 22,23 * * *', 'select public.close_site_days()');
  end if;
end $$;

/** The admin page's numbers as before, plus site: for each day of the last 12 months, its visitors, who made an account and who signed in to one they had. */
alter function public.admin_numbers(jsonb) rename to admin_counts;
create function public.admin_numbers(fresh jsonb) returns jsonb
language sql security definer set search_path = '' as $$
  select public.admin_counts(fresh) || jsonb_build_object('site', (select coalesce(jsonb_object_agg(s.day, jsonb_build_array(s.visitors, s.made, s.had)), '{}') from (
    select day, visitors, made, had from public.site_days where salt is null and day > now() - interval '13 months'
    union all
    select t.day, count(*), count(*) filter (where t.made), count(*) filter (where t.signed and not t.made)
      from public.site_today t join public.site_days d on d.day = t.day and d.salt is not null group by t.day) s));
$$;
revoke execute on function public.admin_numbers(jsonb) from public, anon, authenticated;
grant execute on function public.admin_numbers(jsonb) to service_role;
