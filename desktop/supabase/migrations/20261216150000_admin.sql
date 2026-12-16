/*
 * The admin page's numbers (functions/admin). An admin is an account whose app_metadata says "role": "admin". Accounts can't write
 * their own app_metadata: only this editor and the secret key can.
 *   Make an admin: update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = '…' returning email, created_at;
 *   Take it back:  update auth.users set raw_app_meta_data = raw_app_meta_data - 'role' where email = '…';
 * On the live project run it in the SQL editor, never with `supabase db push`.
 */

-- what was counted on a day, so months can be compared: 'active', 'premium', or a social account. typed: entered by hand
create table public.admin_readings (
  day date not null,
  name text not null check (name ~ '^[a-z]{1,20}$'),
  people integer check (people >= 0),
  posts integer check (posts >= 0),
  typed boolean not null default false,
  primary key (day, name)
);
revoke all on public.admin_readings from anon, authenticated;
alter table public.admin_readings enable row level security; -- and no policy: only admin_numbers() reads or writes it

/** Keeps today's readings, then hands over everything the page shows. Usernames and dates only, never an email address. Days are Italian days. */
create function public.admin_numbers(fresh jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Rome')::date;
  daily date := (date_trunc('month', today) - interval '1 month')::date; -- day by day from here on, before that one reading a month
begin
  insert into public.admin_readings (day, name, people, posts, typed)
    select today, f.name, f.people, f.posts, f.typed from jsonb_to_recordset(fresh) as f (name text, people integer, posts integer, typed boolean)
    union all select today, 'active', (select count(*) from auth.users u where greatest(u.last_sign_in_at, (select max(greatest(s.updated_at, s.refreshed_at at time zone 'utc')) from auth.sessions s where s.user_id = u.id)) > now() - interval '30 days'), null, false
    union all select today, 'premium', (select count(*) from public.premium where until > now()), null, false
    on conflict (day, name) do update set people = excluded.people, posts = excluded.posts, typed = excluded.typed;
  return jsonb_build_object(
    'today', today,
    -- someone who asked for a code and never signed in isn't an account yet
    'accounts', (select count(*) from auth.users where last_sign_in_at is not null),
    'joined', (select coalesce(jsonb_object_agg(j.day, j.n), '{}') from (
      select (created_at at time zone 'Europe/Rome')::date as day, count(*) as n from auth.users where last_sign_in_at is not null group by 1) j),
    'themes', (select count(*) from public.themes where hidden is null),
    'premium', (select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(w.username, w.name), 'until', p.until) order by p.until), '[]')
      from public.premium p left join public.profiles w on w.id = p.id),
    'readings', (select coalesce(jsonb_agg(to_jsonb(r) order by r.day), '[]') from (
      select distinct on (name, case when day >= daily then day else date_trunc('month', day)::date end) day, name, people, posts, typed
      from public.admin_readings where day >= daily - interval '1 year'
      order by name, case when day >= daily then day else date_trunc('month', day)::date end, day desc) r)
  );
end $$;
revoke execute on function public.admin_numbers(jsonb) from public, anon, authenticated;
grant execute on function public.admin_numbers(jsonb) to service_role;
