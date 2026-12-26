/*
 * The Catalogue (docs/catalogue-plan.md, sections 1 and 2): the official items the app's shelves list, apart from `themes`, which is
 * what strangers publish. One row per item; the item's file and picture sit in the public `catalogue` bucket.
 * NOT RUN ANYWHERE, AND NOT NEEDED since 26 Dec 2026: the list and the files are plain files on qloudui.com (docs/catalogue-plan.md, section 11).
 * Anyone, signed in or not, can read the rows that are switched on. Nobody can write but the server's secret key (service_role),
 * which the local upload script uses; the app never holds it. The table has no personal data and no user text, so Delete my account
 * and Download my data need nothing for it.
 */
create table public.catalogue (
  id text primary key check (char_length(id) <= 40 and id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  kind text not null check (kind in ('theme', 'dock', 'taskbar', 'widget', 'island', 'start', 'launcher', 'plugin', 'cursor', 'icons', 'sound', 'motion', 'wallpaper')),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  line text not null default '' check (char_length(line) <= 120),
  tags text[] not null default '{}' check (cardinality(tags) <= 8),
  preview text,
  file text not null,
  bytes integer not null check (bytes between 1 and 5242880), -- the bucket's own limit; the app checks the real file against this number
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'), -- the app checks the file against this before it uses it
  version text not null check (version ~ '^[0-9]+\.[0-9]+\.[0-9]+$'),
  min_app text not null default '0.1.0' check (min_app ~ '^[0-9]+\.[0-9]+\.[0-9]+$'),
  systems text[] not null default '{windows}' check (cardinality(systems) >= 1 and systems <@ array['windows', 'mac']),
  popular integer not null default 0 check (popular >= 0),
  added date not null default current_date,
  disabled boolean not null default false, -- a kill switch: an item switched off is gone from every shelf at once
  check (file = kind || '/' || id || '/' || version || '/item.json'),
  check (preview is null or preview = kind || '/' || id || '/' || version || '/preview.webp')
);
create index catalogue_kind_added on public.catalogue (kind, added desc);

-- policies alone don't take back Supabase's default grants, so start from none
revoke all on public.catalogue from anon, authenticated;
grant select on public.catalogue to anon, authenticated;
grant select, insert, update, delete on public.catalogue to service_role;
alter table public.catalogue enable row level security;
-- the only policy there is: no insert, update or delete policy exists for anyone, and service_role skips policies
create policy "anyone can look at items that are on" on public.catalogue for select to anon, authenticated using (not disabled);

-- the bucket: public to read, 5 MB a file, only the kinds of file an item is made of
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalogue', 'catalogue', true, 5242880, array['application/json', 'image/webp', 'image/png', 'audio/ogg', 'image/x-icon', 'application/x-navi-animation'])
on conflict (id) do nothing;
-- reading is open; there is no insert, update or delete policy on this bucket, so only service_role can put a file in or take one out
create policy "anyone can read the catalogue's files" on storage.objects for select to anon, authenticated using (bucket_id = 'catalogue');
