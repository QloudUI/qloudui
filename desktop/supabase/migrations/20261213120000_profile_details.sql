-- Profile details: a photo, a cover, a line about you, and where else you are. All public, like the name; only the owner changes them.
-- The two pictures go into the account's own folder of the themes bucket, so its upload rules, its 40-file limit and Delete my
-- account (which empties that folder) cover them with nothing new.

-- A link is a name on a site QloudUI knows, never a whole address, so a profile can't dress up a bad address as someone's Instagram.
-- The one exception is website: https only, and the page shows its real host. The app checks the same way (src/profile-links.ts).
create function public.links_ok(links jsonb) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(links) <> 'object' then false else not exists (
    select 1 from jsonb_each(links) as l (site, typed) where not case
      when jsonb_typeof(typed) <> 'string' then false
      when site = 'website' then char_length(typed #>> '{}') <= 200 and typed #>> '{}' ~ '^https://([a-z0-9-]+\.)+[a-z][a-z0-9-]+(/[^[:space:]"<>\\]*)?$'
      when site in ('instagram', 'x', 'tiktok', 'youtube', 'twitch', 'github', 'reddit', 'deviantart', 'behance', 'dribbble') then typed #>> '{}' ~ '^[A-Za-z0-9._-]{1,50}$'
      else false end
  ) end
$$;

alter table public.profiles
  add column bio text not null default '' check (char_length(bio) <= 160),
  add column avatar text,
  add column cover text,
  add column links jsonb not null default '{}' check (public.links_ok(links)),
  -- only a picture in your own folder, named the way the app names them
  add constraint own_avatar check (avatar ~ ('^' || id::text || '/[0-9a-f-]{36}\.jpg$')),
  add constraint own_cover check (cover ~ ('^' || id::text || '/[0-9a-f-]{36}\.jpg$'));

grant update (bio, avatar, cover, links) on public.profiles to authenticated; -- which row: the rename policy already says only your own
