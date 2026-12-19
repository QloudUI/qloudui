/*
 * Likes on the pictures of Qloudy Verse (qloudui.com/verse), and the ranking made from them. Run after 20261220000000_library.sql, as one
 * block. Everyone sees how many likes a picture has; liking takes a free account, one like per account and picture. Nobody sees who
 * liked what, except you for your own. There are no comments.
 */
begin;

create table public.likes (
  account uuid not null references auth.users on delete cascade,
  item text not null check (item ~ '^wall:[a-z0-9-]{1,40}$'),
  created_at timestamptz not null default now(),
  primary key (account, item)
);
create index likes_newest on public.likes (created_at);
create index likes_item on public.likes (item);
alter table public.likes enable row level security;
revoke all on public.likes from anon, authenticated;
grant select on public.likes to authenticated;
grant select, insert, update, delete on public.likes to service_role;
create policy "see only your own likes" on public.likes for select to authenticated using (account = (select auth.uid()));

create function public.item_likes(thing text) returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.likes where item = thing
$$;
-- like a picture, or take it back. Only a picture that is really in the library, so made-up names can't fill the ranking. Returns its likes now
create function public.like_item(thing text, keep boolean) returns integer language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'sign in' using errcode = '42501'; end if;
  if keep then
    if not exists (select 1 from storage.objects where bucket_id = 'walls' and name = 'mid/' || substring(thing from '^wall:(.+)$') || '.webp') then
      raise exception 'no such picture' using errcode = 'P0001';
    end if;
    insert into public.likes (account, item) values (me, thing) on conflict do nothing;
  else
    delete from public.likes where account = me and item = thing;
  end if;
  return public.item_likes(thing);
end $$;
-- the ranking: likes given in that time. Weeks start on Monday, in UTC. With the same number, the one that got there first is higher
create function public.top_items(span text) returns table (item text, likes integer) language sql stable security definer set search_path = '' as $$
  with said as (select date_trunc('week', now() at time zone 'utc') at time zone 'utc' as week, date_trunc('month', now() at time zone 'utc') at time zone 'utc' as month)
  select l.item, count(*)::int from public.likes l, said
  where case span when 'week' then l.created_at >= said.week when 'month' then l.created_at >= said.month when 'all' then true
    when 'last week' then l.created_at >= said.week - interval '7 days' and l.created_at < said.week else false end
  group by l.item order by count(*) desc, max(l.created_at), l.item limit 100
$$;
revoke execute on function public.like_item(text, boolean), public.item_likes(text), public.top_items(text) from public;
grant execute on function public.like_item(text, boolean) to authenticated;
grant execute on function public.item_likes(text), public.top_items(text) to anon, authenticated;

commit;
