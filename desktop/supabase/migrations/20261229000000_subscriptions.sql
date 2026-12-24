/*
 * Subscriptions to Qloudy Premium (supabase/README.md, Payments). Run after 20261228000000_premium_posts.sql, as one block, before the pay,
 * delete-account and export-data functions go out. Stripe has the card and the receipt; this keeps only which subscription is whose and until when.
 * Only the pay function writes here, with the secret key, after Stripe says something changed. public.premium stays the one thing the rest reads.
 */
begin;

create table public.subscriptions (
  id text primary key check (id ~ '^sub_[A-Za-z0-9_]{1,200}$'), -- Stripe's own id for it
  account uuid not null references auth.users on delete cascade,
  customer text not null check (customer ~ '^cus_[A-Za-z0-9_]{1,200}$'),
  status text not null check (length(status) between 1 and 40), -- in Stripe's words: active, past_due, canceled...
  paid_to timestamptz not null, -- the end of the month that's paid, as shown to its owner
  until timestamptz not null, -- until when it gives Premium: a little longer, so a slow renewal locks nobody out
  renews boolean not null,
  seen_at timestamptz not null, -- when we asked Stripe
  created_at timestamptz not null default now()
);
create index subscriptions_by_account on public.subscriptions (account);
alter table public.subscriptions enable row level security;
revoke all on public.subscriptions from anon, authenticated;
grant select (account, status, paid_to, renews) on public.subscriptions to authenticated;
grant select, insert, update, delete on public.subscriptions to service_role;
create policy "see only your own subscription" on public.subscriptions for select to authenticated using (account = (select auth.uid()));

/* What Stripe says about a subscription now. False when the account is gone. Two answers can cross on the way: the one asked for last wins,
 * and as every change sends an event of its own, that one has them all. Premium given by hand that lasts longer than what's paid stays. */
create function public.set_subscription(sub text, who uuid, cust text, state text, paid timestamptz, ends timestamptz, again boolean, seen timestamptz)
returns boolean language plpgsql security definer set search_path = '' as $$
declare was timestamptz; now_paid timestamptz;
begin
  if not exists (select 1 from auth.users where id = who) then return false; end if;
  perform pg_advisory_xact_lock(hashtext('premium' || who::text)); -- one at a time per account
  select max(until) into was from public.subscriptions where account = who;
  insert into public.subscriptions as s (id, account, customer, status, paid_to, until, renews, seen_at) values (sub, who, cust, state, paid, ends, again, seen)
    on conflict (id) do update set status = excluded.status, paid_to = excluded.paid_to, until = excluded.until, renews = excluded.renews, seen_at = excluded.seen_at
    where s.account = excluded.account and s.seen_at <= excluded.seen_at;
  select max(until) into now_paid from public.subscriptions where account = who;
  if now_paid is null then return true; end if; -- this subscription is another account's
  insert into public.premium as p (id, until) values (who, now_paid)
    on conflict (id) do update set until = case when p.until = was then excluded.until else greatest(p.until, excluded.until) end;
  return true;
end $$;
revoke execute on function public.set_subscription(text, uuid, text, text, timestamptz, timestamptz, boolean, timestamptz) from public, anon, authenticated;
grant execute on function public.set_subscription(text, uuid, text, text, timestamptz, timestamptz, boolean, timestamptz) to service_role;

/* How much of your own Premium you've used, for your profile: the same rows that ask_qloudy() (200 messages in 31 days) and own_item() (30 paid ones in 30 days) count. */
create function public.premium_used() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'messages', (select count(*) from public.qloudy_asks where account = (select auth.uid()) and asked_at > now() - interval '31 days'),
    'wallpapers', (select count(*) from public.library where account = (select auth.uid()) and got = 'premium' and got_at > now() - interval '30 days'))
$$;
revoke execute on function public.premium_used() from public, anon;
grant execute on function public.premium_used() to authenticated;

commit;
