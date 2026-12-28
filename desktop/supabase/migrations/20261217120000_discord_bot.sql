/*
 * What the QloudUI Discord bot remembers between two minutes (functions/discord-bot). Run after 20261213230000_discord_members.sql.
 * One row: whose turn it is, which version of its commands Discord has, who was in the server a minute ago and the last theme it told
 * the team about. An ID leaves this row when the person leaves the server. Only the server's secret key can read or change it.
 */
create table public.discord_bot (
  one boolean primary key default true check (one),
  turn_at timestamptz not null default '2000-01-01',
  setup text,
  members text[], -- null until the first look, so the people already there aren't logged as new
  themes_at timestamptz not null default now()
);
insert into public.discord_bot default values;
alter table public.discord_bot enable row level security;
revoke all on public.discord_bot from anon, authenticated;
grant select, insert, update, delete on public.discord_bot to service_role;

/** Someone left the Discord server: their Linked up badge goes too, without waiting for them to open their Profile. */
create function public.discord_left(ids text[]) returns void language sql security definer set search_path = '' as $$
  delete from public.discord_members m using auth.identities i where i.user_id = m.account and i.provider = 'discord' and i.provider_id = any(ids)
$$;
revoke execute on function public.discord_left(text[]) from public, anon, authenticated;
grant execute on function public.discord_left(text[]) to service_role;
