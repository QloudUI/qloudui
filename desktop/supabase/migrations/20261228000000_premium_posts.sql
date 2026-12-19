-- Premium posts: QloudUI's own account can post a wallpaper as Premium (supabase/README.md, Library). Its marked preview and its clean
-- preview stay as any post's; its original opens only for its poster and for who took it with Premium or bought it, as a paid library
-- picture. Only the server sets it (check-submission, which also says no to anyone else and to a picture under 4K): nobody signed in can
-- write to themes. Its price, when there is one, goes in paid_items as post:<id>. Run it as one block, before check-submission goes out.
begin;

alter table public.themes add column paid boolean not null default false;
alter table public.submissions add column premium boolean not null default false; -- what the poster asked for; a second try asks the same

-- a post in the library and in the price list: post:<its id>
alter table public.library drop constraint library_item_check;
alter table public.library add constraint library_item_check check (item ~ '^(wall|look):[a-z0-9-]{1,60}$' or item ~ '^post:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');
alter table public.paid_items drop constraint paid_items_item_check;
alter table public.paid_items add constraint paid_items_item_check check (item ~ '^wall:[a-z0-9-]{1,40}$' or item ~ '^post:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');

-- costs money: it has a price, or it's a post marked Premium, also while its price is missing
create function public.is_paid(thing text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.paid_items p where p.item = thing)
    or thing ~ '^post:' and exists (select 1 from public.themes t where t.paid and 'post:' || t.id::text = thing)
$$;
revoke execute on function public.is_paid(text) from public, anon, authenticated;

-- as in 20261220000000_library.sql, with is_paid
create or replace function public.owns(who uuid, thing text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.library l where l.account = who and l.item = thing and l.got is not null
    and (l.got <> 'free' or not public.is_paid(thing)))
$$;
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
    if (select count(*) from public.library where account = me and got = 'premium' and got_at > now() - interval '30 days') >= 30 then
      raise exception 'premium limit' using errcode = 'P0001';
    end if;
    how := 'premium';
  end if;
  if (select count(*) from public.library where account = me and item <> thing) >= 2000 then raise exception 'library full' using errcode = 'P0001'; end if;
  insert into public.library (account, item, got, got_at) values (me, thing, how, now())
    on conflict (account, item) do update set got = excluded.got, got_at = excluded.got_at;
  return how;
end $$;

-- a post's file opens when it's free, for its poster, or for who owns it. Paid as own_item() reads it, so a price alone closes it too
create function public.may_get_post(theme uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.themes t where t.id = theme and (not public.is_paid('post:' || t.id::text) or t.owner = auth.uid() or public.owns(auth.uid(), 'post:' || t.id::text)))
$$;
revoke execute on function public.may_get_post(uuid) from public, anon;
grant execute on function public.may_get_post(uuid) to authenticated;

-- as in 20261225000000_profile_sky_clean_previews.sql: the clean preview stays open to every account, the original of a Premium post doesn't
drop policy "download what you can see" on storage.objects;
create policy "download what you can see" on storage.objects for select to authenticated
  using (bucket_id = 'published' and public.is_download()
    and (exists (select 1 from public.themes t where t.file = objects.name and public.may_get_post(t.id))
      or exists (select 1 from public.theme_versions v where v.file = objects.name and public.may_get_post(v.theme))
      or exists (select 1 from public.themes t where t.kind = 'wallpaper' and regexp_replace(t.file, '\.[a-z]+$', '.look.jpg') = objects.name)));

commit;
