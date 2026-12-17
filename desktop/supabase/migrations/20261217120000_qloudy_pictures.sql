/*
 * Qloudy Premium's pictures (functions/picture). One row per picture asked for: whose, when and how it ended, never what it shows.
 * start_picture() is the one way to spend one. It checks premium and the limits and sets the picture aside before any money is spent;
 * finish_picture() says how it ended. Limits: 25 in any 31 days, 40 tries in a day, one at a time.
 * Not run on the live project yet. Run it in the SQL editor, never with `supabase db push`.
 */
create table public.qloudy_pictures (
  id bigint generated always as identity primary key,
  account uuid not null references auth.users (id) on delete cascade,
  asked_at timestamptz not null default now(),
  -- done counts. refused (nothing was drawn: the safety check said no, or OpenAI turned us away) and returned (it failed) don't. running counts, so one that never came back does too
  state text not null default 'running' check (state in ('running', 'done', 'refused', 'returned'))
);
create index qloudy_pictures_by_account on public.qloudy_pictures (account, asked_at desc);

revoke all on public.qloudy_pictures from anon, authenticated;
grant select on public.qloudy_pictures to service_role; -- for Download my data (export-data)
alter table public.qloudy_pictures enable row level security; -- and no policy: only the server reads or writes it

/** {"id", "left"}: go ahead, and how many are left after this one. {"no"}: none (no premium, or it ran out), busy, month or day. */
create function public.start_picture(who uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare used int; made bigint;
begin
  perform 1 from public.premium where id = who and until > now() for update; -- locked, so two at once can't both take the last one
  if not found then return '{"no": "none"}'; end if;
  delete from public.qloudy_pictures where account = who and asked_at < now() - interval '31 days';
  if exists (select 1 from public.qloudy_pictures where account = who and state = 'running' and asked_at > now() - interval '3 minutes') then return '{"no": "busy"}'; end if;
  select count(*) into used from public.qloudy_pictures where account = who and state in ('running', 'done');
  if used >= 25 then return '{"no": "month"}'; end if;
  if (select count(*) from public.qloudy_pictures where account = who and asked_at > now() - interval '1 day') >= 40 then return '{"no": "day"}'; end if;
  insert into public.qloudy_pictures (account) values (who) returning id into made;
  return jsonb_build_object('id', made, 'left', 24 - used);
end $$;

/** ended: done, refused or failed. A failed one is given back, five times in 31 days at most: OpenAI may still charge for it. */
create function public.finish_picture(which bigint, ended text) returns void
language plpgsql security definer set search_path = '' as $$
declare who uuid;
begin
  select account into who from public.qloudy_pictures where id = which and state = 'running' for update;
  if not found then return; end if; -- finished already
  update public.qloudy_pictures set state = case
    when ended = 'refused' then 'refused'
    when ended = 'failed' and (select count(*) from public.qloudy_pictures where account = who and state = 'returned') < 5 then 'returned'
    else 'done' end where id = which;
end $$;
revoke execute on function public.start_picture(uuid), public.finish_picture(bigint, text) from public, anon, authenticated;
grant execute on function public.start_picture(uuid), public.finish_picture(bigint, text) to service_role;
