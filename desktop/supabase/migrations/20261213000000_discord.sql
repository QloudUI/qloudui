-- Discord: what the QloudUI Discord gives an account (a role, a prize), shown on that account's Profile.
-- People link Discord from their Profile (Supabase's own identity linking), so auth.identities ties a Discord ID to an account.
-- A Discord bot holding the secret key gives rewards through give_reward(); an account can only read its own.

create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  account uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 60),
  about text not null default '' check (char_length(about) <= 200),
  given_at timestamptz not null default now()
);
create index rewards_by_account on public.rewards (account, given_at desc);

revoke all on public.rewards from anon, authenticated;
grant select on public.rewards to authenticated, service_role; -- the second is for Download my data (export-data)
alter table public.rewards enable row level security;
create policy "see only your own rewards" on public.rewards for select to authenticated using (account = (select auth.uid()));

-- The bot knows someone's Discord ID, not their account: this finds whoever linked that Discord account and gives it the reward.
-- Returns the reward's id, or null when nobody has linked that Discord account. Only the secret key (service_role) may call it.
create function public.give_reward(discord_id text, title text, about text default '') returns uuid
language plpgsql security definer set search_path = '' as $$
declare who uuid; made uuid;
begin
  select user_id into who from auth.identities where provider = 'discord' and provider_id = discord_id;
  if who is null then return null; end if;
  insert into public.rewards (account, title, about) values (who, title, about) returning id into made;
  return made;
end $$;
revoke execute on function public.give_reward(text, text, text) from public, anon, authenticated;
grant execute on function public.give_reward(text, text, text) to service_role;
