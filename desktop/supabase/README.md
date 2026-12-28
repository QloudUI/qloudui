# CrackedUI's server

Marketplace and Profile use one Supabase project. Without it, those two pages say the community can't be reached, and the rest of the app works as before.

## Set it up once

1. Make a project at supabase.com on the free plan, in the **Central EU (Frankfurt)** region. Turn on two-factor sign-in for your own Supabase account.
2. In the SQL editor, run `migrations/20261210000000_community.sql`. It makes the tables, their access rules and the `themes` storage bucket.
3. Under Authentication, then Emails, edit the **Magic Link** template so the email shows the code: put `{{ .Token }}` in it. The app signs people in with that 6-digit code, not a link.
4. Copy `../.env.example` to `../.env.local`. Fill in the project's URL and its **publishable** key. Never use the secret key in the app.
5. Deploy the two server functions behind Delete my account and Download my data: `supabase functions deploy delete-account --no-verify-jwt` and the same for `export-data`. Each checks the person's sign-in itself, and Supabase gives them the secret key on its own.

## Linking Discord (Profile page)

People link their Discord on their Profile. Roles and prizes the QloudUI Discord gives them then show up there as badges.

1. In the SQL editor, run `migrations/20261213000000_discord.sql`. It makes the `rewards` table and `give_reward()`.
2. At discord.com/developers, make an application called **QloudUI**. Under OAuth2, add the redirect `https://<your project>.supabase.co/auth/v1/callback` and copy the Client ID and Client Secret. Keep the secret out of git and out of chats.
3. In Supabase, under Authentication, then Sign In / Providers: turn **Discord** on and paste the two values. On the same page, turn on **Allow manual linking**.
4. Under Authentication, then URL Configuration, add these redirect URLs: `http://127.0.0.1:47823/discord` (the app on a computer) and the website's app address, for example `https://qloudui.com/app/`.
5. Deploy `export-data` again, so Download my data includes rewards and the linked Discord.

In the app, Discord's page opens in the person's own browser and comes back to a listener the app opens on `127.0.0.1:47823` for that one reply (`src-tauri/src/discord.rs`). Supabase links the account before the browser comes back, so after every try the app asks the server what's linked instead of trusting the reply. Whoever says yes on Discord's page links their own Discord to the account that opened the page, so nobody should say yes on a link someone sent them.

**Giving a reward from Discord:** the bot's `/reward` calls `give_reward(discord_id, title, about)`. It finds whoever linked that Discord account and returns the reward's id, or null when nobody has. Accounts can only read their own rewards; nobody can write them but the secret key.

## Connected with the community (Profile page)

The Community card and the Linked up badge show who is in the QloudUI Discord server right now. The `discord-community` function asks Discord each time someone opens their own Profile, so leaving the server shows too. Until these steps are done, the card says the server can't check yet, with the invite next to it, and no one has the badge.

1. At discord.com/developers, open the **QloudUI** application, then **Bot**. Press Reset Token and copy the token straight into step 4. Keep it out of git and out of chats.
2. Under OAuth2, then URL Generator, tick only **bot**, with no permissions. Open the address it makes and add the bot to the QloudUI server.
3. The invite is `INVITE` in `src/community.ts`: it never expires. If it ever has to change, the secret `DISCORD_INVITE` (`https://discord.gg/…`) replaces it without a new version of the app.
4. In Supabase, under Edge Functions, then Secrets, add `DISCORD_BOT_TOKEN`. The server's ID is `GUILD` in `functions/_shared/discord.ts`.
5. In the SQL editor, run `migrations/20261213230000_discord_members.sql` (after the follows file).
6. Deploy: `supabase functions deploy discord-community --no-verify-jwt`, then `export-data` again.

`discord-member`, the first version of this check, stays deployed for copies of the app from before 13 December 2026.

Other people's view of the badge uses the last answer: someone who leaves the server keeps it there until they next open their own Profile, or until the bot below notices, within a minute. The bot only notices people who leave after its first run.

## The Discord bot (the QloudUI server)

The `discord-bot` function is the bot people use in the QloudUI Discord. Discord sends it each command, button and form, so nothing has to stay running. It uses `DISCORD_BOT_TOKEN` from above and needs no other secret. The app's public key is in `functions/discord-bot/index.ts`; change it there if you ever make a new Discord app. The channels it writes in are `PLACE` in `functions/_shared/bot-parts.ts`.

1. In the Discord server, give the bot's role these permissions: View Channels, Send Messages, Send Messages in Threads, Create Public Threads, Create Private Threads, Embed Links, Attach Files, Add Reactions, Manage Messages, Manage Threads, Read Message History. Never Administrator. If the bot has no role, make one and give it to the bot. A channel that is private or read-only also needs that role allowed in the channel itself: View Channel, Send Messages, Embed Links and Read Message History in #mod-log, #contact-the-team and #new-themes, plus the private thread permissions in #contact-the-team. All of this is set on our server since 16 December 2026.
2. In the SQL editor, run `migrations/20261217120000_discord_bot.sql`.
3. Deploy: `supabase functions deploy discord-bot --no-verify-jwt`. From the dashboard, check that "Verify JWT" is off.
4. Start its timer in the SQL editor, with your project's address. It needs `pg_cron`, which `20261216180000_visits.sql` turns on:

   ```sql
   create extension if not exists pg_net;
   select cron.schedule('discord-bot', '* * * * *', $$select net.http_post('https://<your project>.supabase.co/functions/v1/discord-bot/tick', timeout_milliseconds := 10000)$$);
   select cron.schedule('tidy-cron-log', '17 3 * * *', $$delete from cron.job_run_details where end_time < now() - interval '3 days'$$);
   ```

   The last line keeps the timer's own log from filling the database.

Within a minute the bot gives Discord its commands and its address, turns on its access to the member list, puts the buttons in #contact-the-team, and tries once to take the server's picture if it has none. After a change to the commands or buttons, deploying again is enough. To stop the timer: `select cron.unschedule('discord-bot');`. The commands then still work.

| Who | What |
|---|---|
| Everyone | `/help`, `/faq`, `/theme`, `/bug`, `/suggest`, the buttons in #contact-the-team, and "Report to the team" in a message's menu under Apps |
| The team | `/warn`, `/warnings`, `/clear`, `/reward`, and the buttons in #mod-log that post a bug, an idea or a new theme in public. Timeouts, kicks and bans are Discord's own commands |
| On its own | Logs in #mod-log who joined and who left, takes the Linked up badge from someone who left, and shows the team new Marketplace themes |

- What it keeps: one row in `discord_bot`, with the Discord IDs of the people in the server now. An ID goes when that person leaves. Warnings, reports and the log are messages in #mod-log, so deleting one there deletes it for good.
- Discord's AutoMod doesn't read what a bot posts. So what members write in `/bug` and `/suggest`, and the themes they publish, go to #mod-log first, and the bot posts them in public only when someone on the team presses the button.
- `/warnings` reads the newest 500 entries of #mod-log. An older warning doesn't count any more.
- A theme published while its maker's profile was hidden may not be shown to the team if they go public later.
- Each command, form and button costs one call of the function, and the timer about 44,000 a month, of the 500,000 the free plan has.
- The timer reads the whole member list every minute: at 3,000 members that is about 2.9 GB of database traffic a month. Check the plan's limit before the server gets that big.

## Signing in with Google or Discord

Both are on the website and in the app. Turn each on under Authentication, then Sign In / Providers. The app comes back through `http://127.0.0.1:47823/discord`, the redirect URL Discord linking already uses, so that one has to be on the list. Supabase joins accounts with the same confirmed email, so someone who used the email code before keeps their profile.

## Robots (the check at the sign-in)

Asking for a sign-in code goes past Cloudflare Turnstile (free), so a program can't make accounts by the hundred. It runs on `check/` on the website, in a frame (`src/captcha.ts`). Without a site key nobody is checked, and nothing else changes. Google and Discord sign-in don't pass it. It stops programs, not a patient person with many addresses.

1. Put the website with `check/` online first.
2. In Cloudflare, under Turnstile, add a widget named `qloudui-sign-in`: hostname `qloudui.com`, mode Managed. Its site key goes in `../../netlify.toml` as `TURNSTILE_SITE_KEY` (it's public). Publish, then ask for a code on the website once: it still works, because the server doesn't ask yet.
3. Decide about the desktop app before going on: versions up to 0.1.4 don't know the check, so after the next step they can't send codes. Google and Discord sign-in still work there, and people who are signed in stay signed in. Best is to release a version with the check first.
4. In Supabase, under Authentication, Attack Protection: switch on captcha protection, choose Turnstile and paste the widget's **secret** key there. Keep it out of git and out of chats.
5. Ask for a code on the countdown or in Verse, in the web app and in the desktop app.

To stop checking, switch it off again in the same place.

## Photo, cover, bio and links (Profile page)

In the SQL editor, run `migrations/20261213120000_profile_details.sql`, then deploy `export-data` again. Until then profiles work as before, and saving a bio, a link or a picture says it isn't switched on yet.

For Facebook, Threads, LinkedIn, Pinterest and Bluesky links, run `migrations/20261219000000_more_links.sql` before the site that offers them goes live. Until then, saving one of those is turned down.

Photos and covers are drawn again in the app before they upload, which drops hidden details such as where a photo was taken. They go into the account's own folder in the `themes` bucket.

## Usernames, private profiles and the badge switch (Profile page)

In the SQL editor, run `migrations/20261213180000_username_privacy.sql` (after the two files above it), then deploy `export-data` again. Until then the app works as before and doesn't show these settings.

- Profiles made before this stay public and get a username made from their name. New ones are made by the server at the first sign-in, private, with a name and username from the Google or Discord name, or the start of the email address. People can change both.
- A username belongs to one person at a time: 3 to 20 letters, digits or `_`. It's free again when its owner changes it or deletes the account. Names that could pass for QloudUI (`admin`, `support_1`, `supp0rt`, anything with `qloud`, `cloudui` or `crackedui` in it) are refused; give one out from the SQL editor, for example `update profiles set username = 'qloudui' where id = '…'`.
- Someone who signs in with Google starts with a copy of their Google photo in their own folder, so looking at a profile never calls Google.
- Desktop apps built before this can't show the switch and can count profile numbers wrong, someone who makes a profile in one is private until they open the website or update. Build the app again after running the file.

## Followers and following (Profile page)

In the SQL editor, run `migrations/20261213210000_follows.sql` (after the files above), then deploy `export-data` again. Until then the app works as before: no Follow button and no People section.

- `follows_of()` is the one way to see who follows whom. It hands over the count and the newest 100 on each side.

## Who sees what (Edit profile, Privacy)

In the SQL editor, run `migrations/20261213235000_who_sees_what.sql` (after the files above, `discord_members` included: both change `profile_of`, and this one has the latest), then deploy `export-data` again: it reads the new columns, so deploying it before the file breaks Download my data. Run it before the app and the website that come with it go live: until then they show only public, private and the badge switch, and following a private profile is refused although the page offers it.

- Three levels. Public: everyone sees the profile. Private: everyone sees only the card, also in other people's lists. Hidden: the card too, but only with the link, and no list names the person. Anyone with a profile can follow all three.
- Profiles that were private become hidden, because no list named them before. New profiles start hidden.
- Switches for the themes, followers, following, Discord name and badges. The first four count only on a public profile.

## Qloudy Premium's chat (Qloudy Agent, the Premium side)

The app sends a Premium member's message to the `qloudy` function, which asks Claude with our own key and sends back what to change. The key stays on the server. Until these steps are done, a member's message gets "Qloudy Premium didn't answer"; the free chat isn't affected.

1. In the SQL editor, run `migrations/20261214200000_qloudy.sql`. It makes the table that counts messages and `ask_qloudy()`, which checks Premium and the limits.
2. At platform.claude.com, make an API key named `qloudui-premium-chat`. Then set a monthly limit under [Spend limits](https://platform.claude.com/spending/spend-limits): it holds for the whole account or workspace, not for one key. Keep the key out of git and out of chats.
3. In Supabase, under Edge Functions, then Secrets, add it as `ANTHROPIC_API_KEY`.
4. Deploy: `supabase functions deploy qloudy --no-verify-jwt`, then `export-data` again. `export-data` reads the new table, so deploying it before step 1 breaks Download my data.
5. Give an account Premium: `insert into premium (id, until) select id, now() + interval '30 days' from auth.users where email = '…' on conflict (id) do update set until = greatest(premium.until, excluded.until);` (it never makes a longer Premium shorter).

- Limits: 8 messages a minute and 200 in any 31 days for each member, in `ask_qloudy()`. A message holds 100,000 characters (`LONGEST` in `src/chat-input.tsx`), and up to 12 earlier messages of 12,000 (`MEMORY` in `_shared/qloudy-prompt.ts`) go along, so the longest costs about 9 cents to read on Sonnet 5.6; the function takes 120,000 (`MAX_TEXT` in `_shared/qloudy.ts`), as the theme goes with it. Raising the limit: deploy the function first, then the app. A message counts once it's sent to Claude, also when the answer fails.
- To switch the chat off for everyone, remove the AI keys (`ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`).
- Paying for it: see Payments below.
- Links: the function opens up to three web addresses from the chat, finds the picture each page shares (`_shared/links.ts`: https and public names only, checked at every redirect) and shows it to Claude, which can also search the web and read a page, twice each per message. A search costs about 1 cent. If web search is switched off in the Claude Console, the answer comes without it (a little later, after a second try) and the log says so.
- Each answer comes back with what it used: tokens read and written, web searches, and the price in dollars (`_shared/price.ts`, from the counts Anthropic sends and its price list; change the prices there when Anthropic does). The chat shows it under the answer, only to the accounts in the secret `COST_VIEWERS` (their ids from Authentication > Users, with commas between them). Without that secret nobody gets it. Nothing about it is stored on the server, and an answer stopped halfway is billed but not shown.
- Claude can change every part of a theme, use a picture someone attaches, and make new things: drawn wallpapers, cursors, shortcut icons, widgets, looks and automations. The tools and the community rules are in `_shared/qloudy-prompt.ts`; the app checks and runs each call (`src/agent.ts`, `src/agent-build.ts`). Changing the prompt or the tools means deploying `qloudy` again; an app from before the builder doesn't send `builds`, so it only gets the first ten tools, and one from before the paint box doesn't send `paints`, so it gets the shorter instructions (`OLD_SYSTEM`).
- What keeps the price down: the instructions are cached for an hour, shared by everyone (reading them back costs a twentieth of sending them fresh); `<paint>` elements, where Claude names a skyline or a forest and the app draws it (`src/paint-box.ts`); retouching the last drawing instead of drawing it again (`src/drawings.ts` keeps the last ten on the person's computer); and Claude Haiku 5.5 for tiny changes such as "dock on the left" (`src/quick.ts` decides; when Haiku does nothing with it, Sonnet gets it).
- After a build with a new wallpaper, the app sends the painted picture back once, so Claude can fix what looks wrong before it lands. That doesn't count as a message, and neither does the one second try offered under a new theme: `ask_qloudy()` gets `free` for them. Their cost does count in the dollar caps. Run `migrations/20270106000000_free_looks.sql` (not run yet, 28 Dec 2026; it goes after `20270104000000_first_days.sql`) before deploying a `qloudy` that sends it, or every look is refused and people keep the sketch. Deploy `qloudy` before the app that asks for the looks.
- **The same steps whatever AI key is set** (`_shared/research.ts`, `_shared/qloudy.ts`): for a new theme or picture a small model searches the web with the member's own words, judges the matches and writes a short brief on the closest one; the big model builds from that; the result is checked, and a picture that missed is painted once more. The instructions are the same for every company.
- **Which AI answers** (`_shared/providers.ts`): the first key that is there, in this order: `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`. The secret `QLOUDY_PROVIDER` (anthropic, gemini or openai) picks one when there are several. Before another company answers or paints for members, name it in the privacy texts: `landing.html` ("Who sees my Premium messages?"), `src/settings.tsx` and `../legal/privacy.html`. Google's terms also ask apps that use its search to show its search suggestions, which the app doesn't do yet.
- **Wallpapers** (`_shared/painter.ts`): made new for each request, never taken from our library. Claude makes no pictures, so with only an Anthropic key it draws them as SVG. With a Gemini or OpenAI key, also next to Anthropic's, that company's image model paints them: Nano Banana 3 at 2K (about 5 cents a picture, up to twice when the check has it painted again; paid Google accounts only) or GPT-Image-2.6 Flare at 1920 x 1088 (billed by the token). After a 401, 403 or 429 the next ten minutes go straight to drawing. An app that doesn't send `photos` always gets the drawing. Cloudflare is only for painting the library below.
- Cost ledger and caps: run `migrations/20261227000000_qloudy_ledger.sql` (live since 18 Dec 2026) before deploying `qloudy` and `admin`. Env vars (all optional): `QLOUDY_DAY_USD` (all members, per Italian day, default 10), `QLOUDY_MEMBER_DAY` (messages per 24 h, default 30), `QLOUDY_MEMBER_USD` (estimated dollars per member in 31 days, default 4), `QLOUDY_FALLBACK=off` (drops the fallback beta). At the day cap the chat answers "Premium is resting for today". The admin page shows the total, and at half of it an email comes (Emails to us, below). A failed answer (429, 5xx, no connection) is given back.
- In the first 14 days of a subscription the messages build up: 10 to start with, then 5 more each day, and the share in dollars with them (`first_days()`). Live since 28 Dec 2026. In a new project: deploy `qloudy` first, then run `migrations/20270104000000_first_days.sql` (after take_back, Payments step 1). Someone who comes back starts like this again, because each subscription has its own 14 days for a refund. Premium given by hand isn't held back.
- Each member gets 5 painted pictures in 24 hours, in `paint_qloudy()`. Run `migrations/20261218000000_qloudy_pictures.sql` first, then deploy `qloudy` and `export-data`: without it nothing is painted, and Download my data stops working.
- **The wallpaper library** (`_shared/library.ts`, the `library` folder): pictures painted ahead of time, free for everyone; downloading one takes a free account. Qloudy Premium never takes one: they are the person's own to pick. Their list and small pictures are static files on the website, qloudui.com/library (`scripts/build.mjs` copies the `library` folder there). The large previews and the 4K files are in a closed bucket; see Library below.
  1. Put `CLOUDFLARE_ACCOUNT_ID=` and `CLOUDFLARE_AI_TOKEN=` in `desktop/.env.local` (git ignores it) and run `node --env-file=.env.local scripts/paint-library.mjs` in `desktop`. It paints about a free day's worth into `library-new`.
  2. Open `library-new/board.html`, delete the pictures that aren't good enough, then run `ESRGAN=<path to realesrgan-ncnn-vulkan.exe> node scripts/paint-library.mjs keep all`. Without ESRGAN (free, [Real-ESRGAN v0.2.5.0](https://github.com/xinntao/Real-ESRGAN/releases/tag/v0.2.5.0)) the pictures stay 1920 wide instead of 4K.
  3. Upload the new files in `library-full/free` and `library-full/mid` to the same folders of the closed `walls` bucket. Then push to main: the website's build publishes the list and the small pictures. The other way round, new ones are shown that nobody can download. When many people use the library, move it to a Cloudflare Pages project (no traffic limit): make the project first, then change the address in `_shared/library.ts`, `src-tauri/tauri.conf.json` and `netlify.toml`.
  4. More ideas go in `library/ideas.json`: id, name, search words, what the picture shows, its shelf, and what moves in it (`rain`, `stars:.2 water:.6`; the list is in `src/live-fx.ts`). Set what moves after you have seen the picture: the numbers are places in it, 0 at the top left and 1 at the bottom right. Never use an id again for another picture.
- The app asks with `stream: true` and gets what Claude is doing as it happens; without it the answer is one JSON, as before. Closing the chat stops Claude.

## Payments (subscribing to Qloudy Premium)

Built on 24 Dec 2026, not switched on: buying opens by itself once the three secrets below are set. To close it again, remove only `STRIPE_PRICE_ID`: people who pay can still cancel, delete their account and renew, which needs the other two. While it's closed the app says subscriptions aren't open yet.

Stripe takes the money, through Checkout with its [Managed Payments](https://docs.stripe.com/payments/managed-payments): Stripe is the seller on the receipt and handles the VAT, disputes and questions about payments. No card detail reaches us. The `pay` function (`_shared/pay.ts`) does four jobs: it gives the app the price and Stripe's pages, it sells one Premium thing on its own, it changes a member's own subscription when they ask in the app, and it listens to Stripe. On each message it asks Stripe how the subscription stands and writes that to `subscriptions` and `premium.until`, so a message that comes twice, late or out of order changes nothing.

1. In the SQL editor, run `migrations/20261229000000_subscriptions.sql`, then `migrations/20261231000000_pass.sql` (which pass a member gets: monthly or yearly), then `migrations/20270102000000_early_birds.sql` (the 20 Premium cursors; it needs `20270101000000_opening.sql` first), then `migrations/20270103000000_take_back.sql` (prices for single things, and what happens to Premium things when money goes back; it refuses to run before early_birds). All of them before step 5.
2. In Stripe, in a sandbox first: switch on Managed Payments (it asks what you sell; the account's owner does this, with their business details). Make the product Qloudy Premium with a product category marked "Eligible for Managed Payments" (without one, checkout can fail) and one monthly price in US dollars. On that same price add euro ("Add a price by currency") with a round amount of its own. Set the tax behaviour to **inclusive** for both currencies, so people pay the price they see: without it Stripe adds the tax on top. Euro countries then pay the euro price, the US pays dollars, and Stripe turns the dollar price into the buyer's own currency everywhere else. Don't add more currencies by hand: we would pay the conversion on each of them. In Settings, set Checkout to one subscription per customer, switch on the customer portal with cancelling at the end of the month and changing the card, and leave its login link on (one subscription per customer needs it). For failed payments, choose retries over 2 weeks at most, and to cancel the subscription when all of them fail: longer than a month would give Premium away. Leave payment methods that take days, such as SEPA Direct Debit, off: a withdrawal while one is on its way would send nothing back. For real payments also switch on Stripe's emails about upcoming renewals, cards that expire and failed payments (Settings, Billing, Subscriptions and emails): we can't send any ourselves, and in a sandbox none go out.
3. In Stripe, under Webhooks, add `https://<project>.supabase.co/functions/v1/pay` with these events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`, `charge.dispute.created`, `charge.dispute.funds_withdrawn`, `charge.dispute.funds_reinstated`, `refund.failed`. In Settings, Managed Payments, switch off refunds that Stripe approves without asking us: a refund they give by themselves is always the whole amount.
4. In Stripe, make a restricted key named `qloudui-premium-payments`: write for Checkout Sessions, Customer portal, Subscriptions, PaymentIntents and Charges (sending money back is part of Charges), read for Prices and Invoices. When the function's log says `Stripe 403`, the key misses a permission, and the request log in Stripe names it.
5. Deploy `pay` with "Verify JWT" off (it checks the sign-in, or Stripe's signature, itself), then `delete-account` and `export-data` again. Both read the new table: deployed before step 1, deleting an account and Download my data stop working. A new `pay` goes up before the website or app that needs it: with an older one, Cancel Premium in the app says it didn't work.
6. In Supabase, under Edge Functions, then Secrets, add `PAY_TESTERS` first: the account ids that may try it, with commas between them. With a sandbox key only they see a price and can pay, because play money switches on real Premium. Then add `STRIPE_SECRET_KEY` (that key), `STRIPE_WEBHOOK_SECRET` (from the webhook's page, starts with `whsec_`) and `STRIPE_PRICE_ID` (starts with `price_`). Keep them out of git and out of chats. Last, because they open buying.
7. Sign in with a test account, reload the page, and try it with Stripe's test card 4242 4242 4242 4242: subscribe, see Premium come on, then in your pass on the Profile page press Cancel Premium, Keep Premium and Withdraw from contract here. After each, look in Stripe that the subscription, or the refund, says the same. For a refused renewal, pay with 4000 0000 0000 0341, which works once and fails later, and use Run simulation on the subscription in Stripe to jump a month ahead. Pay from two tabs with two emails: the second one has to be refunded and cancelled. Three things only a sandbox can show: right after a simulated renewal, while its invoice is still a draft, press Cancel Premium and check that the invoice is never charged; while a payment is failing, cancel on Stripe's own page and check that the subscription ends at once; and look in the webhook's log that `charge.refunded` arrives, since Link is the seller. Download one Premium wallpaper with that account. Then the refund rules: withdraw once with nothing used (everything comes back), and once after taking a theme and a cursor pack, paying for one of them (the days and that price stay, the other one locks). Buy one theme on its own, then refund it in Stripe and see it lock. Try the box for a code. Right after a simulated renewal is charged, cancel and see that nothing is charged twice. The app writes "This is a test" while the price is a sandbox one.
8. For real money, first remove `STRIPE_PRICE_ID`, cancel the test subscriptions in the sandbox and delete its webhook, so nothing of it is written again. Then clear what the test left behind, in the SQL editor (it takes Premium away only from accounts that got it by a test payment):
   ```sql
   begin;
   delete from public.premium p using public.subscriptions s where s.account = p.id and s.until = p.until;
   delete from public.subscriptions;
   commit;
   ```
   Then repeat steps 2, 3, 4 and 6 in the live account. A price, key and webhook secret from the sandbox don't work there. Never run this SQL after the first real payment.

- **A code with a discount** (built 27 Dec 2026, not tried with Stripe yet): people type it on Stripe's page. This repository is public, so the code's name is never written in it, in a commit or in an issue. For New Year, in Stripe under Product catalogue, Coupons:
  1. New coupon: 50 percent off, duration "Multiple months", 3 months, only for the product Qloudy Premium, at most **99** redemptions, expires on 2 January 2027 at 13:00 Italian time (then 1 January is over everywhere). A percentage works in every currency. The limit belongs on the coupon too: it counts every code made from it.
  2. In the same window, the customer-facing code: again **99** and the same end, and only for first-time orders. Save, open it again and read the time back.
  3. Try it in the sandbox first, with the test card. Look at three things: the page opens, it shows half the price and for how long, and Premium comes on. With a sandbox key the box is there on any day. If Stripe won't have it, the page still opens without the box and the function's log says `no box for a code`: then the code can't be used, so don't post it.
  4. In the **live** account make the coupon and the code again, on 1 January itself, just before the post. Stripe has no start date for a code. Our own page has one: the box for a code is there from 31 December 10:00 UTC, when the new year starts in the first place on Earth, until 2 January 12:00 UTC (`CODE_FROM`, `CODE_UNTIL`). A payment page opened just before the end works for 35 minutes more.
  5. Before that, archive every other active code in the live account. The box takes any active code, so a forgotten 100 percent test code would give Premium away. In the customer portal, keep promotion codes off.
  6. Only when Premium is on sale for everyone, set `NEW_YEAR_CODE=yes` in Netlify's environment variables and publish: the countdown then says a code is coming on the social pages. Without it the countdown doesn't mention it.
  - For a later code, move both dates in `_shared/pay.ts`, `src/subscribe.tsx` and `verse/verse.js`, and deploy `pay`. If a yearly pass comes, allow codes only on the monthly one: on a yearly price Stripe takes the half off the whole year.
- Before opening, the terms and the privacy page need to be online (`legal`, `scripts/legal.mjs`), read by a lawyer first: refunds, the 14-day right to withdraw, and who the seller is.
- How long Premium lasts: a paid month and one day, so a slow renewal locks nobody out. After a refused card, three days from the renewal. A cancelled one runs to the end of the paid month. A full refund or a disputed payment cancels it at once.
- **What people keep** (`20270103000000_take_back.sql`): everything Premium is free while someone has it, and what they took stays theirs when it ends. After a withdrawal, a full refund, a dispute or a month that was never paid, what they took in that time locks (`take_back`), except what they paid for.
- **Money back** (`backOf` in `_shared/pay.ts`): in the first 14 days, only with a bill from the EU, Iceland, Liechtenstein, Norway or the UK, or when Stripe doesn't say where. Used nothing: all of it. Used something: less the days they had, and for each Premium thing they choose to pay its own price or to give it back. It's never charged without their choice, because the law doesn't allow that. The same account can subscribe again after 90 days; one paid on a page that was left open is sent back. The price of a kept thing counts in the currency they paid in: 3.49 euro for who pays in euro. Money we sent back earlier by hand is taken off first, and isn't taken for the withdrawal.
- **Prices of single things** are in `paid_items`, in hundredths of the currency of `STRIPE_PRICE_ID`'s main price. Each Premium theme, cursor pack and wallpaper has its own row, in three steps for each kind: themes 2.99, 3.49 or 3.99, cursor packs 1.99, 2.49 or 2.99, wallpapers 1.49, 1.99 or 2.49. The step follows how much is drawn, how much of it moves and how much comes with it. `theme:*`, `look:*`, `wall:*` and `post:*` are the price of a Premium thing without a row, such as a new one. `update paid_items set cents = 299 where item = 'theme:attic-rain';` changes a price at once: the app and Qloudy Verse read the prices each time they open a page, and Stripe's page asks for the price the server has at that moment. Nothing changes for who has bought it. To stop selling themes or cursor packs on their own, take their rows out; with Premium they stay free. A wallpaper's row is also what makes it Premium, so that one stays.
- Money back means the Premium things go back too: what someone took with Premium in that month locks again (`migrations/20270103000000_take_back.sql`), whether the refund came from the app, from us in Stripe or from Stripe itself. It still counts in the 30 a month, so paying again doesn't give 30 new ones. Bought things, presents and what they made stay. A file already saved on someone's computer can't be locked.
- Premium given by hand stays when it lasts longer than what's paid, and someone who has it isn't asked to pay.
- Someone who pays twice, from two tabs for example, keeps the first subscription. The second is refunded and cancelled by itself, and so is a payment for an account that was deleted meanwhile. When the payment can't be found or Stripe refuses the refund, the second is still cancelled, and it gets the mark `refund` = `by_hand` (below). A payment page works for 35 minutes.
- What a member can do in the app, on their pass: **cancel** (it runs to the end of what's paid; after a refused payment it ends at once and that month isn't charged), **keep** it after all, until the last day, at no cost, **withdraw** in the first 14 days (Money back, above; Premium off at once) and say **why** they stopped, one of six reasons, which Stripe counts. The app and the server allow 20 days, though we say 14: by EU rules a last day on a Saturday, a Sunday or a holiday moves to the end of the next working day (Regulation 1182/71; the lawyer should confirm it). The card and the receipts are on Stripe's page.
- A withdrawal is written on the subscription in Stripe first (`withdrawn`, with the time), then the money goes back. When Stripe refuses the refund, the member is told it comes by hand within 14 days. Then, and also when a bank sends the money back later (`refund.failed`), the subscription gets the mark `refund` = `by_hand`, or the payment when it was for one thing: **type `metadata:refund=by_hand` in Stripe's search box every few days** (the log of `pay` says so too, but it's kept for a short time), send that money back in Stripe, for a withdrawal exactly the amount in its `sum` note (354 usd is 3.54 dollars; the whole payment would also lock what they paid to keep), then change the mark to `done`. A withdrawal that stopped halfway goes on when the member presses again, or by itself with Stripe's next message.
- Deleting an account cancels its subscription first. If Stripe doesn't answer, nothing is deleted.
- Stripe gets the account's id and nothing else from us; the person types their email on Stripe's page. An account can read its own subscription's state and dates, whether it's monthly or yearly, and how much of the month it has used (`supabase/pay.test.ts`).

## Reports

Four things can be reported: a theme, a review, a profile and an answer from Qloudy. Admins read them all on the admin page, where they can take down a theme, a profile photo or a cover. Hiding a review still takes the SQL below.

For reports of profiles and answers, and for reading any of them on the page, in this order:

1. Run `migrations/20261229000000_subscriptions.sql` if it hasn't been (Payments, step 1; it doesn't open payments), then `migrations/20261230000000_flags.sql`, once each in the SQL editor. It also deletes the notes about what each Premium answer cost after 31 days, as the privacy policy says.
2. Deploy `admin` and `export-data`. Before both files have run, Download my data fails.

Until step 1, sending such a report says it isn't switched on yet. A report and what it quotes is deleted after 90 days. To take one off the list sooner, find it in the SQL editor with `select id, created_at, person, left(answer, 80), reason from flags order by created_at desc;` and run `delete from flags where id = '…';`.

After step 1, `select jobname from cron.job;` has to list `prune-flags` and `prune-qloudy-spend`.

### Emails to us

An email comes when something was reported (at once, then at most one an hour) and when Premium has used half of its money for the day (once a day). It has numbers and a link to the admin page, nothing about who. The database's timer calls the `alerts` function every 5 minutes, and `due_alerts()` says whether there's anything to write.

1. In the Google account that should get them, make an app password named `qloudui-alerts` (Google account, Security; it needs 2-step verification).
2. In Supabase, under Edge Functions, then Secrets, add `ALERT_MAIL` (that address) and `ALERT_MAIL_PASSWORD` (the app password). Keep it out of git and out of chats.
3. Deploy `alerts` with "Verify JWT" off. Without the secrets it answers 503 and sends nothing.
4. In the SQL editor, run `migrations/20270105000000_alerts.sql`. To try it, report a theme of another account, and look at the inbox after 5 minutes. Nothing came: the log of `alerts` says why, and it tries again by itself.

### Reports of a theme

In the SQL editor, run `migrations/20261216000000_reports.sql`, then deploy `export-data` again: it reads the new table and column, so deploying it before the file breaks Download my data. Run the file before the website with the Report button goes live; until then, sending a report says it isn't switched on yet.

Look for new ones in the SQL editor:

```sql
select r.created_at, r.reason, r.note, t.id, t.name, p.name as maker, t.hidden
from reports r join themes t on t.id = r.theme join profiles p on p.id = t.owner
order by r.created_at desc;
```

To take a theme off the Marketplace, write why. Its maker reads those words:

```sql
update themes set hidden = 'It uses a picture from another artist without permission.' where id = '…';
```

- To put it back: `update themes set hidden = null where id = '…';`.
- Hiding takes the theme out of the list and off its link, and nobody but its maker can download it any more. Its preview picture stays in the public `themes` bucket, and anyone who kept its web address can still open it. For something harmful or illegal, also delete the `file` (bucket `published`) and the `picture` (bucket `themes`) named in its row, under Storage, and the ones of the version before it: `select file, picture from theme_versions where theme = '…' and file is not null;`.
- Without the SQL editor (after `migrations/20261226000000_security_fixes.sql` and deploying `admin` again): an admin calls the `admin` function with `{ "takeDown": { "theme": "…", "why": "…" } }`, which hides it and deletes its preview pictures from the public bucket, this version's and the ones before. `{ "clearPicture": { "who": "<account id>", "part": "avatar" } }` (or `"cover"`) takes off a profile picture and deletes its file. The app has `adminTakeDown()` in `src/community.ts` for a button on the admin page. Deleted pictures don't come back: putting the theme back with `hidden = null` leaves it without a preview until its maker updates it.
- A maker can publish a hidden theme again as a new one. If someone keeps doing that, act on the account under Authentication, then Users.
- Reports go away with the theme, so copy what you need before deleting one.

## Admin page (accounts, Premium and social numbers)

Only an account with the admin role has this page in its sidebar. For everyone else `/app/#/admin` goes to the Dashboard, as any made-up address does. The page's code is public like the rest of the app, so the numbers are guarded on the server: the `admin` function asks Supabase for the role on every request, and answers everyone else as if it didn't exist.

1. In the SQL editor, run `migrations/20261216150000_admin.sql`. It makes a closed table for the counts and the function that reads them.
2. Deploy: `supabase functions deploy admin --no-verify-jwt`.
3. Make yourself an admin in the SQL editor, with the email address you sign in with. Then sign out of QloudUI and in again.

   ```sql
   update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = 'you@example.com' returning email, created_at;
   ```

   It has to show one row, with the day you made your own account. To take the role back:

   ```sql
   update auth.users set raw_app_meta_data = raw_app_meta_data - 'role' where email = 'you@example.com';
   ```

   The server stops answering that account at once.

Anyone who can open this Supabase project can make themselves an admin, so keep its member list short.

Discord and Bluesky are read by themselves, Discord with the bot token from above. Three keys let more accounts do the same. Add them under Edge Functions, then Secrets. Until a key is there, that account's numbers are typed on the page, as they are for Reddit, TikTok, Threads, LinkedIn and Pinterest.

| Secret | What it reads | What it costs |
|---|---|---|
| `YOUTUBE_API_KEY` | YouTube subscribers and videos | Free |
| `X_BEARER_TOKEN` | X followers and posts | Paid in advance: [$0.010 for each profile read](https://docs.x.com/x-api/getting-started/pricing), normally charged once a day however often the page opens (read on 16 December 2026) |
| `META_PAGE_TOKEN` | Facebook page followers and posts, and the Instagram account linked to that page | Free. Facebook has to be a Page, as a personal profile has no numbers to read, and Instagram a professional account linked to it |

None of the three has been tried with a real key yet. Make the YouTube key in the Google Cloud console and limit it to the YouTube Data API v3. Give the Meta token permission to read only, never to post.

The history of these counts starts the first time an admin opens the page, and grows on each day one does. New accounts are always complete, as they come from the sign-ups themselves.

### Website visitors

The page's Website section counts who opens qloudui.com each day, how many opened the app, how many made an account, and how many signed in to one they had. It also shows which channel sent them, their kind of device, their country and the hour they came. Run `migrations/20261216180000_visits.sql` in the SQL editor for it, then `migrations/20261216210000_visit_details.sql`. Run them before the new pages go out: a page that asks the counter for something it doesn't know yet isn't counted, and nothing says so. Counting starts on the first visit after that and can't look back. The file also turns on Supabase's `pg_cron`, which closes each day just after midnight in Italy. `select * from cron.job` should list `close-site-days`.

The landing page and the web app each call `count_visit()`, the app once more when someone signs in. Nothing is kept in the visitor's browser, cookies included. They send the page's name, the word in a link of our own (`?from=tiktok`) and the name of the website before ours, never its full address.

- **During the day** the database keeps one code per visitor, made from their internet address, their browser's name and a random value that changes daily. It also keeps a code of the address alone, so one connection can't add more than 200 visitors a day, and whether they opened the app, made an account or signed in. Next to the code sit the channel, the kind of device, the country (Cloudflare adds it to each call) and the hour. The address, the browser's name and the account aren't stored with it. Until the day closes, someone with full access to this database could still work out whose code it is, by trying every address or comparing with Supabase's list of sign-ins. So these codes are personal data for that one day.
- **Just after midnight** those codes and the random value are deleted. What stays is that day's four totals, and one total a month for each channel, device, country and hour. No total combines two of those, except that a channel's also says how many made an account. With very few visitors a total can still point at someone: if one person made an account in a month, the list of accounts and that total together say which channel they came from. That's why these are kept by month and not by day.
- **Outside the database**, Supabase logs the address and browser of every call for [1 day on the free plan and 7 on Pro](https://supabase.com/docs/guides/telemetry/logs). Netlify keeps its access logs [30 days, and up to 13 months in an archive](https://www.netlify.com/pdf/netlify-dpa.pdf) (both read on 16 December 2026). If that changes, so must the answer to "Where is my data?" on the landing page.

How to read the numbers:

- Someone who comes back on another day counts again, so a month is its days added up and not that many different people.
- People who share an address and have the same browser count as one. Someone on two devices counts as two.
- Robots that say so are left out, and so are calls from other websites. Anyone can call the counter, since the website itself has to, so a script with many addresses could still push a day's number up. It stops at nearly 200,000 a day.
- A channel comes from the word in the link, or else from the website before ours. Apps often hide that, so those visitors land under "Direct or unknown". The Admin page makes a link for each place to share. Someone who comes from TikTok and makes an account two days later by typing the address counts as direct, since nothing connects the two days.
- Most iPads say they are a Mac.
- The installed app, test copies of the site and copies on other addresses aren't counted.

To check it's closed: open `/app/#/admin` signed out, then with an account that isn't an admin. Both have to land on the Dashboard.

## Marketplace: details, updates, saves, installs and reviews

In the SQL editor, run `migrations/20261217000000_marketplace.sql` (after `20261216210000_visit_details.sql`), then deploy `export-data` again: it reads the new tables, so deploying it before the file breaks Download my data. Run the file before or after the website goes live; until then there are no filters, saves or reviews, and updating a theme says it isn't switched on yet. Themes published before that don't say what they change until their maker updates them.

- The number of installs counts accounts. Someone who installs while signed out isn't counted, and nothing about them is kept. One person with several accounts can still add one for each.
- An update keeps the theme's link, reviews and numbers. The version before it keeps its file, so a report about it can still be checked; older ones keep only their date, version and note. `reports.release` says which version a report was about.
- After an update, look at the theme itself again: a report is about the file of that moment.

Nobody gets a message when a review is reported. Look for them in the SQL editor:

```sql
select count(*) as reports, r.id, r.stars, r.words, t.name as theme, p.name as writer, r.hidden
from review_reports x join reviews r on r.id = x.review join themes t on t.id = r.theme left join profiles p on p.id = r.account
group by r.id, t.name, p.name order by reports desc;
```

To take a review off, write why. Its writer reads those words, can't delete it to write a fresh one, and it stops counting:

```sql
update reviews set hidden = 'It insults someone.' where id = '…';
```

## Submissions: the check before anything is published

Until this is set up, anyone signed in can put a file on the Marketplace, and nothing on the server looks at it. After it, the app hands a file in, the server checks it, and only the server publishes it. Do these in order:

1. In the SQL editor, run `migrations/20261217120000_submissions.sql` (after `20261217000000_marketplace.sql`). It makes the closed `submissions` bucket and table, and takes away every account's right to add or change a listing. From then on publishing stops for everyone until step 3 and an app that hands things in. Browsing, downloading, saving and reviewing go on as before.
2. Do step 1 of Published files below, then deploy `delete-account` and `export-data` again. They read and clear what's waiting for a check and what's published, so deploying them before both files ran breaks them.
3. Two hours after step 1, build the check and deploy it: `npm run checker`, then `supabase functions deploy check-submission --no-verify-jwt`. An upload link made before step 1 works that long, and could still put a picture where a checked one goes.
4. Release the app and the website. Copies from before this can't publish any more; they say it didn't work.

What happens to a file: it goes to the closed bucket, where only its sender can read it. `check-submission` opens it with the app's own reader, looks at every file inside, reads the words and writes the file again from what it checked. That new file is the one that's published, in the closed `published` bucket. The picture on its card gets a name ending in `.cover.jpg`, which no account may upload, so it can't be swapped later. What's refused is deleted, and its maker reads why on the Publish page. One check at a time runs on a submission, and after three that didn't finish it's refused. The rules are in `src/submission-check.ts`; after changing them, do step 3 again, or the server keeps checking by the old ones.

A wallpaper's two previews, the marked one anyone can open and the clean one for accounts, are drawn by `check-submission` itself from the checked original (`check-submission/draw.ts`, ImageMagick in WebAssembly), never taken from the poster's browser, so the public one is always the same picture with QloudUI's name on it. When a picture is too large for the function's memory or time, it is refused with a note that a smaller picture may help. Try one real 4K wallpaper with `supabase functions serve` before deploying it.

The check is not an antivirus and can't judge what a picture shows. Its word rules catch the common ways to advertise, not every one: a phone number without its country code gets through, for example. Keep an eye on how full Storage is: upload links made in advance get past the limits on how many files an account may have waiting. Themes and plugins hold only settings, never code, and reports cover the rest. To see what was refused lately:

```sql
select s.created_at, p.username, s.kind, s.name, s.state, s.problems from submissions s left join profiles p on p.id = s.owner order by s.created_at desc limit 50;
```

## Published files: downloading takes an account

The files of what people publish sit in the closed `published` bucket. Their preview pictures, with QloudUI's name on them, stay in the public `themes` bucket, which takes nothing but pictures from then on. Do this after step 1 of Submissions and before the three functions below are deployed:

1. In the SQL editor, run `migrations/20261221000000_published_files.sql`. It stops without changing anything when something is published already, because that file would stay behind in the public bucket: take it down, run this, then publish it again.
2. Deploy `delete-account` and `export-data`, and only then `check-submission`. All three use the new bucket, so deploying them before step 1 breaks them. With `check-submission` first, someone who publishes and then deletes their account would leave files behind. `export-data` also reads the Library's table, so run that section's file first. An older `check-submission` can't publish after step 1: the public bucket refuses its files.
3. Release the app and the website. Copies from before this can't download what people publish; they say it didn't work.

The bucket gives a file only to someone signed in, only as a real download, and only while they can see the thing on the Marketplace. Nobody can list the files or make a link to one that works without an account, not even its maker. A file left behind when a check or a take down stops halfway opens for nobody, and goes the next time its maker publishes something. Who downloaded something can still pass the file on.

## Library: what people saved and own

Anyone can look at the Marketplace. Downloading takes a free account, and what someone downloads is theirs for good. Do these in order, after Submissions:

1. In the SQL editor, run `migrations/20261220000000_library.sql`. It makes the tables `paid_items` (prices) and `library` (who saved and owns what), the functions the app calls, and the closed `walls` bucket. Nothing costs money until you add a price.
2. Upload the 4K files: in the dashboard, Storage, `walls`, drop in the `free` and `mid` folders from `library-full`. The names have to come out as `free/<id>.webp` (4K) and `mid/<id>.webp` (1280 px, what opens when you press a picture).
3. Deploy `export-data` again. It reads `library`, so deploying it before step 1 breaks it.
4. Release the app and the website together. The website then has only the list and the small pictures (640 px), which is all a visitor sees. Releasing before step 2 means nobody can download a wallpaper or see one large.

`library-full` holds the 4K files and the large previews on the computer that painted them. Git ignores it, because the repo is public. The first 85 are also in the repo's older commits, so someone who digs can still find those.

**Adding wallpapers.** Run `scripts/paint-library.mjs` as it says at the top. Upload the new files from `library-full/free` and `library-full/mid` to the bucket before the website with the new list goes out.

**Adding a paid one.** Its prompt may not go in the repo either: keep its idea in `library-full/ideas.json`, and run the script with `PAID=1` both times. Then, in this order, set the price in cents, upload `library-full/paid/<id>.webp` to the bucket's `paid` folder and its `mid` picture to `mid`, and put the new list on the website:

```sql
insert into paid_items (item, cents) values ('wall:<id>', 199);
```

A file in `paid` opens only for who took it with Premium or bought it, also when its price is missing. Premium members get paid ones free, up to 30 in 30 days, and keep what they took when Premium ends. One bought on its own is `got = 'bought'` (Payments, above).

Nothing can stop a screenshot. So a visitor only gets small pictures, someone signed in gets a 1280 px one, and the 4K file comes with the download. The pictures makers put on what they publish are in the public `themes` bucket, 640 px wide at most and with QloudUI's name on them. There are no paid themes yet: any account can download a published file.

### Pre-registering and the Early bird badge

- [20270102000000_early_birds.sql](migrations/20270102000000_early_birds.sql), after the opening and the subscriptions SQL. Someone who signs in on the countdown page (`opening/early.js`, `src/verse/early.ts`) gets a number and picks one Premium theme and one Premium cursor (`join_early`). They can change both until their midnight.
- At midnight where they are, `give_early_birds` puts both in their library as `got = 'gift'`, so they stay theirs without Premium. It runs every five minutes, and at once when they open their profile (`my_early_bird`). The first 1,000 numbers also get the reward "Early bird".
- `opens` comes from the visitor's page, so the server keeps it between 31 December 2026, 10:00 and 1 January 2027, 12:00 UTC. Choosing an earlier zone is the same trick as the VPN, and allowed. After 1 January, 12:00 UTC nobody can join.
- The same file makes 20 cursor packs Premium (`premium_cursor`, the same list as `PREMIUM_CURSORS` in `src/schema/catalogue.ts`). Whoever took one for free before keeps it. This is a courtesy lock: the packs are drawn by code that is public, so it keeps honest people honest and nothing more.

### Likes on Qloudy Verse

One like per account and picture, counted for the week and the month. Nobody sees who liked what. Until this is done, liking says it didn't work and the ranking says it isn't switched on. Do these in order, after Library:

1. In the SQL editor, run `migrations/20261222000000_likes.sql`.
2. Deploy `export-data` again. It reads `likes`, so deploying it before step 1 breaks Download my data.
3. In Authentication, URL configuration, add `https://qloudui.com/verse/**` as an address to come back to. Without it Google and Discord end up in the app and not on the picture. The email code works either way.

### Share links

`https://qloudui.com/t/<theme id>` is answered by `netlify/functions/theme.mts`, so a chat or a post shows the theme's name and picture. It asks this server as a signed-out visitor: a private or hidden theme gives nothing away. It needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Netlify's environment variables to be open to functions as well as builds. Without them the links still open the theme, only without its name and picture.

## Where the sign-in is kept

In the app, the Windows keychain (Credential Manager), under `CrackedUI/…`. On the website, the tab's sessionStorage, which empties when the tab closes. Never localStorage.

## What the rules allow

`community.test.ts` and `marketplace.test.ts` run every rule below in a real Postgres (PGlite) with each `npm test`.

- Anyone, signed in or not, can read public profiles, and their themes unless the owner switched those off. Switched off, they leave the Marketplace too.
- Of a private or hidden profile, others get the photo, name, username, bio and join date, through `profile_of()` and nothing else. Its themes are listed for no one but their owner. Nobody else can download them either. The pictures sit in a public bucket under random names: someone who saw a preview, photo or cover while the profile was public, and kept its web address, can still open that picture.
- Badges reach others only when their owner shows them. That includes that Discord is linked or Premium is on, never which Discord account, and the days of the first and fifth theme unless the themes are switched off.
- Which Discord account is linked reaches others only when its owner shows the name, on a public profile. The Discord ID and email never do.
- Others see a follow only when both people show it: someone who doesn't show who they follow isn't in anyone's followers either. A hidden person is named only to the people they follow and to those who follow them. A closed profile's own followers and following are for its owner only.
- An account can follow only as itself, and never itself. Either side can end a follow.
- A username has one owner, and only signed-in people can ask whether one is free.
- An account can make and rename only its own profile, and can take down only its own themes. It can't add or change a listing: only `check-submission`, with the secret key, can, after the check.
- An account can't give its profile a name that passes for QloudUI's. Only its owner can change a profile's name, username, bio, photo, cover, links and who can see it. Links are names on ten known sites, plus one https website.
- In the public bucket an account can add only `.jpg` pictures, in its own folder, ten besides the ones its listings use, and never in the place of one that's published. Only the owner can remove files there. Taking a theme down removes its files before its listing.
- What's published can be downloaded by anyone signed in who can see it, never without an account. Only `check-submission` writes those files, and only their maker can remove them. `published.test.ts` checks this.
- Each account can hand in 10 things an hour, refused ones included, and have 20 on the Marketplace. Waiting files sit in a closed bucket: four at a time, 20 MB each, readable by their sender alone.
- An account reads only its own submissions and can't write them, so nobody can say their own passed.
- A signed-in account with a profile can report someone else's theme once, 20 a day at most, and can read only its own reports. The maker can't see them. Only the SQL editor and the secret key read them all.
- An update goes through the same check, only for its maker, 10 times an hour at most. The numbers on it (installs, saves, reviews, stars, version count) are written by the server alone.
- An account reads only its own saves and installs, not even the maker sees whose they are. Each counts once, never on your own theme.
- A review needs an install counted for the same account. There's one for each person and theme, 20 a day at most, and only its writer can change or remove it. Others read reviews through `reviews_of()`, which names the writer only when their profile is public or private, never when it's hidden.
- A review can be reported by any other account, once. No account can read who reported what.
- No account can hide a theme or put a hidden one back. A hidden theme is listed for no one but its maker, with the reason.
- Rewards from the Discord are readable only by their own account, and only the secret key can give one (`give_reward`).
- Premium is readable only by its own account and, with the username, by admins on the admin page. No account can write it. Grant it from the dashboard or with the secret key on a server.
- Premium messages are counted by account and time, never what they said. Only the secret key can add to that count, and an account can read only how many it sent itself (`premium_used()`).
- Admins see numbers, usernames with Premium and its end date. Never an email address. No account can reach the counts or `admin_numbers()` directly, admin or not. `admin.test.ts` checks this.
- Delete my account takes down the account's themes, then removes its files, then the account. Everything tied to the account goes with it. `account.test.ts` checks both functions.

## Not built yet

- Telling people who installed a theme that it has an update.
- People without an account write to the address in the terms (`legal/terms.html`).
- A button for hiding a review on the admin page.

- Handing in a wallpaper pack. Themes, docks, taskbars, widgets, islands, Start panels, launchers and plugins can be.
- Looking for a message from Stripe that never came. Stripe sends each one again for three days; after that, open the event in its dashboard and press Resend.
- Blocking someone. You can take a follower off, and they can follow you again, whoever can see you. One account can follow 200 profiles a day (`20261226000000_security_fixes.sql`).
- Someone with many accounts could still fill the free plan's 1 GB of storage. Supabase limits how many sign-in emails go out, but watch storage use on the dashboard.
