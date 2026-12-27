/*
 * Premium cursors, and the presents of the New Year countdown (supabase/README.md, Early birds). Run it after 20261229000000_subscriptions.sql
 * and 20270101000000_opening.sql, as one block in the SQL editor, never with `supabase db push`, and before the website and the app that show them.
 * 1. Twenty cursor packs and every Premium theme now take Premium. Whoever took one of those packs while it was free keeps it, as a present.
 * 2. Who signs up on the countdown picks one of each. At midnight where they are they own both, and the first 1,000 get a badge.
 * After the opening:  select cron.unschedule('early-birds'); drop function public.join_early(text, text, timestamptz);
 */
begin;

/* ---------- 1. Premium cursors and themes in the library ---------- */
create function public.premium_cursor(thing text) returns boolean language sql immutable set search_path = '' as $$ -- the same twenty as PREMIUM_CURSORS (src/schema/catalogue.ts)
  select thing = any (array['cursor-liquid-chrome', 'cursor-koi-pond', 'cursor-sakura', 'cursor-wildfire', 'cursor-diamond', 'cursor-northern-lights', 'cursor-stained-glass', 'cursor-clockwork', 'cursor-disco', 'cursor-jellyfish',
    'cursor-shadow-king', 'cursor-power-up', 'cursor-jade-dragon', 'cursor-mecha', 'cursor-magical-girl', 'cursor-spirit-fox', 'cursor-spell-circle', 'cursor-great-wave', 'cursor-star-train', 'cursor-lantern-night'])
$$;
create function public.premium_theme(thing text) returns boolean language sql immutable set search_path = '' as $$ -- the ones to pick a present from: PREMIUM_TEMPLATES (src/schema/theme.ts)
  select thing = any (array['aero-dream', 'attic-rain', 'blue-hour', 'cherry-counter', 'chrome-rose', 'cloud-laundry', 'cobalt-console', 'corner-shop', 'desk-grid', 'frost-lab', 'garden-day', 'hi-fi-hour', 'ink-frame', 'lake-cabin', 'lantern-ferry', 'lilac-letter', 'night-chart', 'night-garage', 'pastel-pop', 'pilot-seat', 'pixel-night', 'save-point', 'seaside-stop', 'strawberry-milk', 'tea-room', 'two-ink-press', 'understory', 'velvet-stage', 'violet-station'])
$$;
revoke execute on function public.premium_cursor(text), public.premium_theme(text) from public, anon, authenticated;

alter table public.library drop constraint library_item_check;
alter table public.library add constraint library_item_check check (item ~ '^(wall|look|theme):[a-z0-9-]{1,60}$' or item ~ '^post:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');
alter table public.library drop constraint library_got_check;
alter table public.library add constraint library_got_check check (got in ('free', 'premium', 'bought', 'gift')); -- gift: yours, whatever it costs
update public.library set got = 'gift' where got = 'free' and item like 'look:cursor-%' and public.premium_cursor(substr(item, 6));

-- as in 20261228000000_premium_posts.sql, with the cursors and the themes
create or replace function public.is_paid(thing text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.paid_items p where p.item = thing)
    or thing ~ '^post:' and exists (select 1 from public.themes t where t.paid and 'post:' || t.id::text = thing)
    or thing ~ '^theme:' or thing ~ '^look:cursor-' and public.premium_cursor(substr(thing, 6))
$$;
-- as there; the 30 a month count pictures only: they're the ones with a file to run off with. Also the ones that went back with the money ('free' on a paid
-- thing, 20270103000000_take_back.sql): paying again doesn't give 30 new ones
create or replace function public.own_item(thing text) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); how text := 'free';
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  if thing ~ '^post:' and not exists (select 1 from public.themes t where 'post:' || t.id::text = thing) then raise exception 'not there' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('library' || me::text)); -- one at a time per account, so several at once are all counted
  if public.owns(me, thing) then return (select got from public.library where account = me and item = thing); end if;
  if public.is_paid(thing) then
    if not exists (select 1 from public.premium where id = me and until > now()) then raise exception 'not paid' using errcode = 'P0001'; end if;
    -- so one month can't empty the whole shop
    if thing !~ '^(look|theme):' and (select count(*) from public.library where account = me and item <> thing and (got = 'premium' or got = 'free' and public.is_paid(item)) and item !~ '^(look|theme):' and got_at > now() - interval '30 days') >= 30 then
      raise exception 'premium limit' using errcode = 'P0001';
    end if;
    how := 'premium';
  end if;
  if (select count(*) from public.library where account = me and item <> thing) >= 2000 then raise exception 'library full' using errcode = 'P0001'; end if;
  insert into public.library (account, item, got, got_at) values (me, thing, how, now())
    on conflict (account, item) do update set got = excluded.got, got_at = excluded.got_at;
  return how;
end $$;
-- as in 20261229000000_subscriptions.sql, counting what own_item() counts
create or replace function public.premium_used() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'messages', (select count(*) from public.qloudy_asks where account = (select auth.uid()) and asked_at > now() - interval '31 days'),
    'wallpapers', (select count(*) from public.library where account = (select auth.uid()) and (got = 'premium' or got = 'free' and public.is_paid(item)) and item !~ '^(look|theme):' and got_at > now() - interval '30 days'))
$$;

/* ---------- 2. who signed up on the countdown ---------- */
create table public.early_birds (
  account uuid primary key references auth.users on delete cascade,
  number integer not null unique, -- the order they came in; a number never comes back when someone leaves
  cursor text not null check (public.premium_cursor(cursor)),
  theme text not null check (public.premium_theme(theme)),
  opens_at timestamptz not null, -- midnight where they are, as their page said
  joined_at timestamptz not null default now(),
  given_at timestamptz
);
create sequence public.early_bird_numbers as integer owned by public.early_birds.number;
create index early_birds_waiting on public.early_birds (opens_at) where given_at is null;
revoke all on public.early_birds from anon, authenticated;
revoke all on sequence public.early_bird_numbers from anon, authenticated;
grant select on public.early_birds to authenticated;
grant select, delete on public.early_birds to service_role; -- Download my data (export-data)
alter table public.early_birds enable row level security;
create policy "see only your own place" on public.early_birds for select to authenticated using (account = (select auth.uid()));

/** Hands over the presents whose midnight has come: everyone's, or one account's. Twice does no harm. */
create function public.give_early_birds(who uuid default null) returns void language plpgsql security definer set search_path = '' as $$
declare b public.early_birds;
begin
  for b in select * from public.early_birds e where e.given_at is null and e.opens_at <= now() and (who is null or e.account = who) order by e.account for update loop
    insert into public.library as l (account, item, got, got_at) values (b.account, 'look:' || b.cursor, 'gift', now()), (b.account, 'theme:' || b.theme, 'gift', now())
      on conflict (account, item) do update set got = 'gift', got_at = now() where l.got is distinct from 'bought' and l.got is distinct from 'gift'; -- one taken with Premium becomes a present
    if b.number <= 1000 then insert into public.rewards (account, title, about) values (b.account, 'Early bird', 'Signed up before QloudUI opened, on the New Year countdown'); end if;
    update public.early_birds set given_at = now() where account = b.account;
  end loop;
end $$;
revoke execute on function public.give_early_birds(uuid) from public, anon, authenticated;

create function public.early_bird_of(who uuid) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('number', number, 'cursor', cursor, 'theme', theme, 'opens_at', opens_at, 'given_at', given_at) from public.early_birds where account = who
$$;
revoke execute on function public.early_bird_of(uuid) from public, anon, authenticated;

/** Your own place, or null. */
create function public.my_early_bird() returns json language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in' using errcode = '42501'; end if;
  perform public.give_early_birds(auth.uid());
  return public.early_bird_of(auth.uid());
end $$;

/** Sign up, or change your two presents while they're closed. opens: midnight where you are; anything else becomes the nearest midnight there is on Earth. */
create function public.join_early(cursor text, theme text, opens timestamptz) returns json language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid(); first constant timestamptz := '2026-12-31 10:00+00'; last constant timestamptz := '2027-01-01 12:00+00';
  midnight timestamptz := least(last, greatest(first, coalesce(opens, last)));
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  if not coalesce(public.premium_cursor(join_early.cursor) and public.premium_theme(join_early.theme), false) then raise exception 'not a present' using errcode = 'P0001'; end if;
  if now() > last then raise exception 'too late' using errcode = 'P0001'; end if;
  if not exists (select 1 from auth.users u where u.id = me) then raise exception 'sign in' using errcode = '42501'; end if; -- a deleted account's sign-in lives on for up to an hour, and nextval below never gives a number back
  perform pg_advisory_xact_lock(hashtext('early_birds')); -- one at a time, so nobody takes a number twice or wastes one
  if exists (select 1 from public.early_birds e where e.account = me) then
    update public.early_birds e set cursor = join_early.cursor, theme = join_early.theme, opens_at = midnight where e.account = me and e.given_at is null and e.opens_at > now();
  else
    insert into public.early_birds (account, number, cursor, theme, opens_at) values (me, nextval('public.early_bird_numbers'), join_early.cursor, join_early.theme, midnight);
  end if;
  return public.my_early_bird();
end $$;
revoke execute on function public.my_early_bird(), public.join_early(text, text, timestamptz) from public, anon;
grant execute on function public.my_early_bird(), public.join_early(text, text, timestamptz) to authenticated;

do $$ begin -- every five minutes, as midnight comes somewhere every half hour. Without pg_cron the presents come when their owner looks (my_early_bird)
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    perform cron.schedule('early-birds', '*/5 * * * *', 'select public.give_early_birds()');
  end if;
end $$;

commit;
