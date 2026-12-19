/*
 * Submitting to the Marketplace (supabase/README.md, Submissions). Run after 20261217000000_marketplace.sql, as one block.
 * Until now an account put its theme on the Marketplace itself, and replaced it itself. From here on it can only hand one in, new or
 * as an update: the file goes to a closed bucket nobody else can read, the check-submission function opens and checks it, and only
 * that function puts it on the Marketplace. Copies of the app from before this can still browse, install, save and review, but
 * publishing and updating in them stops: that's the point.
 * What's already published stays as it is.
 */
begin;

-- not only themes: a look, a widget or a plugin too. sha256: the file's fingerprint, which the app checks before using it
alter table public.themes
  add column kind text not null default 'theme' check (kind in ('theme', 'dock', 'taskbar', 'widget', 'island', 'start', 'launcher', 'plugin')),
  add column sha256 text check (sha256 ~ '^[0-9a-f]{64}$'),
  drop constraint themes_file_check,
  add constraint themes_file_check check (file ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(crackedui|json)$'),
  drop constraint themes_picture_check,
  -- .cover.jpg: a picture the check has seen. No account may upload under that name, so it can't be swapped afterwards
  add constraint themes_picture_check check (picture ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}(\.cover)?\.jpg$');

-- nobody publishes or updates past the check: the server alone writes a row (taking your own down stays yours)
revoke insert, update on public.themes from authenticated; -- on a table this takes the rights on single columns too
drop policy "publish as yourself, into your own folder" on public.themes;
drop policy "update only your own themes, from your own folder" on public.themes;
grant select, insert, update on public.themes to service_role;

-- an account's own uploads into the public bucket are profile pictures only: at most 10, and never in the place of a picture on
-- the Marketplace. With 20 things of two versions each, a file and a picture, a folder stays under the 100 that Delete my account lists
create function public.my_loose_files() returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from storage.objects o where o.bucket_id = 'themes' and (storage.foldername(o.name))[1] = (select auth.uid())::text
    and not exists (select 1 from public.themes t where o.name in (t.file, t.picture))
    and not exists (select 1 from public.theme_versions v where o.name in (v.file, v.picture))
$$;
create function public.is_published(path text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.themes t where path in (t.file, t.picture)) or exists (select 1 from public.theme_versions v where path in (v.file, v.picture))
$$;
revoke execute on function public.my_loose_files(), public.is_published(text) from public, anon;
grant execute on function public.my_loose_files(), public.is_published(text) to authenticated;
drop policy "upload into your own folder" on storage.objects;
create policy "upload your own pictures" on storage.objects for insert to authenticated
  with check (bucket_id = 'themes' and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 1 -- no folders inside: deleting the account lists one level and must find every file
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$' -- never .cover.jpg, the server's own
    and not public.is_published(name) -- a picture from before this file, which has the plain name
    and public.my_loose_files() < 10);

-- a name that passes for QloudUI's can't be published under, so it can't be taken afterwards either. Only for what an account writes
-- itself: the first profile is made by start_profile(), and the SQL editor may still give such a name out
create function public.own_name() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user = 'authenticated' and (tg_op = 'INSERT' or new.name is distinct from old.name)
    and regexp_replace(translate(lower(normalize(new.name, NFKD)), 'ԛӏіιоοսυԁсаαекκ', 'qliioouudcaaekk'), '[^a-z0-9]', '', 'g') ~ 'q[li1][o0]ud|cloudui|crackedui' then
    raise exception 'reserved name' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger own_name before insert or update of name on public.profiles for each row execute function public.own_name();

create table public.submissions (
  id uuid primary key, -- names its files, and becomes the theme's id when it's a new one
  owner uuid not null references auth.users on delete cascade, -- not profiles: the marketplace SQL says why there's one way there
  over uuid, -- an update to this one. Not a reference: if taking that down took this with it, the count of 10 an hour would start again
  kind text not null check (char_length(kind) <= 20),
  name text not null default '' check (char_length(name) <= 60),
  about text not null default '' check (char_length(about) <= 300),
  note text not null default '' check (char_length(note) <= 300), -- what's new in an update
  category text check (char_length(category) <= 20),
  state text not null default 'checking' check (state in ('checking', 'published', 'refused')),
  problems text[] not null default '{}', -- why it was refused, in words its maker reads
  tries smallint not null default 0, -- how often a check was started on it, and when last: claim_submission
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  checked_at timestamptz
);
create index submissions_by_owner on public.submissions (owner, created_at desc);
alter table public.submissions enable row level security;
revoke all on public.submissions from anon, authenticated;
grant select on public.submissions to authenticated; -- reading only: no account can say its own submission passed
grant select, insert, update on public.submissions to service_role;
create policy "see only your own submissions" on public.submissions for select to authenticated using (owner = (select auth.uid()));

-- at most 10 an hour per account, refused ones included, so nobody can try the check over and over
create function public.submission_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.owner::text)); -- one at a time per account, so several sent at once are all counted
  if (select count(*) from public.submissions where owner = new.owner and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'submission limit: 10 an hour' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger submission_limit before insert on public.submissions for each row execute function public.submission_limit();

-- one check at a time per submission, and three at most, so the same request sent over and over can't use up the server or get in
-- its own way. 'go': check it. 'wait': another request is at it. 'spent': three didn't finish. Seven minutes is longer than a function may run, on any plan
create function public.claim_submission(one uuid) returns text language plpgsql set search_path = '' as $$
begin
  update public.submissions set tries = tries + 1, claimed_at = now()
    where id = one and state = 'checking' and tries < 3 and (claimed_at is null or claimed_at < now() - interval '7 minutes');
  if found then return 'go'; end if;
  return case when exists (select 1 from public.submissions where id = one and state = 'checking' and tries >= 3
    and (claimed_at is null or claimed_at < now() - interval '7 minutes')) then 'spent' else 'wait' end;
end $$;
revoke execute on function public.claim_submission(uuid) from public, anon, authenticated;
grant execute on function public.claim_submission(uuid) to service_role;

-- at most 20 things per account, and 10 new ones an hour as before
create or replace function public.publish_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.owner::text));
  if (select count(*) from public.themes where owner = new.owner) >= 20 then
    raise exception 'publish limit: 20 things' using errcode = 'P0001';
  end if;
  if (select count(*) from public.themes where owner = new.owner and published_at > now() - interval '1 hour') >= 10 then
    raise exception 'publish limit: 10 themes an hour' using errcode = 'P0001';
  end if;
  return new;
end $$;

-- the closed bucket: not public, so a file waiting for its check has no address anyone could open. 20 MB, so a check fits in the
-- processor time and memory Supabase gives a function
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('submissions', 'submissions', false, 20971520, array['application/octet-stream', 'image/jpeg']);
create function public.my_waiting_count() returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from storage.objects where bucket_id = 'submissions' and (storage.foldername(name))[1] = (select auth.uid())::text
$$;
revoke execute on function public.my_waiting_count() from public, anon;
grant execute on function public.my_waiting_count() to authenticated;
create policy "hand in to your own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 1 and public.my_waiting_count() < 4); -- two submissions at a time, each with its picture
create policy "see your own waiting files" on storage.objects for select to authenticated
  using (bucket_id = 'submissions' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "take back your own waiting files" on storage.objects for delete to authenticated
  using (bucket_id = 'submissions' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;
