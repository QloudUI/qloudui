/*
 * How many wallpapers a member had painted. The message that ordered one is marked; what was painted is never kept.
 * paint_qloudy() is the one way to spend a picture: 5 in 24 hours, so one member can't use up the day's free amount for everyone.
 * Run it in the SQL editor before deploying the qloudy and export-data functions that use it.
 */
alter table public.qloudy_asks add column painted boolean not null default false;

/** true: go ahead, and it counts. false: that was the last one for today, or there is no premium. back: no picture came, so the last one doesn't count. */
create function public.paint_qloudy(who uuid, back boolean default false) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.premium where id = who and until > now() for update; -- locked, so two messages at once can't both take the last one
  if found and back then
    update public.qloudy_asks set painted = false where id = (select id from public.qloudy_asks where account = who and painted order by asked_at desc, id desc limit 1);
    return found;
  end if;
  if not found or (select count(*) from public.qloudy_asks where account = who and painted and asked_at > now() - interval '1 day') >= 5 then return false; end if;
  update public.qloudy_asks set painted = true where id = (select id from public.qloudy_asks where account = who and not painted order by asked_at desc, id desc limit 1);
  return found;
end $$;
revoke execute on function public.paint_qloudy(uuid, boolean) from public, anon, authenticated;
grant execute on function public.paint_qloudy(uuid, boolean) to service_role;
