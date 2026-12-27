/*
 * The answers to the three short questions on the New Year countdown page (opening/). Run it after 20261216210000_visit_details.sql,
 * in the SQL editor, never with `supabase db push`, and before the countdown goes on the site.
 * An answer is kept with the day and nothing else: no address, no code, nothing that ties two answers together. So that nobody can send
 * thousands, the sender's address becomes a code with the day's own random salt (the one the visits use) in a table of its own, which
 * only counts, and which is emptied the next day.
 * To read them:       select asked, said, count(*) from public.opening_answers group by 1, 2 order by 1, 3 desc;
 * After the opening:  drop function public.opening_say(text, text);
 * Once you have read the answers (they delete themselves after 31 March 2027):
 *   select cron.unschedule('prune-opening'); drop function public.prune_opening(); drop table public.opening_senders, public.opening_answers;
 */
create table public.opening_answers (
  id bigint generated always as identity primary key, day date not null,
  asked text not null, said text not null check (char_length(said) between 1 and 280),
  constraint a_known_answer check (case asked
    when 'waiting' then said in ('yes', 'curious', 'friend')
    when 'look' then said in ('attic-rain', 'garden-day', 'pixel-night', 'seaside-stop', 'blue-hour', 'lantern-ferry')
    else asked = 'wish' end)
);
create table public.opening_senders (day date not null, home bytea not null, sent smallint not null, primary key (day, home));
revoke all on public.opening_answers, public.opening_senders from anon, authenticated;
alter table public.opening_answers enable row level security; -- and no policy: only the function below writes, and only the owners read
alter table public.opening_senders enable row level security;

/** One answer. Called by the countdown page, signed out. */
create function public.opening_say(question text, answer text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Rome')::date;
  headers jsonb := nullif(current_setting('request.headers', true), '')::jsonb;
  ip inet := (headers->>'cf-connecting-ip')::inet; -- Supabase sets it on every request; x-forwarded-for can be written by the caller
  block text := host(case family(ip) when 6 then network(set_masklen(ip, 48)) else ip end);
  seed text; so_far smallint;
begin
  if ip is null or headers->>'origin' is null or headers->>'origin' not in ('https://qloudui.com', 'https://www.qloudui.com') then return; end if;
  if now() > '2027-01-02 00:00+00' then return; end if; -- it's open everywhere, nobody is asked any more
  insert into public.site_days (day, salt) values (today, gen_random_uuid()) on conflict do nothing;
  if found then perform public.close_site_days(); end if; -- the first of a day, as in count_visit
  select d.salt::text into seed from public.site_days d where d.day = today;
  if seed is null then return; end if;
  delete from public.opening_senders s where s.day < today;
  insert into public.opening_senders as s values (today, sha256(convert_to(seed || block, 'UTF8')), 1)
    on conflict (day, home) do update set sent = s.sent + 1 where s.sent < 60 returning s.sent into so_far;
  -- shortcut: 60 answers a day for one address (a school or an office shares one) and 20 MB in all, dropped without a word. Raise them if real people reach them
  if so_far is null or pg_relation_size('public.opening_answers') > 20000000 then return; end if;
  insert into public.opening_answers (day, asked, said) values (today, question, btrim(answer));
end $$;
revoke execute on function public.opening_say(text, text) from public;
grant execute on function public.opening_say(text, text) to anon, authenticated;

/** What the privacy page promises, kept even if nobody comes or remembers: a day's sender codes go the next night, the answers after 31 March 2027. */
create function public.prune_opening() returns void language sql security definer set search_path = '' as $$
  delete from public.opening_senders where day < (now() at time zone 'Europe/Rome')::date;
  delete from public.opening_answers where now() > '2027-03-31 22:00+00';
$$;
revoke execute on function public.prune_opening() from public, anon, authenticated;
do $$ begin -- ten past midnight in Italy, in winter and in summer
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    perform cron.schedule('prune-opening', '10 22,23 * * *', 'select public.prune_opening()');
  end if;
end $$;
