/*
 * Who is in the QloudUI Discord server, and since when (Profile page, Linked up badge). Run after 20261213210000_follows.sql.
 * Only the discord-community function writes here, after asking Discord, so no account can put itself in.
 */
create table public.discord_members (
  account uuid primary key references auth.users (id) on delete cascade,
  joined_at timestamptz not null
);
alter table public.discord_members enable row level security;
revoke all on public.discord_members from anon, authenticated;
grant select, insert, update, delete on public.discord_members to service_role;

-- the same function as in 20261213180000_username_privacy.sql, with one change: the Discord badge is for being in the server, not for linking
create or replace function public.profile_of(who uuid, as_visitor boolean default false) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', p.name, 'username', p.username, 'bio', p.bio, 'avatar', p.avatar, 'joined', public.day_of(u.created_at), 'open', p.open)
    || case when p.open or mine then jsonb_build_object('created_at', p.created_at, 'cover', p.cover, 'links', p.links, 'number', place) else '{}' end
    || case when p.show_badges then jsonb_build_object('badges', jsonb_build_object(
        'early', place <= 100,
        'first', (select public.day_of(published_at) from public.themes where owner = p.id order by published_at limit 1),
        'fifth', (select public.day_of(published_at) from public.themes where owner = p.id order by published_at offset 4 limit 1),
        'premium', exists (select 1 from public.premium where id = p.id and until > now()),
        'discord', (select public.day_of(m.joined_at) from public.discord_members m where m.account = p.id and exists (select 1 from auth.identities where user_id = p.id and provider = 'discord')),
        'rewards', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'title', r.title, 'about', r.about, 'given_at', public.day_of(r.given_at))), '[]') from public.rewards r where r.account = p.id)
      )) else '{}' end
  from public.profiles p
    join auth.users u on u.id = p.id
    cross join lateral (select not as_visitor and p.id = (select auth.uid()) as mine, (select count(*) from public.profiles o where o.created_at <= p.created_at) as place) x
  where p.id = who
$$;
