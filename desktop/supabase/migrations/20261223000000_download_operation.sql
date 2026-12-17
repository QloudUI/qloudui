-- Downloads from the closed buckets: Supabase's storage now names a plain download object.get_authenticated_info (its log, 17 Dec 2026),
-- where it used to say storage.object.get_authenticated. The rules below only knew the old name, so every signed-in download and large
-- preview came back "Object not found". Both names count now; a link that works without an account (sign), a list, and no name at all stay out.
begin;
create function public.is_download() returns boolean language sql stable set search_path = '' as $$
  select coalesce(storage.operation(), '') in ('storage.object.get_authenticated', 'object.get_authenticated_info', 'object.get_authenticated')
$$;
revoke execute on function public.is_download() from public, anon;
grant execute on function public.is_download() to authenticated;

drop policy "open the wallpapers you may see" on storage.objects;
create policy "open the wallpapers you may see" on storage.objects for select to authenticated
  using (bucket_id = 'walls' and public.is_download() and public.may_open(name));

commit;
