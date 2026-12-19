-- Profiles can also link Facebook, Threads, LinkedIn, Pinterest and Bluesky. The rest of the rule is the one in 20261213120000_profile_details.sql.
-- Run it in the SQL editor before the site that offers them goes live: until then, saving one of these is turned down.
create or replace function public.links_ok(links jsonb) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(links) <> 'object' then false else not exists (
    select 1 from jsonb_each(links) as l (site, typed) where not case
      when jsonb_typeof(typed) <> 'string' then false
      when site = 'website' then char_length(typed #>> '{}') <= 200 and typed #>> '{}' ~ '^https://([a-z0-9-]+\.)+[a-z][a-z0-9-]+(/[^[:space:]"<>\\]*)?$'
      when site in ('instagram', 'x', 'tiktok', 'youtube', 'twitch', 'github', 'reddit', 'deviantart', 'behance', 'dribbble', 'facebook', 'threads', 'linkedin', 'pinterest', 'bluesky') then typed #>> '{}' ~ '^[A-Za-z0-9._-]{1,50}$'
      else false end
  ) end
$$;
