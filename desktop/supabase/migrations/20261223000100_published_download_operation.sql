-- Theme files on the Marketplace: the same new name for a plain download as the wallpapers' (20261223000000_download_operation.sql)
begin;
drop policy "download what you can see" on storage.objects;
create policy "download what you can see" on storage.objects for select to authenticated
  using (bucket_id = 'published' and public.is_download()
    and (exists (select 1 from public.themes t where t.file = objects.name) or exists (select 1 from public.theme_versions v where v.file = objects.name)));
commit;
