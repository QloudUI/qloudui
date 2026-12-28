/*
 * NOT RUN YET (written 28 Dec 2026). Run once in the SQL editor of the live project, as one block, after 20270104000000_first_days.sql and
 * BEFORE deploying the qloudy function that sends `free`. The function that is live now keeps working after it: the new argument has a default.
 *
 * ask_qloudy() gets `free`: Qloudy looking at its own work, and the one second try a build comes with. Those hold and cost dollars like
 * any message, so every dollar cap still stops them, the one of the first 14 days too, but they aren't counted as messages. Otherwise the
 * last message of a day would leave its owner with a sketch: the finished picture would be refused. An app that calls everything free still
 * stops at 12 a minute, four times the daily messages, and its own dollar cap. Each still gets its row, marked extra: paint_qloudy() books a
 * picture on the newest row, so a second try has its own to book on, and it counts in the five a day.
 */
begin;
alter table public.qloudy_asks add column extra boolean not null default false;
-- the same function as in 20270104000000_first_days.sql, with `free`
drop function public.ask_qloudy(uuid, boolean, numeric, integer, numeric, numeric, bigint);
create function public.ask_qloudy(who uuid, back boolean default false, day_usd numeric default null, member_day integer default null, member_usd numeric default null, reserve numeric default null, reservation bigint default null, free boolean default false) returns text
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare ask bigint; held bigint; fresh record; legacy boolean := day_usd is null; -- the old function calls with `who` alone: it gets exactly the old behaviour (8 a minute, 200 in 31 days, no reservation) until the new one is deployed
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
  if free and not legacy then -- counted by its row in the ledger alone, so 200 in 31 days and the day's messages stay the person's own
    if (select count(*) from public.qloudy_spend where account = who and created_at > now() - interval '1 minute') >= 12 then return 'minute'; end if;
    if (select count(*) from public.qloudy_spend where account = who and created_at > now() - interval '1 day') >= 4 * coalesce(member_day, 60) then return 'day'; end if;
  else
    if (select count(*) from public.qloudy_asks where account = who and not extra and asked_at > now() - interval '1 minute') >= 8 then return 'minute'; end if;
    if not legacy and (select count(*) from public.qloudy_asks where account = who and not extra and asked_at > now() - interval '1 day') >= coalesce(member_day, 60) then return 'day'; end if;
    if (select count(*) from public.qloudy_asks where account = who and not extra) >= 200 then return 'month'; end if;
  end if;
  if legacy then insert into public.qloudy_asks (account) values (who); return 'ok'; end if;
  select * into fresh from public.first_days(who);
  if fresh.since is not null and (not coalesce(free, false) and (select count(*) from public.qloudy_asks where account = who and not extra and asked_at >= fresh.since) >= fresh.messages
    or (select coalesce(sum(usd), 0) from public.qloudy_spend where account = who and created_at >= fresh.since and reserved_at is null) >= fresh.usd) then return 'new'; end if;
  if (select coalesce(sum(usd), 0) from public.qloudy_spend where account = who and created_at > now() - interval '31 days' and (reserved_at is null or reserved_at > now() - interval '10 minutes')) >= coalesce(member_usd, 15) then return 'budget'; end if;
  perform pg_advisory_xact_lock(hashtext('qloudy_day')); -- one at a time through the global cap and the reservation below
  if (select coalesce(sum(usd), 0) from public.qloudy_spend where created_at >= (date_trunc('day', now() at time zone 'Europe/Rome')) at time zone 'Europe/Rome' and (reserved_at is null or reserved_at > now() - interval '10 minutes')) >= day_usd then return 'rest'; end if;
  insert into public.qloudy_asks (account, extra) values (who, coalesce(free, false)) returning id into ask;
  insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd, reserved_at, ask_id) values (who, 'reserved', 0, 0, least(greatest(coalesce(reserve, 0.5), 0), 99999), now(), ask) returning id into held;
  return 'ok:' || held;
end $$;
revoke execute on function public.ask_qloudy(uuid, boolean, numeric, integer, numeric, numeric, bigint, boolean) from public, anon, authenticated;
grant execute on function public.ask_qloudy(uuid, boolean, numeric, integer, numeric, numeric, bigint, boolean) to service_role;

-- "Messages used" on your profile leaves the free ones out too
create or replace function public.premium_used() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'messages', (select count(*) from public.qloudy_asks where not extra and account = (select auth.uid()) and asked_at > greatest(now() - interval '31 days', (select since from public.first_days((select auth.uid()))))),
    'wallpapers', (select count(*) from public.library where account = (select auth.uid()) and (got = 'premium' or got = 'free' and public.is_paid(item)) and item !~ '^(look|theme):' and got_at > now() - interval '30 days'),
    'ready', (select messages from public.first_days((select auth.uid()))))
$$;
commit;
