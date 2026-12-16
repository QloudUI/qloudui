/*
 * More about the website's visitors, for the admin page: the channel that sent them, their kind of device, their country, the hour they
 * came and whether they opened the app. Run it after 20261216180000_visits.sql, in the SQL editor, never with `supabase db push`.
 * During the day these sit next to the visitor's code. When the day closes the codes go, and what stays is one total a month for each
 * channel, device, country and hour. No total combines two of them, except that a channel's also says how many made an account.
 */
alter table public.site_days add column app integer; -- how many opened the app. Null for the days before this was counted
alter table public.site_today add column app boolean not null default false, add column source text, add column device text, add column country text, add column hour smallint;

-- kind: source, device, country or hour. made: how many made an account, for a source only
create table public.site_months (month date not null, kind text not null, name text not null, visitors integer not null, made integer not null, primary key (month, kind, name));
alter table public.site_months enable row level security; -- and no policy: only the functions below use it

-- the same totals for the day that's still open
create view public.site_splits with (security_invoker = true) as
  select t.day, k.kind, k.name, count(*) as visitors, count(*) filter (where t.made and k.kind = 'source') as made
  from public.site_today t join public.site_days d on d.day = t.day and d.salt is not null
    cross join lateral (values ('source', t.source), ('device', t.device), ('country', t.country), ('hour', t.hour::text)) k (kind, name)
  where k.name is not null group by 1, 2, 3;
revoke all on public.site_months, public.site_splits from anon, authenticated;

/** Closes the days that are over: their totals stay, their codes and salts go. */
create or replace function public.close_site_days() returns void
language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'Europe/Rome')::date;
begin
  lock table public.site_today in access exclusive mode; -- one closing at a time, and no visit in the middle of it
  insert into public.site_months as m
    select date_trunc('month', s.day)::date, s.kind, s.name, sum(s.visitors), sum(s.made) from public.site_splits s where s.day < today group by 1, 2, 3
    on conflict (month, kind, name) do update set visitors = m.visitors + excluded.visitors, made = m.made + excluded.made;
  update public.site_days d set salt = null, visitors = c.visitors, made = c.made, had = c.had, app = c.app
    from (select o.day, count(t.who) as visitors, count(*) filter (where t.made) as made, count(*) filter (where t.signed and not t.made) as had, count(*) filter (where t.app) as app
      from public.site_days o left join public.site_today t on t.day = o.day where o.salt is not null group by o.day) c
    where c.day = d.day and d.day < today and d.salt is not null;
  -- emptied for real, or the size limit below would count yesterday's space. A visit can land right at midnight: yesterday's never takes today's with it, and one too late to count goes too
  if exists (select 1 from public.site_today t where t.day >= today) then delete from public.site_today t where t.day < today; else truncate public.site_today; end if;
end $$;

/** The channel behind a website's name (l.instagram.com) or the word in a link (?from=instagram). 'other' for one that isn't listed, null for our own pages, a sign-in or nothing. */
create function public.site_channel(v text) returns text
language sql immutable set search_path = '' as $$
  select case
    when coalesce(v, '') = '' or v ~ '(^|\.)qloudui\.com$|^accounts\.google\.|\.supabase\.co$' then null
    when v ~ '(^|\.)(chatgpt|openai|claude|perplexity|gemini|copilot)(\.|$)' then 'ai'
    when v ~ '(^|\.)instagram(\.|$)' then 'instagram'
    when v ~ '(^|\.)(facebook|messenger)(\.|$)' then 'facebook'
    when v ~ '(^|\.)threads(\.|$)' then 'threads'
    when v ~ '^x$|(^|\.)(x\.com|t\.co|twitter)(\.|$)' then 'x'
    when v ~ '(^|\.)reddit(\.|$)' then 'reddit'
    when v ~ '(^|\.)(tiktok|musically)(\.|$)' then 'tiktok'
    when v ~ '(^|\.)(youtube|youtu)(\.|$)' then 'youtube'
    when v ~ '(^|\.)(linkedin|lnkd)(\.|$)' then 'linkedin'
    when v ~ '(^|\.)(pinterest|pin\.it)(\.|$)' then 'pinterest'
    when v ~ '(^|\.)(bsky|bluesky)(\.|$)' then 'bluesky'
    when v ~ '(^|\.)(discord|discordapp)(\.|$)' then 'discord'
    when v ~ '(^|\.)(whatsapp|wa\.me)(\.|$)' then 'whatsapp'
    when v ~ '(^|\.)github(\.|$)' then 'github'
    when v ~ '(^|\.)producthunt(\.|$)' then 'producthunt'
    when v ~ '(^|\.)(hackernews|ycombinator)(\.|$)' then 'hackernews'
    when v ~ '^(www\.)?google\.|googlequicksearchbox|(^|\.)(bing|duckduckgo|ecosia|qwant|startpage|yandex|baidu)(\.|$)|search\.(yahoo|brave)\.' then 'search'
    else 'other' end;
$$;
revoke execute on function public.site_channel(text) from public, anon, authenticated;

/** Someone opened the website. Called by its pages, again once they sign in. page: 'home' or 'app'. tag: the word in the link that brought them. site: the name of the website before this one. */
drop function public.count_visit();
create function public.count_visit(page text default null, tag text default null, site text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Rome')::date;
  headers jsonb := nullif(current_setting('request.headers', true), '')::jsonb;
  agent text := headers->>'user-agent';
  ip inet := (headers->>'cf-connecting-ip')::inet; -- Supabase sets it on every request; x-forwarded-for can be written by the caller
  is_in boolean := auth.uid() is not null;
  is_new boolean := exists (select 1 from auth.users u where u.id = auth.uid() and (u.created_at at time zone 'Europe/Rome')::date = today);
  in_app boolean := coalesce(page = 'app', false);
  channel text := coalesce(nullif(public.site_channel(lower(left(tag, 60))), 'other'), public.site_channel(lower(left(site, 60))), 'direct');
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
  update public.site_today t set signed = t.signed or is_in, made = t.made or is_new, app = t.app or in_app,
      source = case when t.source = 'direct' then channel else coalesce(t.source, channel) end -- the first channel of the day keeps them
    where t.day = today and t.home = home_code and t.who = who_code;
  -- shortcut: 200 browsers a day for one address, so nobody runs the count up from home, and 25 MB (nearly 200,000 visitors) for a day in all. Raise them when real visitors reach them
  if found or pg_relation_size('public.site_today') > 25000000 or (select count(*) from public.site_today t where t.day = today and t.home = home_code) >= 200 then return; end if;
  insert into public.site_today (day, who, home, signed, made, app, source, device, country, hour) values (today, who_code, home_code, is_in, is_new, in_app, channel,
    case when agent ~* 'android' then 'android' when agent ~* 'iphone|ipod' then 'iphone' when agent ~* 'ipad' then 'ipad' when agent ~* 'windows' then 'windows'
      when agent ~* 'macintosh' then 'mac' when agent ~* 'cros' then 'chromebook' when agent ~* 'linux' then 'linux' else 'other' end,
    case when headers->>'cf-ipcountry' ~ '^[A-Z]{2}$' then headers->>'cf-ipcountry' else 'XX' end, -- Cloudflare writes it, XX when it can't tell
    extract(hour from now() at time zone 'Europe/Rome')) on conflict do nothing;
end $$;
revoke execute on function public.count_visit(text, text, text) from public;
grant execute on function public.count_visit(text, text, text) to anon, authenticated;

/** The admin page's numbers: site has each day's visitors, who made an account, who signed in to one they had and who opened the app. split has the months' totals, and today's: month, kind, name, visitors, accounts made. */
create or replace function public.admin_numbers(fresh jsonb) returns jsonb
language sql security definer set search_path = '' as $$
  select public.admin_counts(fresh) || jsonb_build_object(
    'site', (select coalesce(jsonb_object_agg(s.day, jsonb_build_array(s.visitors, s.made, s.had, s.app)), '{}') from (
      select day, visitors, made, had, app from public.site_days where salt is null and day > now() - interval '13 months'
      union all
      select t.day, count(*), count(*) filter (where t.made), count(*) filter (where t.signed and not t.made), count(*) filter (where t.app)
        from public.site_today t join public.site_days d on d.day = t.day and d.salt is not null group by t.day) s),
    'split', (select coalesce(jsonb_agg(jsonb_build_array(to_char(s.month, 'YYYY-MM'), s.kind, s.name, s.visitors, s.made)), '[]') from (
      select month, kind, name, visitors, made from public.site_months where month > now() - interval '13 months'
      union all
      select date_trunc('month', day)::date, kind, name, visitors, made from public.site_splits) s));
$$;
