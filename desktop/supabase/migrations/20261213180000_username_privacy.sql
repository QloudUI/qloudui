-- Usernames (one owner each), public or private profiles, and the badge switch.
-- Run after 20261213120000_profile_details.sql. It's safe to run before or after the app itself is updated.

-- Profiles made until now were made by picking "the name people see on the themes you publish", so they stay public.
-- New ones are made at the first sign-in, before anyone has chosen anything, so they start private (GDPR article 25).
alter table public.profiles
  add column username text unique check (username ~ '^[a-z0-9_]{3,20}$'),
  add column open boolean not null default true,
  add column show_badges boolean not null default false; -- badges can tell people you have Premium or linked Discord, so it's your choice to show them
alter table public.profiles alter column open set default false;

-- names that could pass for QloudUI itself, also with digits or _ in between (q_loudui) or digits as letters (ql0udui, supp0rt)
create function public.reserved_username(u text) returns boolean language sql immutable set search_path = '' as $$
  select bool_or(n ~ '(qloud|cloudui|crackedui)' or n in ('admin', 'administrator', 'anonymous', 'everyone', 'help', 'mod', 'moderator', 'official', 'owner', 'root', 'security', 'staff', 'support', 'system', 'team'))
  from (select regexp_replace(t, '[0-9_]', '', 'g') from unnest(array[u, translate(u, '01345', 'oieas'), translate(u, '01345', 'oleas')]) t) s(n)
$$;

/* The username closest to what was asked for that no one has: the same one back means it's free. It also makes the first one,
   from a name or the start of an email address. Letters, digits and _ only, so two names can't look alike (no Cyrillic "а"). */
create function public.free_username(want text) returns text language plpgsql volatile security definer set search_path = '' as $$
declare base text := left(regexp_replace(lower(normalize(coalesce(want, ''), NFKD)), '[^a-z0-9_]', '', 'g'), 20); u text; n int := 1;
begin
  if char_length(base) < 3 then base := base || 'cloud'; end if; -- "Li", or a name in another alphabet
  if public.reserved_username(base) then base := 'cloud'; end if;
  u := base;
  while exists (select 1 from public.profiles where username = u) loop
    n := n + 1;
    u := left(base, 16) || case when n < 10 then n else floor(1000 + random() * 9000)::int end;
  end loop;
  return u;
end $$;
revoke execute on function public.free_username(text) from public, anon;
grant execute on function public.free_username(text) to authenticated;

-- a profile always has a username, also one made by an older copy of the app; and no one takes a reserved one (the SQL editor can give them out)
create function public.give_username() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.username is null then new.username := public.free_username(new.name);
  elsif (select auth.uid()) is not null and public.reserved_username(new.username) and (tg_op = 'INSERT' or new.username is distinct from old.username) then
    raise exception 'reserved username' using errcode = '23505'; -- the same answer as a taken one
  end if;
  return new;
end $$;
create trigger give_username before insert or update of username on public.profiles for each row execute function public.give_username();

do $$ declare p record; begin -- one at a time, oldest first, so each sees the ones before it
  for p in select id from public.profiles order by created_at loop update public.profiles set username = null where id = p.id; end loop;
end $$;
alter table public.profiles alter column username set not null;
grant update (username, open, show_badges) on public.profiles to authenticated; -- which row: the rename policy already says only your own

-- The first sign-in makes a private profile: name and username from the Google name, or from the start of the email address.
create function public.start_profile() returns setof public.profiles language plpgsql volatile security definer set search_path = '' as $$
declare u auth.users; given text; handle text;
begin
  select * into u from auth.users where id = (select auth.uid());
  if not found then raise exception 'sign in first' using errcode = '42501'; end if;
  given := nullif(btrim(left(btrim(coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')), 40)), '');
  for i in 1..5 loop
    handle := public.free_username(coalesce(given, split_part(split_part(u.email, '@', 1), '+', 1)));
    begin
      insert into public.profiles (id, name, username) values (u.id, coalesce(given, handle), handle) on conflict (id) do nothing;
      exit;
    exception when unique_violation then null; -- someone took it in between: ask for the next one
    end;
  end loop;
  return query select * from public.profiles where id = u.id;
end $$;
revoke execute on function public.start_profile() from public, anon;
grant execute on function public.start_profile() to authenticated;

-- Private means private to the server: the row itself can't be read, and its themes leave the Marketplace until it opens again.
drop policy "anyone can look at profiles" on public.profiles;
create policy "look at public profiles and your own" on public.profiles for select using (open or id = (select auth.uid()));
drop policy "anyone can look at published themes" on public.themes;
create policy "look at themes of public profiles and your own" on public.themes for select
  using (owner = (select auth.uid()) or exists (select 1 from public.profiles p where p.id = themes.owner and p.open));

-- the day, never the hour: noon, so it reads as the same day in every time zone
create function public.day_of(t timestamptz) returns text language sql immutable set search_path = '' as $$ select to_char(t at time zone 'UTC', 'YYYY-MM-DD') || 'T12:00:00Z' $$;

/* The one way to see a profile that isn't yours. Private: photo, name, username, bio and the day they joined, nothing else.
   Badges come with it only if their owner shows them, and then only what a badge says: one of the first 100, not which; the days
   of the first and fifth theme, not how many there are. as_visitor lets you check your own the way others get it. */
create function public.profile_of(who uuid, as_visitor boolean default false) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', p.name, 'username', p.username, 'bio', p.bio, 'avatar', p.avatar, 'joined', public.day_of(u.created_at), 'open', p.open)
    || case when p.open or mine then jsonb_build_object('created_at', p.created_at, 'cover', p.cover, 'links', p.links, 'number', place) else '{}' end
    || case when p.show_badges then jsonb_build_object('badges', jsonb_build_object(
        'early', place <= 100,
        'first', (select public.day_of(published_at) from public.themes where owner = p.id order by published_at limit 1),
        'fifth', (select public.day_of(published_at) from public.themes where owner = p.id order by published_at offset 4 limit 1),
        'premium', exists (select 1 from public.premium where id = p.id and until > now()),
        'discord', (select public.day_of(min(created_at)) from auth.identities where user_id = p.id and provider = 'discord'),
        'rewards', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'title', r.title, 'about', r.about, 'given_at', public.day_of(r.given_at))), '[]') from public.rewards r where r.account = p.id)
      )) else '{}' end
  from public.profiles p
    join auth.users u on u.id = p.id
    cross join lateral (select not as_visitor and p.id = (select auth.uid()) as mine, (select count(*) from public.profiles o where o.created_at <= p.created_at) as place) x
  where p.id = who
$$;
revoke execute on function public.profile_of(uuid, boolean) from public;
grant execute on function public.profile_of(uuid, boolean) to anon, authenticated;
