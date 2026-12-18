/*
 * Wallpapers anyone can post, on Qloudy Verse and in the Marketplace (supabase/README.md, Wallpaper uploads). Run after
 * 20261223000100_published_download_operation.sql, as one block, and before check-submission goes out with the wallpaper check.
 * A wallpaper is published like everything else: handed in to the closed `submissions` bucket, checked by check-submission, then
 * its original goes to the closed `published` bucket (a free account to download) and its preview, with QloudUI's name across
 * it, to the public `themes` one. Same rules, same limits (20 things an account, 10 an hour), same reports.
 */
begin;

alter table public.themes
  drop constraint themes_kind_check,
  add constraint themes_kind_check check (kind in ('theme', 'dock', 'taskbar', 'widget', 'island', 'start', 'launcher', 'plugin', 'wallpaper')),
  drop constraint themes_file_check,
  -- a wallpaper's original keeps its own kind of picture; the check has read it and knows which it is
  add constraint themes_file_check check (file ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(crackedui|json|jpg|png|webp)$');

commit;
