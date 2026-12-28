/*
 * Live since 18 Dec 2026 (checked again 28 Dec). For a new project: run it once in the SQL editor, never with `supabase db push`, before deploying the qloudy and admin functions.
 *
 * What it adds for Qloudy Premium (supabase/functions/qloudy):
 *  - qloudy_spend: one row per answer, with numbers only (model, tokens, estimated dollars), never what was said. A member can read
 *    their own rows; only the server writes them.
 *  - ask_qloudy() gets caps on top of 8 a minute and 200 in 31 days: a global dollar cap for the day ('rest'), a member's messages in
 *    24 hours ('day'), a member's estimated dollars in 31 days ('budget'), and `back` to give a message back when Claude failed.
 *    The old one-argument call still works: the new arguments have defaults, and the function sends its own from its env vars.
 *  - log_qloudy(), admin_ai() and admin_reports(): the ledger write, and what the admin page shows (spend, open reports). Read only.
 * Nothing is sent anywhere when a cap is reached: the cap and the total on the admin page are all there is. The email at half of it came with 20270105000000_alerts.sql.
 */
create table public.qloudy_spend (
  id bigint generated always as identity primary key,
  account uuid not null references auth.users (id) on delete cascade,
  model text not null,
  tokens_in integer not null check (tokens_in >= 0),
  tokens_out integer not null check (tokens_out >= 0),
  usd numeric(10, 5) not null check (usd >= 0), -- an estimate from the token counts (_shared/price.ts), not Anthropic's invoice
  created_at timestamptz not null default now(),
  ask_id bigint, -- the qloudy_asks row of the message a reservation belongs to (no foreign key: the ask row is deleted after 31 days, the cost stays)
  reserved_at timestamptz -- not null: a reservation made when the message was accepted, at the worst case of one message, until log_qloudy() settles it to the real cost
);
create index qloudy_spend_by_account on public.qloudy_spend (account, created_at desc);
create index qloudy_spend_by_time on public.qloudy_spend (created_at desc);

alter table public.qloudy_spend enable row level security;
revoke all on public.qloudy_spend from anon, authenticated;
grant select on public.qloudy_spend to authenticated; -- a member reads their own rows, the policy below says which
grant select, insert on public.qloudy_spend to service_role; -- insert: the function. select: Download my data
create policy "see only your own spend" on public.qloudy_spend for select to authenticated using (account = (select auth.uid()));

/** The server settles one reservation to what the answer really cost (zero when nothing was billed): the one named by `reservation` (the id ask_qloudy gave), else the member's oldest. Rows older than 400 days of that member go. */
create function public.log_qloudy(who uuid, model text, tokens_in integer, tokens_out integer, usd numeric, reservation bigint default null) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare mine bigint;
begin
  delete from public.qloudy_spend where account = who and created_at < now() - interval '400 days';
  select s.id into mine from public.qloudy_spend s
    where s.account = who and s.reserved_at is not null and (reservation is null or s.id = reservation)
    order by s.reserved_at limit 1 for update skip locked; -- two settles at once can't take the same row
  if mine is not null then
    update public.qloudy_spend set model = left(model, 60), tokens_in = greatest(tokens_in, 0), tokens_out = greatest(tokens_out, 0), usd = least(greatest(usd, 0), 99999), reserved_at = null where id = mine and reserved_at is not null;
  end if;
  if mine is null or not found then
    insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd) values (who, left(model, 60), greatest(tokens_in, 0), greatest(tokens_out, 0), least(greatest(usd, 0), 99999));
  end if;
end $$;
revoke execute on function public.log_qloudy(uuid, text, integer, integer, numeric, bigint) from public, anon, authenticated;
grant execute on function public.log_qloudy(uuid, text, integer, integer, numeric, bigint) to service_role;

-- the one-argument version is replaced by this one: a call with only `who` still works, through the defaults
drop function public.ask_qloudy(uuid);
/**
 * ok:<id>: go ahead, and it counts; the id is the reservation to hand back to log_qloudy() (or to this function with `back`). 'ok' alone is the answer to `back`. none: no premium. minute, month: a limit is reached. day: too many messages in 24 hours.
 * budget: this member's estimated cost in 31 days is reached. rest: all members together reached today's dollar cap (a day is an Italian day).
 * back: Claude billed nothing, so the last message doesn't count and its reservation goes.
 * reserve: what one message could cost at the worst (12,000 tokens twice, twice over, with a picture), held in qloudy_spend from the moment it is
 * accepted, so messages sent at the same moment can't all pass before any cost is written. A reservation older than 10 minutes stops counting.
 */
create function public.ask_qloudy(who uuid, back boolean default false, day_usd numeric default null, member_day integer default null, member_usd numeric default null, reserve numeric default null, reservation bigint default null) returns text
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare ask bigint; held bigint; legacy boolean := day_usd is null; -- the old function calls with `who` alone: it gets exactly the old behaviour (8 a minute, 200 in 31 days, no reservation) until the new one is deployed
begin
  perform 1 from public.premium where id = who and until > now() for update; -- locked, so two messages at once can't both take the last one
  if not found then return 'none'; end if;
  if back then
    if reservation is not null then -- this message's own rows, found by the id
      delete from public.qloudy_asks where id = (select ask_id from public.qloudy_spend where id = reservation and account = who);
      delete from public.qloudy_spend where id = reservation and account = who and reserved_at is not null;
    else
      delete from public.qloudy_asks where id = (select id from public.qloudy_asks where account = who order by asked_at desc, id desc limit 1);
      delete from public.qloudy_spend where id = (select id from public.qloudy_spend where account = who and reserved_at is not null order by reserved_at desc limit 1);
    end if;
    return 'ok';
  end if;
  delete from public.qloudy_asks where account = who and asked_at < now() - interval '31 days';
  delete from public.qloudy_spend where account = who and reserved_at < now() - interval '1 hour'; -- never settled: the function died
  if (select count(*) from public.qloudy_asks where account = who and asked_at > now() - interval '1 minute') >= 8 then return 'minute'; end if;
  if not legacy and (select count(*) from public.qloudy_asks where account = who and asked_at > now() - interval '1 day') >= coalesce(member_day, 60) then return 'day'; end if;
  if (select count(*) from public.qloudy_asks where account = who) >= 200 then return 'month'; end if;
  if legacy then insert into public.qloudy_asks (account) values (who); return 'ok'; end if;
  if (select coalesce(sum(usd), 0) from public.qloudy_spend where account = who and created_at > now() - interval '31 days' and (reserved_at is null or reserved_at > now() - interval '10 minutes')) >= coalesce(member_usd, 15) then return 'budget'; end if;
  perform pg_advisory_xact_lock(hashtext('qloudy_day')); -- one at a time through the global cap and the reservation below
  if (select coalesce(sum(usd), 0) from public.qloudy_spend where created_at >= (date_trunc('day', now() at time zone 'Europe/Rome')) at time zone 'Europe/Rome' and (reserved_at is null or reserved_at > now() - interval '10 minutes')) >= day_usd then return 'rest'; end if;
  insert into public.qloudy_asks (account) values (who) returning id into ask;
  insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd, reserved_at, ask_id) values (who, 'reserved', 0, 0, least(greatest(coalesce(reserve, 0.5), 0), 99999), now(), ask) returning id into held;
  return 'ok:' || held;
end $$;
revoke execute on function public.ask_qloudy(uuid, boolean, numeric, integer, numeric, numeric, bigint) from public, anon, authenticated;
grant execute on function public.ask_qloudy(uuid, boolean, numeric, integer, numeric, numeric, bigint) to service_role;

/** The admin page: what Premium cost today and in the last 31 days, and who cost most. Usernames only, never an email address. */
create function public.admin_ai() returns jsonb
language sql security definer set search_path = '' as $$
  select jsonb_build_object(
    'today', (select coalesce(sum(usd), 0) from public.qloudy_spend where reserved_at is null and created_at >= (date_trunc('day', now() at time zone 'Europe/Rome')) at time zone 'Europe/Rome'),
    'messages_today', (select count(*) from public.qloudy_spend where reserved_at is null and created_at >= (date_trunc('day', now() at time zone 'Europe/Rome')) at time zone 'Europe/Rome'),
    'month', (select coalesce(sum(usd), 0) from public.qloudy_spend where reserved_at is null and created_at > now() - interval '31 days'),
    'top', (select coalesce(jsonb_agg(t), '[]') from (
      select coalesce(p.username, p.name, 'No profile yet') as name, sum(s.usd) as usd, count(*) as messages
      from public.qloudy_spend s left join public.profiles p on p.id = s.account
      where s.reserved_at is null and s.created_at > now() - interval '31 days' group by s.account, p.username, p.name order by sum(s.usd) desc limit 5) t)
  );
$$;
revoke execute on function public.admin_ai() from public, anon, authenticated;
grant execute on function public.admin_ai() to service_role;

/** The admin page: themes that were reported and are still on the Marketplace, most reports first. Read only: taking one down is not done here. */
create function public.admin_reports() returns jsonb
language sql security definer set search_path = '' as $$
  select coalesce(jsonb_agg(r order by r.reports desc, r.last desc), '[]') from (
    select t.id as theme, t.name, count(*) as reports, array_agg(distinct x.reason) as reasons, max(x.created_at) as last,
      (array_agg(x.note order by x.created_at desc) filter (where x.note <> ''))[1] as note
    from public.reports x join public.themes t on t.id = x.theme
    where t.hidden is null group by t.id, t.name order by count(*) desc, max(x.created_at) desc limit 50) r;
$$;
revoke execute on function public.admin_reports() from public, anon, authenticated;
grant execute on function public.admin_reports() to service_role;
