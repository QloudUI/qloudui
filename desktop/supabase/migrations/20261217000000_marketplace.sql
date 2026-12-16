/*
 * The Marketplace's details, updates, saves, installs and reviews (supabase/README.md, Marketplace). Run after 20261216210000_visit_details.sql.
 * Safe to run before the app is updated: older copies publish without the new columns and never ask for the new tables.
 *   details   what a theme changes, which computers it's for, its kind and version, as its maker's app read them from the file
 *   updates   a maker replaces the file and keeps the link; the version before it stays, and a report says which one it was about
 *   saves     a list only you see; everyone sees how many
 *   installs  counted once for each account, so nobody can push the number up from a browser; signed out, nothing is kept
 *   reviews   1 to 5 stars and a few words, from accounts that installed it, never the maker
 * The new tables point at auth.users, not at profiles: with two ways from themes to profiles the server's API no longer knows which
 * one "themes with their maker" means, and the Marketplace would come up empty in every app already installed.
 */
alter table public.themes
  add column parts text[] not null default '{}' check (cardinality(parts) <= 32 and array_to_string(parts, ',', '?') ~ '^([a-z]{1,20}(,[a-z]{1,20})*)?$'),
  add column platforms text[] not null default '{}' check (cardinality(platforms) <= 2 and platforms <@ array['windows', 'macos']),
  add column category text check (category in ('minimal', 'colourful', 'calm', 'work', 'gaming', 'nature', 'retro', 'other')),
  add column version text check (version ~ '^[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}$'),
  add column format smallint check (format between 1 and 99),
  add column note text not null default '' check (char_length(note) <= 300), -- what changed in this release
  add column release integer not null default 1, -- from here on it's the server's to write: no grant lets an account
  add column updated_at timestamptz,
  add column saves integer not null default 0,
  add column installs integer not null default 0,
  add column reviews integer not null default 0,
  add column stars integer not null default 0; -- all of them added up: the average is stars / reviews
grant insert (parts, platforms, category, version, format) on public.themes to authenticated;
grant update (name, about, file, picture, bytes, parts, platforms, category, version, format, note) on public.themes to authenticated;
create index themes_most_installed on public.themes (installs desc, published_at desc);
create index themes_most_saved on public.themes (saves desc, published_at desc);

create policy "update only your own themes, from your own folder" on public.themes for update to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()) and split_part(file, '/', 1) = owner::text and (picture is null or split_part(picture, '/', 1) = owner::text));

/* ---------- updates ---------- */
create table public.theme_versions (
  theme uuid not null references public.themes on delete cascade,
  release integer not null,
  version text,
  note text not null,
  file text, -- only the newest of these still has its files: the app deletes the older ones, or the folder fills up
  picture text,
  bytes integer not null,
  made_at timestamptz not null,
  replaced_at timestamptz not null default now(),
  primary key (theme, release)
);
alter table public.theme_versions enable row level security;
revoke all on public.theme_versions from anon, authenticated;
grant select on public.theme_versions to anon, authenticated, service_role;
-- the rules on themes apply inside: only those of a theme you can see
create policy "look at the versions of a theme you can see" on public.theme_versions for select using (exists (select 1 from public.themes t where t.id = theme_versions.theme));

create function public.keep_version() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.file = old.file then return new; end if; -- only its words changed
  if (select count(*) from public.theme_versions v join public.themes t on t.id = v.theme where t.owner = old.owner and v.replaced_at > now() - interval '1 hour') >= 10 then
    raise exception 'update limit' using errcode = 'P0001';
  end if;
  if (select count(*) from public.theme_versions where theme = old.id) >= 200 then raise exception 'version limit' using errcode = 'P0001'; end if;
  update public.theme_versions set file = null, picture = null where theme = old.id;
  insert into public.theme_versions (theme, release, version, note, file, picture, bytes, made_at)
    values (old.id, old.release, old.version, old.note, old.file, old.picture, old.bytes, coalesce(old.updated_at, old.published_at));
  new.release := old.release + 1;
  new.updated_at := now();
  return new;
end $$;
create trigger keep_version before update of file on public.themes for each row execute function public.keep_version();

-- which release a report was about, so an update can't make it look unfounded
alter table public.reports add column release integer;
create or replace function public.report_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reports where reporter = new.reporter and created_at > now() - interval '1 day') >= 20 then
    raise exception 'report limit: 20 a day' using errcode = 'P0001';
  end if;
  new.release := (select t.release from public.themes t where t.id = new.theme);
  return new;
end $$;

-- a theme that was updated keeps two versions, each a file and a picture, so a folder holds 80 files now. Delete my account lists up to 100
drop policy "upload into your own folder" on storage.objects;
create policy "upload into your own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'themes' and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 1 -- no folders inside: deleting the account lists one level and must find every file
    and public.my_file_count() < 80);

/* ---------- saves and installs: an account sees only its own ---------- */
create table public.saves (
  account uuid not null default auth.uid() references auth.users on delete cascade,
  theme uuid not null references public.themes on delete cascade,
  created_at timestamptz not null default now(),
  primary key (account, theme)
);
create table public.installs (
  account uuid not null default auth.uid() references auth.users on delete cascade,
  theme uuid not null references public.themes on delete cascade,
  created_at timestamptz not null default now(),
  primary key (account, theme)
);
create index saves_by_theme on public.saves (theme);
create index installs_by_theme on public.installs (theme);

alter table public.saves enable row level security;
alter table public.installs enable row level security;
revoke all on public.saves, public.installs from anon, authenticated;
grant select, insert (theme), delete on public.saves to authenticated;
grant select, insert (theme) on public.installs to authenticated;
grant select on public.saves, public.installs to service_role; -- for Download my data (export-data)

create policy "see only your own saves" on public.saves for select to authenticated using (account = (select auth.uid()));
create policy "take off only your own saves" on public.saves for delete to authenticated using (account = (select auth.uid()));
create policy "save a theme you can see, not your own" on public.saves for insert to authenticated
  with check (account = (select auth.uid()) and exists (select 1 from public.themes t where t.id = saves.theme and t.owner <> (select auth.uid())));
create policy "see only your own installs" on public.installs for select to authenticated using (account = (select auth.uid()));
create policy "count an install of a theme you can see, not your own" on public.installs for insert to authenticated
  with check (account = (select auth.uid()) and exists (select 1 from public.themes t where t.id = installs.theme and t.owner <> (select auth.uid())));

/* ---------- reviews ---------- */
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  theme uuid not null references public.themes on delete cascade,
  account uuid not null default auth.uid() references auth.users on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  words text not null default '' check (char_length(words) <= 500),
  made_at timestamptz not null default now(),
  hidden text check (char_length(btrim(hidden)) between 1 and 300), -- why QloudUI took it off; null: it's on. Its writer still sees it
  unique (theme, account)
);
create index reviews_by_account on public.reviews (account, made_at desc);
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select, insert (theme, stars, words), update (stars, words), delete on public.reviews to authenticated;
grant select on public.reviews to service_role;

-- a row says whose it is, so others read reviews through reviews_of(), which names only people who can be found anyway
create policy "see only your own reviews here" on public.reviews for select to authenticated using (account = (select auth.uid()));
create policy "review a theme you installed, not your own" on public.reviews for insert to authenticated
  with check (account = (select auth.uid()) and exists (select 1 from public.themes t where t.id = reviews.theme and t.owner <> (select auth.uid()))
    and exists (select 1 from public.installs i where i.theme = reviews.theme and i.account = (select auth.uid())));
create policy "change only your own review" on public.reviews for update to authenticated using (account = (select auth.uid())) with check (account = (select auth.uid()));
create policy "take off only your own review, unless QloudUI hid it" on public.reviews for delete to authenticated using (account = (select auth.uid()) and hidden is null);

create function public.review_rules() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and (select count(*) from public.reviews where account = new.account and made_at > now() - interval '1 day') >= 20 then
    raise exception 'review limit: 20 a day' using errcode = 'P0001';
  end if;
  if tg_op = 'UPDATE' and (new.stars, new.words) is distinct from (old.stars, old.words) then new.made_at := now(); end if;
  return new;
end $$;
create trigger review_rules before insert or update on public.reviews for each row execute function public.review_rules();

/** The newest 50 reviews of a theme, and always your own, for whoever can see the theme. A name and a profile only for people whose profile isn't hidden. */
create function public.reviews_of(which uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(one order by at desc), '[]') from (
    select r.made_at as at, jsonb_build_object('id', r.id, 'stars', r.stars, 'words', r.words, 'at', public.day_of(r.made_at), 'hidden', r.hidden, 'yours', mine,
      'by', case when mine or p.open or p.listed then jsonb_build_object('id', p.id, 'name', p.name, 'username', p.username) end) as one
    from public.reviews r
      join public.themes t on t.id = r.theme
      join public.profiles o on o.id = t.owner
      left join public.profiles p on p.id = r.account
      cross join lateral (select coalesce(r.account = (select auth.uid()), false) as mine) m
    where r.theme = which and (r.hidden is null or mine)
      and (t.owner = (select auth.uid()) or (t.hidden is null and o.open and o.show_themes)) -- as the rule on themes says
    order by mine desc, r.made_at desc limit 50
  ) newest
$$;
revoke execute on function public.reviews_of(uuid) from public;
grant execute on function public.reviews_of(uuid) to anon, authenticated;

create table public.review_reports (
  review uuid not null references public.reviews on delete cascade,
  reporter uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review, reporter)
);
alter table public.review_reports enable row level security;
revoke all on public.review_reports from anon, authenticated;
grant select on public.review_reports to service_role;
/** Tell QloudUI about a review. Nobody learns who did. false: there's no such review, or it's your own. */
create function public.report_review(which uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from public.reviews where id = which and account <> me and hidden is null) then return false; end if;
  if (select count(*) from public.review_reports where reporter = me and created_at > now() - interval '1 day') >= 20 then
    raise exception 'report limit: 20 a day' using errcode = 'P0001';
  end if;
  insert into public.review_reports (review, reporter) values (which, me) on conflict do nothing;
  return true;
end $$;
revoke execute on function public.report_review(uuid) from public, anon;
grant execute on function public.report_review(uuid) to authenticated;

/* ---------- the numbers on a theme, written by the server alone ---------- */
-- shortcut: counts every row each time; add or take off one instead when a theme gets past about 100,000
create function public.count_theme() returns trigger language plpgsql security definer set search_path = '' as $$
declare which uuid := coalesce(new.theme, old.theme);
begin
  perform 1 from public.themes where id = which for no key update; -- one at a time, or two at once each miss the other; a plain 'for update' would deadlock with the key check both did first
  update public.themes set
    saves = (select count(*) from public.saves where theme = which),
    installs = (select count(*) from public.installs where theme = which),
    reviews = (select count(*) from public.reviews where theme = which and hidden is null),
    stars = (select coalesce(sum(r.stars), 0) from public.reviews r where r.theme = which and r.hidden is null)
  where id = which;
  return null;
end $$;
create trigger count_theme after insert or delete on public.saves for each row execute function public.count_theme();
create trigger count_theme after insert or delete on public.installs for each row execute function public.count_theme();
create trigger count_theme after insert or update or delete on public.reviews for each row execute function public.count_theme();
