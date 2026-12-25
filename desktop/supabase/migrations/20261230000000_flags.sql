/*
 * Reporting one of Qloudy's answers, or a person's profile: both stores ask it of an app with AI answers and public profiles
 * (supabase/README.md, Reports). Run after 20261229000000_subscriptions.sql.
 * The server keeps no copy of a chat, so whoever reports an answer sends it along with the message before it.
 * Nobody learns who reported them. A report is deleted after 90 days.
 * It also puts the reviews people reported on the admin page, which until now only the SQL editor showed, deletes the notes about what each
 * Premium answer cost once they are 31 days old, and stops a name padded with spaces from growing without end.
 */
begin;

create table public.flags (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null default auth.uid() references auth.users on delete cascade,
  person uuid references public.profiles on delete cascade,
  answer text check (char_length(answer) <= 4000 and btrim(answer) <> ''),
  asked text check (char_length(asked) <= 2000),
  reason text not null check (reason in ('harmful', 'copied', 'sexual', 'hateful', 'misleading', 'other')),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  check (num_nonnulls(person, answer) = 1 and (asked is null or answer is not null)),
  unique (reporter, person)
);
create index flags_by_time on public.flags (created_at desc);
create index flags_by_person on public.flags (person);

alter table public.flags enable row level security;
revoke all on public.flags from anon, authenticated;
grant select, insert (person, answer, asked, reason, note) on public.flags to authenticated; -- who and when are the server's to say
grant select on public.flags to service_role; -- for Download my data (export-data)
create policy "see only your own flags" on public.flags for select to authenticated using (reporter = (select auth.uid()));
create policy "flag as yourself, and not yourself" on public.flags for insert to authenticated
  with check (reporter = (select auth.uid()) and person is distinct from (select auth.uid()));

-- at most 20 a day per account, as with reports
create function public.flag_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('flags' || new.reporter::text)); -- one at a time per account, or reports sent together all count the same 19
  if (select count(*) from public.flags where reporter = new.reporter and created_at > now() - interval '1 day') >= 20 then
    raise exception 'report limit: 20 a day' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger flag_limit before insert on public.flags for each row execute function public.flag_limit();

-- the first check on a name (20261210000000_community.sql) counts it without the spaces around it, so a name could carry megabytes of them.
-- not valid: names already there aren't read again, only new and changed ones
alter table public.profiles add constraint profiles_name_whole check (char_length(name) <= 60) not valid;

/** What the admin page lists beside the reported themes: the newest 50 of each kind, so a flood of one can't push the others off. at: whose profile, or which theme's page, it can be seen on. */
create function public.admin_flags() returns jsonb language sql security definer set search_path = '' as $$
  select coalesce(jsonb_agg(f order by f.last desc), '[]') from (
      (select 'person' as kind, p.id, p.id as at, left(p.name, 60) as title, p.bio as text, count(*) as reports, array_agg(distinct x.reason) as reasons,
          max(x.created_at) as last, (array_agg(x.note order by x.created_at desc) filter (where x.note <> ''))[1] as note
        from public.flags x join public.profiles p on p.id = x.person group by p.id order by last desc limit 50)
      union all
      (select 'answer', x.id, null, x.asked, x.answer, 1, array[x.reason], x.created_at, nullif(x.note, '')
        from public.flags x where x.answer is not null order by x.created_at desc limit 50)
      union all
      (select 'review', r.id, t.id, t.name, r.words, count(*), '{}', max(x.created_at), null
        from public.review_reports x join public.reviews r on r.id = x.review join public.themes t on t.id = r.theme
        where r.hidden is null group by r.id, t.id order by max(x.created_at) desc limit 50)
    ) f;
$$;

create function public.prune_flags() returns void language sql security definer set search_path = '' as $$
  delete from public.flags where created_at < now() - interval '90 days'
$$;
-- what each Premium answer cost (20261227000000_qloudy_ledger.sql) goes when no cap looks back that far any more, as the messages' times do.
-- Until now a row went only when its member wrote again, after 400 days. plpgsql, so this file also runs where the ledger didn't
create function public.prune_qloudy_spend() returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.qloudy_spend where created_at < now() - interval '31 days';
end $$;
revoke execute on function public.flag_limit(), public.admin_flags(), public.prune_flags(), public.prune_qloudy_spend() from public, anon, authenticated;
grant execute on function public.admin_flags() to service_role;
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    perform cron.schedule('prune-flags', '20 2 * * *', 'select public.prune_flags()');
    perform cron.schedule('prune-qloudy-spend', '25 2 * * *', 'select public.prune_qloudy_spend()');
  end if;
end $$;

commit;
