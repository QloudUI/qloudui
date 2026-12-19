/*
 * The colour of a profile's sky (profile.tsx, skyOf): the accent of the theme its owner is making, kept so Qloudy Verse and other people
 * see the sky the owner sees. Shown like the cover: to everyone on an open profile, and always to its owner.
 * profile_of is as in 20261213235000_who_sees_what.sql, with 'sky' next to 'cover'.
 * Also: a posted wallpaper's preview without the mark (<owner>/<id>.look.jpg, next to its original in the closed bucket) opens for any
 * account, as the original does; and a wallpaper hands in three files, so the waiting folder holds two submissions of three.
 * Run in the SQL editor.
 */
begin;

alter table public.profiles add column if not exists sky text check (sky ~ '^#[0-9a-f]{6}$');
grant update (sky) on public.profiles to authenticated; -- which row: the rename policy already says only your own

create or replace function public.profile_of(who uuid, as_visitor boolean default false) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', p.name, 'username', p.username, 'bio', p.bio, 'avatar', p.avatar, 'joined', public.day_of(u.created_at), 'open', p.open)
    || case when p.open or mine then jsonb_build_object('created_at', p.created_at, 'cover', p.cover, 'sky', p.sky, 'links', p.links, 'number', place, 'themes', p.show_themes) else '{}' end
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

-- as in 20261223000100_published_download_operation.sql, and a wallpaper's clean preview
drop policy "download what you can see" on storage.objects;
create policy "download what you can see" on storage.objects for select to authenticated
  using (bucket_id = 'published' and public.is_download()
    and (exists (select 1 from public.themes t where t.file = objects.name) or exists (select 1 from public.theme_versions v where v.file = objects.name)
      or exists (select 1 from public.themes t where t.kind = 'wallpaper' and regexp_replace(t.file, '\.[a-z]+$', '.look.jpg') = objects.name)));

-- as in 20261217120000_submissions.sql, with room for two wallpapers of three files each
drop policy "hand in to your own folder" on storage.objects;
create policy "hand in to your own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 1 and public.my_waiting_count() < 6);

commit;
