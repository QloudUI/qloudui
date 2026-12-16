/*
 * Reporting a theme, and taking one off the Marketplace (supabase/README.md, Reports). Run after 20261214200000_qloudy.sql.
 * Safe to run before the app is updated: no theme is hidden by it, and older copies never ask for the new column.
 * An account reports a theme once, and sees only its own reports. The maker never learns who reported it, or that anyone did.
 * Reading every report and hiding a theme are for the SQL editor alone: no account is a moderator.
 */
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  theme uuid not null references public.themes on delete cascade,
  reporter uuid not null default auth.uid() references public.profiles on delete cascade,
  reason text not null check (reason in ('harmful', 'copied', 'sexual', 'hateful', 'misleading', 'other')),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  unique (theme, reporter)
);
create index reports_by_reporter on public.reports (reporter, created_at desc);

alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;
grant select, insert (theme, reason, note) on public.reports to authenticated; -- who and when are the server's to say
grant select on public.reports to service_role; -- for Download my data (export-data)

create policy "see only your own reports" on public.reports for select to authenticated using (reporter = (select auth.uid()));
-- the themes rules apply inside: only a theme you can see, and not your own
create policy "report as yourself, someone else's theme" on public.reports for insert to authenticated
  with check (reporter = (select auth.uid()) and exists (select 1 from public.themes t where t.id = reports.theme and t.owner <> (select auth.uid())));

-- at most 20 reports a day per account, so one account can't bury the rest
create function public.report_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reports where reporter = new.reporter and created_at > now() - interval '1 day') >= 20 then
    raise exception 'report limit: 20 a day' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger report_limit before insert on public.reports for each row execute function public.report_limit();

-- why a theme was taken off the Marketplace, in words its maker reads; null: it's on. No grant lets an account write it.
alter table public.themes add column hidden text check (char_length(btrim(hidden)) between 1 and 300);

drop policy "look at themes their maker shows and your own" on public.themes;
create policy "look at themes that are on, and your own" on public.themes for select
  using (owner = (select auth.uid()) or (hidden is null and exists (select 1 from public.profiles p where p.id = themes.owner and p.open and p.show_themes)));
