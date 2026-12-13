/*
 * Who sees what (Profile page, Edit profile, Privacy). Run after 20261213230000_discord_members.sql. Safe to run before or after the app is updated.
 *   public   open              everyone sees the profile, less the parts you switch off here
 *   private  listed, not open  everyone sees only your card, also in the lists of people you follow or who follow you
 *   hidden   neither           no list names you; someone who has your link gets the card
 * Anyone with a profile can follow any of the three. It shows them nothing more.
 * Profiles that were private become hidden: until now no list named them, so nothing about them shows that didn't before. New ones
 * start hidden too (GDPR article 25: nothing is shown until you choose it).
 */
alter table public.profiles
  add column listed boolean not null default false,
  add column show_themes boolean not null default true, -- these three were on every public profile until now
  add column show_followers boolean not null default true,
  add column show_following boolean not null default true,
  add column show_discord boolean not null default false; -- no one else has seen a Discord name until now
grant update (listed, show_themes, show_followers, show_following, show_discord) on public.profiles to authenticated; -- which row: the rename policy already says only your own

-- themes switched off leave the Marketplace too: there they'd still say who made them
drop policy "look at themes of public profiles and your own" on public.themes;
create policy "look at themes their maker shows and your own" on public.themes for select
  using (owner = (select auth.uid()) or exists (select 1 from public.profiles p where p.id = themes.owner and p.open and p.show_themes));

drop policy "follow as yourself, and only a public profile" on public.follows;
create policy "follow as yourself" on public.follows for insert to authenticated with check (follower = (select auth.uid()));

/* As before (20261213230000_discord_members.sql), and for a public profile: whether it shows its themes, and the linked Discord
   account's name when its owner shows it. The badges don't tell about themes their owner doesn't show. Never whether a closed
   profile is private or hidden. */
create or replace function public.profile_of(who uuid, as_visitor boolean default false) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', p.name, 'username', p.username, 'bio', p.bio, 'avatar', p.avatar, 'joined', public.day_of(u.created_at), 'open', p.open)
    || case when p.open or mine then jsonb_build_object('created_at', p.created_at, 'cover', p.cover, 'links', p.links, 'number', place, 'themes', p.show_themes) else '{}' end
    || case when p.open and p.show_discord then jsonb_build_object('discord_name', (
        select left(coalesce('@' || nullif(i.identity_data ->> 'full_name', ''), i.identity_data -> 'custom_claims' ->> 'global_name'), 60)
        from auth.identities i where i.user_id = p.id and i.provider = 'discord' limit 1)) else '{}' end
    || case when p.show_badges then jsonb_build_object('badges', jsonb_build_object(
        'early', place <= 100,
        'first', (select public.day_of(published_at) from public.themes where owner = p.id and p.show_themes order by published_at limit 1),
        'fifth', (select public.day_of(published_at) from public.themes where owner = p.id and p.show_themes order by published_at offset 4 limit 1),
        'premium', exists (select 1 from public.premium where id = p.id and until > now()),
        'discord', (select public.day_of(m.joined_at) from public.discord_members m where m.account = p.id and exists (select 1 from auth.identities where user_id = p.id and provider = 'discord')),
        'rewards', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'title', r.title, 'about', r.about, 'given_at', public.day_of(r.given_at))), '[]') from public.rewards r where r.account = p.id)
      )) else '{}' end
  from public.profiles p
    join auth.users u on u.id = p.id
    cross join lateral (select not as_visitor and p.id = (select auth.uid()) as mine, (select count(*) from public.profiles o where o.created_at <= p.created_at) as place) x
  where p.id = who
$$;

/* As before (20261213210000_follows.sql), but a list its owner switched off isn't there at all, and others see a follow only when both
   people show it: someone who hides who they follow isn't in anyone's followers, or the list could be put together from the other side.
   Hidden people are in no list but those of the people they follow or who follow them, so either can end it. */
create or replace function public.follows_of(who uuid, as_visitor boolean default false) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('yours', exists (select 1 from public.follows where follower = (select auth.uid()) and followed = me.id))
    || case when me.open or mine then ('{"followers": {"n": 0, "list": []}, "following": {"n": 0, "list": []}}'::jsonb || coalesce((
      select jsonb_object_agg(side, jsonb_build_object('n', n, 'list', list)) from (
        select side, count(*) as n, jsonb_agg(person order by nth) filter (where nth <= 100) as list from (
          select f.side, row_number() over (partition by f.side order by f.created_at desc, p.id) as nth,
            jsonb_build_object('id', p.id, 'name', p.name, 'username', p.username, 'avatar', p.avatar, 'open', p.open,
              'yours', exists (select 1 from public.follows where follower = (select auth.uid()) and followed = p.id)) as person
          from (
            select 'followers' as side, follower as id, created_at from public.follows where followed = me.id
            union all select 'following', followed, created_at from public.follows where follower = me.id
          ) f join public.profiles p on p.id = f.id
          where mine or p.id = (select auth.uid()) or ((p.open or p.listed) and case f.side when 'followers' then p.show_following else p.show_followers end)
        ) people group by side
      ) sides), '{}')) - array_remove(array[case when not (mine or me.show_followers) then 'followers' end, case when not (mine or me.show_following) then 'following' end], null) else '{}' end
  from public.profiles me cross join lateral (select coalesce(not as_visitor and me.id = (select auth.uid()), false) as mine) m -- false, not null, when signed out: the switches above negate it
  where me.id = who
$$;
