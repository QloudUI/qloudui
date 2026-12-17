-- The files of what people publish move to a closed bucket, so downloading one really takes an account (supabase/README.md,
-- Published files). The preview pictures stay in the public one. Run it after 20261217120000_submissions.sql, and before
-- delete-account, export-data and check-submission go out.
begin;

-- a file already in the public bucket would stay open, and its listing would point into the closed one
do $$ begin
  if exists (select 1 from public.themes) then raise exception 'something is published already: take it down, run this, then publish it again'; end if;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('published', 'published', false, 33554432, array['application/octet-stream']);
update storage.buckets set allowed_mime_types = array['image/jpeg'] where id = 'themes';

-- the rules on themes and their versions apply inside: only what you can see on the Marketplace. Only a real download: without the
-- operation anyone signed in could also list them all, or make a link that works without an account. objects.name, as themes has a name too
create policy "download what you can see" on storage.objects for select to authenticated
  using (bucket_id = 'published' and storage.operation() = 'storage.object.get_authenticated'
    and (exists (select 1 from public.themes t where t.file = objects.name) or exists (select 1 from public.theme_versions v where v.file = objects.name)));
-- removing a file reads it first
create policy "find your own published files to remove them" on storage.objects for select to authenticated
  using (bucket_id = 'published' and storage.operation() in ('storage.object.delete', 'storage.object.delete_many') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "remove your own published files" on storage.objects for delete to authenticated
  using (bucket_id = 'published' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;
