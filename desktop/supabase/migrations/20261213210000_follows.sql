/*
 * Followers and following (Profile page). Run after 20261213180000_username_privacy.sql.
 * Anyone with a profile can follow a public one. Who follows whom is open only between public profiles: a private person is seen by
 * the people they follow, so those can take them off, and by no one else.
 */
create table public.follows (
  follower uuid not null references public.profiles on delete cascade,
  followed uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower, followed),
  check (follower <> followed)
);
create index follows_followed on public.follows (followed); -- the other direction is the primary key's

alter table public.follows enable row level security;
revoke all on public.follows from anon, authenticated;
grant select (follower, followed), insert (follower, followed), delete on public.follows to authenticated; -- never the time: follows_of only uses it for the order
grant select on public.follows to service_role; -- for Download my data (export-data)

create policy "see only follows you're part of" on public.follows for select to authenticated using ((select auth.uid()) in (follower, followed));
create policy "follow as yourself, and only a public profile" on public.follows for insert to authenticated
  with check (follower = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = follows.followed and p.open));
create policy "stop following, or take off a follower" on public.follows for delete to authenticated using ((select auth.uid()) in (follower, followed));

/* Who follows this profile and who it follows: how many, and the newest 100 of each. `yours` says whether you follow them.
   Others get only the public people, and nothing but `yours` when the profile is private. You always see yourself.
   as_visitor lets you check your own the way others get it. */
create function public.follows_of(who uuid, as_visitor boolean default false) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('yours', exists (select 1 from public.follows where follower = (select auth.uid()) and followed = me.id))
    || case when me.open or mine then '{"followers": {"n": 0, "list": []}, "following": {"n": 0, "list": []}}'::jsonb || coalesce((
      select jsonb_object_agg(side, jsonb_build_object('n', n, 'list', list)) from (
        select side, count(*) as n, jsonb_agg(person order by nth) filter (where nth <= 100) as list from (
          select f.side, row_number() over (partition by f.side order by f.created_at desc, p.id) as nth,
            jsonb_build_object('id', p.id, 'name', p.name, 'username', p.username, 'avatar', p.avatar, 'open', p.open,
              'yours', exists (select 1 from public.follows where follower = (select auth.uid()) and followed = p.id)) as person
          from (
            select 'followers' as side, follower as id, created_at from public.follows where followed = me.id
            union all select 'following', followed, created_at from public.follows where follower = me.id
          ) f join public.profiles p on p.id = f.id
          where p.open or mine or p.id = (select auth.uid())
        ) people group by side
      ) sides), '{}') else '{}' end
  from public.profiles me cross join lateral (select not as_visitor and me.id = (select auth.uid()) as mine) m
  where me.id = who
$$;
revoke execute on function public.follows_of(uuid, boolean) from public;
grant execute on function public.follows_of(uuid, boolean) to anon, authenticated;
