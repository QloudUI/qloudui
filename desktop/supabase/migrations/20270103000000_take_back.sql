/*
 * Buying one Premium thing on its own, and what happens to Premium things when money goes back (supabase/README.md, Payments and Library).
 * With Premium everything here is free to take, and what was taken stays when Premium ends. After money back it doesn't: what someone took in that
 * time locks again, unless they pay for it. Presents, bought things and what they made themselves stay.
 * Run it after 20270102000000_early_birds.sql, as one block, and BEFORE the pay function that calls it goes out.
 */
begin;
do $$ begin if to_regprocedure('public.premium_cursor(text)') is null then raise exception 'Run 20270102000000_early_birds.sql first: without it money back would open 30 new pictures.'; end if; end $$;

alter table public.subscriptions add column held_at timestamptz, add column withdrawn_at timestamptz; -- a withdrawal being worked on, and when one was asked for. Only the pay function sees them
alter table public.library add column payment text; -- what paid for a bought one: Stripe's payment, or the subscription they withdrew from and kept it

-- what one thing costs on its own, in hundredths of the currency Premium is sold in. 'theme:*' is a Premium theme without a row of its own, such as a new one
alter table public.paid_items drop constraint paid_items_item_check;
alter table public.paid_items add constraint paid_items_item_check check (item ~ '^(wall|look|theme|post):\*$' or item ~ '^wall:[a-z0-9-]{1,40}$' or item ~ '^(look|theme):[a-z0-9-]{1,60}$' or item ~ '^post:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');
insert into public.paid_items (item, cents) values ('theme:*', 349), ('look:*', 249), ('wall:*', 199), ('post:*', 199);
-- three steps for each kind, by how much is drawn, how much of it moves and how much comes with it. The app and Qloudy Verse read them here each time, so a change shows at once
insert into public.paid_items (item, cents)
  select p.kind || id, p.cents from (values
    ('theme:', 399, array['attic-rain', 'blue-hour', 'chrome-rose', 'cloud-laundry', 'corner-shop', 'garden-day', 'ink-frame', 'pilot-seat', 'pixel-night', 'save-point']),
    ('theme:', 349, array['aero-dream', 'cherry-counter', 'cobalt-console', 'desk-grid', 'lantern-ferry', 'pastel-pop', 'seaside-stop', 'strawberry-milk', 'two-ink-press', 'velvet-stage', 'violet-station']),
    ('theme:', 299, array['frost-lab', 'hi-fi-hour', 'lake-cabin', 'lilac-letter', 'night-chart', 'night-garage', 'tea-room', 'understory']),
    ('look:cursor-', 299, array['great-wave', 'jade-dragon', 'koi-pond', 'magical-girl', 'shadow-king', 'spirit-fox', 'star-train']),
    ('look:cursor-', 249, array['clockwork', 'jellyfish', 'lantern-night', 'mecha', 'northern-lights', 'power-up', 'spell-circle', 'wildfire']),
    ('look:cursor-', 199, array['diamond', 'disco', 'liquid-chrome', 'sakura', 'stained-glass']),
    ('wall:', 249, array['oni-mask', 'sakura-bridge', 'sky-whale', 'snow-wolf', 'tower-library']),
    ('wall:', 199, array['dusk-train', 'midnight-pass', 'rain-bus-stop', 'ramen-alley', 'rooftop-dusk', 'star-sea', 'tide-girl']),
    ('wall:', 149, array['above-fog', 'neon-window', 'obsidian-glass'])
  ) as p (kind, cents, ids), unnest(p.ids) as id
  on conflict (item) do update set cents = excluded.cents;

/** Null: free, or not sold on its own. */
create function public.price_of(thing text) returns integer language sql stable security definer set search_path = '' as $$
  select case when public.is_paid(thing) and (thing !~ '^theme:' or public.premium_theme(substr(thing, 7))) then coalesce((select cents from public.paid_items where item = thing), (select cents from public.paid_items where item = split_part(thing, ':', 1) || ':*')) end
$$;

/** What someone used of Premium since then: the Premium things they took, each with its own price, and how many messages to Qloudy. */
create function public.premium_taken(who uuid, since timestamptz) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'items', coalesce((select json_agg(json_build_object('item', l.item, 'cents', public.price_of(l.item)) order by l.got_at, l.item) from public.library l where l.account = who and l.got = 'premium' and l.got_at >= since), '[]'::json),
    'messages', (select count(*) from public.qloudy_asks a where a.account = who and a.asked_at >= since))
$$;

/** Locks what they took with a subscription in a time whose money went back, or that was never paid. keep: what they pay for instead. Twice does no harm. */
create function public.take_back(who uuid, sub text, since timestamptz, upto timestamptz default null, keep text[] default '{}') returns void language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('library' || who::text)); -- the same lock as own_item()
  update public.library l set got = case when l.item = any (keep) then 'bought' else 'free' end, payment = case when l.item = any (keep) then sub end -- 'free' on a paid thing opens nothing (owns()), in older apps too, and own_item() still counts it in the 30 a month
    where l.account = who and (l.got = 'bought' and l.payment = sub or l.got = 'premium' and l.got_at >= since
      and l.got_at < coalesce(upto, 'infinity')
      -- never what another subscription paid for, unless they pay for it now: all of one that ran, or runs, to the end of its paid time, else all but its last month, which was sent back or never paid
      and (l.item = any (keep) or not exists (select 1 from public.subscriptions s where s.account = who and s.id <> sub and l.got_at >= s.created_at
        and l.got_at < case when s.until >= s.paid_to then s.until else s.paid_to - case s.every when 'year' then interval '1 year' else interval '1 month' end end)));
end $$;

/** One withdrawal at a time for a subscription: two presses in one moment, each with other things to keep, would mix. on: true for who may go on. Off again when it's done, with the time it was asked for; one that stopped halfway lets go after three minutes. */
create function public.hold_withdrawal(sub text, on_now boolean, asked timestamptz default null) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if on_now then update public.subscriptions set held_at = now() where id = sub and (held_at is null or held_at < now() - interval '3 minutes');
  else update public.subscriptions set held_at = null, withdrawn_at = coalesce(asked, withdrawn_at) where id = sub; end if;
  return found;
end $$;

/** A payment for one thing came in. 'ok': it's theirs. 'back': they had it already, say from two tabs, or the account is gone, so the money goes back. */
create function public.buy_item(who uuid, thing text, pay text) returns text language plpgsql security definer set search_path = '' as $$
declare had public.library;
begin
  if not exists (select 1 from auth.users where id = who) then return 'back'; end if;
  perform pg_advisory_xact_lock(hashtext('library' || who::text));
  select * into had from public.library where account = who and item = thing;
  if had.payment = pay then return 'ok'; end if; -- told twice
  if had.got in ('premium', 'bought', 'gift') then return 'back'; end if;
  insert into public.library (account, item, got, got_at, payment) values (who, thing, 'bought', now(), pay)
    on conflict (account, item) do update set got = 'bought', got_at = now(), payment = excluded.payment;
  return 'ok';
end $$;
/** The money for one thing went back. True when that payment was for one. */
create function public.item_back(pay text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.library set got = 'free' where payment = pay and got = 'bought';
  return exists (select 1 from public.library where payment = pay);
end $$;
/** The bank asked for the money and we won, so what that locked opens again: one bought thing (true when that payment was for one), or what they took with Premium in a month. */
create function public.item_kept(pay text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.library set got = 'bought' where payment = pay and got = 'free';
  return exists (select 1 from public.library where payment = pay);
end $$;
create function public.give_back(who uuid, since timestamptz, upto timestamptz) returns void language sql security definer set search_path = '' as $$
  update public.library set got = 'premium' where account = who and got = 'free' and got_at >= since and got_at < upto and public.is_paid(item)
$$;

revoke execute on function public.price_of(text), public.premium_taken(uuid, timestamptz), public.take_back(uuid, text, timestamptz, timestamptz, text[]), public.buy_item(uuid, text, text), public.item_back(text), public.hold_withdrawal(text, boolean, timestamptz), public.item_kept(text), public.give_back(uuid, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.price_of(text), public.premium_taken(uuid, timestamptz), public.take_back(uuid, text, timestamptz, timestamptz, text[]), public.buy_item(uuid, text, text), public.item_back(text), public.hold_withdrawal(text, boolean, timestamptz), public.item_kept(text), public.give_back(uuid, timestamptz, timestamptz) to service_role;
commit;
