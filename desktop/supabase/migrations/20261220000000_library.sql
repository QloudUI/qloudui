/*
 * Your library: what you saved for later and what you own, of the things QloudUI made (supabase/README.md, Library). Run after
 * 20261214200000_qloudy.sql, as one block. What other people published stays in public.saves and public.installs.
 * Looking needs no account; downloading needs a free one. An account can only read its rows: own_item() decides what it may own.
 * Nothing here takes money. When payments open, the payment's own webhook writes a row with got = 'bought', with the secret key.
 */
begin;

-- what costs money, and how much. Anything that isn't in here is free. Put a thing in here before its picture is shown anywhere, and
-- never something that was free: who got it for free would lose it. shortcut: only wallpapers; a paid theme needs its file kept closed too
create table public.paid_items (
  item text primary key check (item ~ '^wall:[a-z0-9-]{1,40}$'),
  cents integer not null check (cents between 50 and 10000), -- euro cents
  added_at timestamptz not null default now()
);
create table public.library (
  account uuid not null references auth.users on delete cascade,
  item text not null check (item ~ '^(wall|look):[a-z0-9-]{1,60}$'),
  saved boolean not null default false, -- for later. It gives no right to the file
  got text check (got in ('free', 'premium', 'bought')), -- null: only saved. 'premium': taken while subscribed, and yours for good
  got_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (account, item),
  check ((got is null) = (got_at is null))
);
alter table public.paid_items enable row level security;
alter table public.library enable row level security;
revoke all on public.paid_items, public.library from anon, authenticated;
grant select on public.paid_items to anon, authenticated;
grant select on public.library to authenticated;
grant select, insert, update, delete on public.paid_items, public.library to service_role;
create policy "prices are for everyone" on public.paid_items for select using (true);
create policy "see only your own library" on public.library for select to authenticated using (account = (select auth.uid()));

-- 'free' on a paid thing is a claim someone made before it had a price, so it doesn't count
create function public.owns(who uuid, thing text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.library l where l.account = who and l.item = thing and l.got is not null
    and (l.got <> 'free' or not exists (select 1 from public.paid_items p where p.item = thing)))
$$;
revoke execute on function public.owns(uuid, text) from public, anon, authenticated;

create function public.save_item(thing text, keep boolean) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('library' || me::text));
  if keep then
    if (select count(*) from public.library where account = me and item <> thing) >= 2000 then raise exception 'library full' using errcode = 'P0001'; end if;
    insert into public.library (account, item, saved) values (me, thing, true) on conflict (account, item) do update set saved = true;
  else
    update public.library set saved = false where account = me and item = thing;
    delete from public.library where account = me and item = thing and got is null;
  end if;
end $$;

-- before a download. Says how you own it: 'free', 'premium' or 'bought'. Asking again for what you own changes nothing
create function public.own_item(thing text) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); how text := 'free';
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('library' || me::text)); -- one at a time per account, so several at once are all counted
  if public.owns(me, thing) then return (select got from public.library where account = me and item = thing); end if;
  if exists (select 1 from public.paid_items where item = thing) then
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
revoke execute on function public.save_item(text, boolean), public.own_item(text) from public, anon;
grant execute on function public.save_item(text, boolean), public.own_item(text) to authenticated;

-- the closed bucket for the pictures: free/<id>.webp and paid/<id>.webp in 4K, mid/<id>.webp the large preview. No public address, so a
-- visitor only has the small ones on the website. The preview opens for any account. A free 4K one opens for whoever downloaded it. A
-- paid one only for who took it with Premium or bought it, also while its price is missing: it never opens by mistake
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('walls', 'walls', false, 10485760, array['image/webp']);
create function public.may_open(path text) returns boolean language sql stable security definer set search_path = '' as $$
  select path ~ '^mid/[a-z0-9-]{1,40}\.webp$' and auth.uid() is not null or path ~ '^(free|paid)/[a-z0-9-]{1,40}\.webp$' and exists (select 1 from public.library l where l.account = auth.uid()
    and l.item = 'wall:' || substring(path from '^[a-z]+/(.+)\.webp$') and (l.got in ('premium', 'bought') or (l.got = 'free' and path like 'free/%')))
$$;
revoke execute on function public.may_open(text) from public, anon;
grant execute on function public.may_open(text) to authenticated;
-- only a real download: without the operation an owner could also make a link that works for anyone, for years
create policy "open the wallpapers you may see" on storage.objects for select to authenticated
  using (bucket_id = 'walls' and storage.operation() = 'storage.object.get_authenticated' and public.may_open(name));

commit;
