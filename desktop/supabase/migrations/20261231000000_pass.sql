/*
 * The Premium pass on your profile (src/pass.tsx): whether a subscription is monthly or yearly, and since when it runs.
 * Run after 20261229000000_subscriptions.sql, as one block, BEFORE the pay and export-data functions that use it go out: the new pay
 * function hands over `per`, which the old set_subscription() doesn't know. The old pay function keeps working with the new one.
 */
begin;

alter table public.subscriptions add column every text check (every in ('month', 'year'));
update public.subscriptions set every = 'month'; -- the only price there has been so far
grant select (every, created_at) on public.subscriptions to authenticated; -- its owner's row only, by the policy that's there

/* As in 20261229000000_subscriptions.sql, with per: how long one payment lasts. Left out, what we knew stays. */
drop function public.set_subscription(text, uuid, text, text, timestamptz, timestamptz, boolean, timestamptz);
create function public.set_subscription(sub text, who uuid, cust text, state text, paid timestamptz, ends timestamptz, again boolean, seen timestamptz, per text default null)
returns boolean language plpgsql security definer set search_path = '' as $$
declare was timestamptz; now_paid timestamptz;
begin
  if not exists (select 1 from auth.users where id = who) then return false; end if;
  perform pg_advisory_xact_lock(hashtext('premium' || who::text)); -- one at a time per account
  select max(until) into was from public.subscriptions where account = who;
  insert into public.subscriptions as s (id, account, customer, status, paid_to, until, renews, seen_at, every) values (sub, who, cust, state, paid, ends, again, seen, per)
    on conflict (id) do update set status = excluded.status, paid_to = excluded.paid_to, until = excluded.until, renews = excluded.renews, seen_at = excluded.seen_at, every = coalesce(excluded.every, s.every)
    where s.account = excluded.account and s.seen_at <= excluded.seen_at;
  select max(until) into now_paid from public.subscriptions where account = who;
  if now_paid is null then return true; end if; -- this subscription is another account's
  insert into public.premium as p (id, until) values (who, now_paid)
    on conflict (id) do update set until = case when p.until = was then excluded.until else greatest(p.until, excluded.until) end;
  return true;
end $$;
revoke execute on function public.set_subscription(text, uuid, text, text, timestamptz, timestamptz, boolean, timestamptz, text) from public, anon, authenticated;
grant execute on function public.set_subscription(text, uuid, text, text, timestamptz, timestamptz, boolean, timestamptz, text) to service_role;

commit;
