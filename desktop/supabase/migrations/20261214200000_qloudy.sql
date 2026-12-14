/*
 * Qloudy Premium's chat (functions/qloudy). One row per message sent to Claude: whose and when, never what it said.
 * ask_qloudy() is the one way to spend a message: it checks premium and the limits and writes the row in one go, before any
 * money is spent. Subscriptions change nothing here: the payment server only has to write the premium row.
 * Run on the live project on 14 December 2026. On another one, run it in the SQL editor, never with `supabase db push`.
 */
create table public.qloudy_asks (
  id bigint generated always as identity primary key,
  account uuid not null references auth.users (id) on delete cascade,
  asked_at timestamptz not null default now()
);
create index qloudy_asks_by_account on public.qloudy_asks (account, asked_at desc);

revoke all on public.qloudy_asks from anon, authenticated;
grant select on public.qloudy_asks to service_role; -- for Download my data (export-data)
alter table public.qloudy_asks enable row level security; -- and no policy: only the server reads or writes it

/** ok: go ahead, and it counts. none: no premium, or it ran out. minute, month: a limit is reached. */
create function public.ask_qloudy(who uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.premium where id = who and until > now() for update; -- locked, so two messages at once can't both take the last one
  if not found then return 'none'; end if;
  delete from public.qloudy_asks where account = who and asked_at < now() - interval '31 days';
  if (select count(*) from public.qloudy_asks where account = who and asked_at > now() - interval '1 minute') >= 8 then return 'minute'; end if;
  if (select count(*) from public.qloudy_asks where account = who) >= 200 then return 'month'; end if;
  insert into public.qloudy_asks (account) values (who);
  return 'ok';
end $$;
revoke execute on function public.ask_qloudy(uuid) from public, anon, authenticated;
grant execute on function public.ask_qloudy(uuid) to service_role;
