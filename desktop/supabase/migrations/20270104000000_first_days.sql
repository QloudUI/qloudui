/*
 * Live since 28 Dec 2026. For a new project: run once in the SQL editor, as one block, after 20270103000000_take_back.sql and after the
 * qloudy function that comes with it is deployed: one that doesn't know the answer 'new' would say that Premium isn't active.
 *
 * In the first 14 days of a subscription the messages build up instead of all being there at once: 10 to start with, then 5 more each day, and the
 * share in dollars with them. From the 15th day it's what it was: 30 in a day, 200 in 31 days (20261227000000_qloudy_ledger.sql).
 * Each subscription has these days, also for someone who comes back, because each has its own 14 days to change your mind (functions/_shared/pay.ts).
 * Premium given by hand has no subscription, so it has no such days.
 */
begin;

/** What someone may have used since they subscribed, while that's less than 14 days ago. No row: this limit isn't theirs (any more). */
create function public.first_days(who uuid) returns table (since timestamptz, messages integer, usd numeric)
language sql stable security definer set search_path = '' as $$
  select s.created_at, 10 + 5 * s.d, 0.5 + 0.25 * s.d from (
    select created_at, floor(extract(epoch from now() - created_at) / 86400)::integer as d
    from public.subscriptions where account = who and until > now() order by created_at desc limit 1) s where s.d < 14
$$;
revoke execute on function public.first_days(uuid) from public, anon, authenticated;
grant execute on function public.first_days(uuid) to service_role;

-- the same function as in 20261227000000_qloudy_ledger.sql, with one more answer. new: that's all for now, more tomorrow
create or replace function public.ask_qloudy(who uuid, back boolean default false, day_usd numeric default null, member_day integer default null, member_usd numeric default null, reserve numeric default null, reservation bigint default null) returns text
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
  if (select count(*) from public.qloudy_asks where account = who and asked_at > now() - interval '1 minute') >= 8 then return 'minute'; end if;
  if not legacy and (select count(*) from public.qloudy_asks where account = who and asked_at > now() - interval '1 day') >= coalesce(member_day, 60) then return 'day'; end if;
  if (select count(*) from public.qloudy_asks where account = who) >= 200 then return 'month'; end if;
  if legacy then insert into public.qloudy_asks (account) values (who); return 'ok'; end if;
  select * into fresh from public.first_days(who);
  if fresh.since is not null and ((select count(*) from public.qloudy_asks where account = who and asked_at >= fresh.since) >= fresh.messages
    or (select coalesce(sum(usd), 0) from public.qloudy_spend where account = who and created_at >= fresh.since and reserved_at is null) >= fresh.usd) then return 'new'; end if;
  if (select coalesce(sum(usd), 0) from public.qloudy_spend where account = who and created_at > now() - interval '31 days' and (reserved_at is null or reserved_at > now() - interval '10 minutes')) >= coalesce(member_usd, 15) then return 'budget'; end if;
  perform pg_advisory_xact_lock(hashtext('qloudy_day')); -- one at a time through the global cap and the reservation below
  if (select coalesce(sum(usd), 0) from public.qloudy_spend where created_at >= (date_trunc('day', now() at time zone 'Europe/Rome')) at time zone 'Europe/Rome' and (reserved_at is null or reserved_at > now() - interval '10 minutes')) >= day_usd then return 'rest'; end if;
  insert into public.qloudy_asks (account) values (who) returning id into ask;
  insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd, reserved_at, ask_id) values (who, 'reserved', 0, 0, least(greatest(coalesce(reserve, 0.5), 0), 99999), now(), ask) returning id into held;
  return 'ok:' || held;
end $$;

/* Your own use, for your pass. ready: how many messages there are for you so far in the first 14 days, null after that. */
create or replace function public.premium_used() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'messages', (select count(*) from public.qloudy_asks where account = (select auth.uid()) and asked_at > greatest(now() - interval '31 days', (select since from public.first_days((select auth.uid()))))),
    'wallpapers', (select count(*) from public.library where account = (select auth.uid()) and (got = 'premium' or got = 'free' and public.is_paid(item)) and item !~ '^(look|theme):' and got_at > now() - interval '30 days'),
    'ready', (select messages from public.first_days((select auth.uid()))))
$$;

commit;
