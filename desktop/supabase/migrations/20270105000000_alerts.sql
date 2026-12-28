/*
 * Live since 28 Dec 2026. For a new project: run once in the SQL editor, as one block, after the alerts function is deployed. Until that has its two
 * secrets nothing is sent, and nothing is lost (supabase/README.md, Emails to us). Needs pg_cron and pg_net, which are on for the Discord bot.
 *
 * Every 5 minutes the alerts function asks here whether there's something to tell us: a new report, or half of the day's money for Premium gone.
 * The email has numbers only. Who reported what, and what they wrote, stays on the admin page.
 */
begin;

/** What we were told last: one row. */
create table public.alerts (
  one boolean primary key default true check (one),
  reports_to timestamptz not null default now(), -- reports up to here are in an email that went out
  reports_at timestamptz, -- when that email went
  budget_day date, -- the Italian day we were told about the money
  trying timestamptz -- an email is on its way since
);
insert into public.alerts default values;
alter table public.alerts enable row level security;
revoke all on public.alerts from anon, authenticated;

/** What to write about now, or null. Asking takes it for four minutes, less than the timer's five, so two calls at once can't send the same email and a mail server that's
 *  down isn't asked all the time. About reports at most once an hour: the next email has all that came in between. */
create function public.due_alerts(half numeric) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a public.alerts; new_ones jsonb := '{}'; spent numeric; today date := (now() at time zone 'Europe/Rome')::date;
begin
  select * into a from public.alerts for update;
  if a.trying > now() - interval '4 minutes' then return null; end if;
  if a.reports_at is null or a.reports_at < now() - interval '1 hour' then
    select jsonb_strip_nulls(jsonb_build_object(
      'theme', nullif((select count(*) from public.reports where created_at > a.reports_to), 0),
      'review', nullif((select count(*) from public.review_reports where created_at > a.reports_to), 0),
      'profile', nullif((select count(*) from public.flags where person is not null and created_at > a.reports_to), 0),
      'answer', nullif((select count(*) from public.flags where answer is not null and created_at > a.reports_to), 0))) into new_ones;
  end if;
  if a.budget_day is distinct from today then -- what answers did cost; what's only held for one on its way (reserved_at) may come back
    select coalesce(sum(usd), 0) into spent from public.qloudy_spend
      where created_at >= today::timestamp at time zone 'Europe/Rome' and reserved_at is null;
    if spent < half then spent := null; end if;
  end if;
  if new_ones = '{}' and spent is null then return null; end if;
  update public.alerts set trying = now() where one; -- Supabase refuses an update without a where
  return jsonb_build_object('reports', new_ones, 'spent', spent, 'day', today, 'at', now());
end $$;
/** The email went out: `told` is what due_alerts() gave. */
create function public.alerts_sent(told jsonb) returns void
language sql security definer set search_path = '' as $$
  update public.alerts set trying = null,
    reports_to = case when told->'reports' = '{}' then reports_to else (told->>'at')::timestamptz end,
    reports_at = case when told->'reports' = '{}' then reports_at else now() end,
    budget_day = case when told->>'spent' is null then budget_day else (told->>'day')::date end
  where one;
$$;
revoke execute on function public.due_alerts(numeric), public.alerts_sent(jsonb) from public, anon, authenticated;
grant execute on function public.due_alerts(numeric), public.alerts_sent(jsonb) to service_role;

-- the function takes no secret: whoever calls it gets nothing back, and an email goes out only when one is due
select cron.schedule('alerts', '*/5 * * * *', $$select net.http_post('https://pvwsalwfgjkfrplmyhwi.supabase.co/functions/v1/alerts', timeout_milliseconds := 30000)$$);

commit;
