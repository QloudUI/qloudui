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

**Giving a reward from Discord:** a bot holding the secret key calls `give_reward(discord_id, title, about)`. It finds whoever linked that Discord account and returns the reward's id, or null when nobody has. Accounts can only read their own rewards; nobody can write them but the secret key.

## Photo, cover, bio and links (Profile page)

In the SQL editor, run `migrations/20261213120000_profile_details.sql`, then deploy `export-data` again. Until then profiles work as before, and saving a bio, a link or a picture says it isn't switched on yet.

Photos and covers are drawn again in the app before they upload, which drops hidden details such as where a photo was taken. They go into the account's own folder in the `themes` bucket.

## Where the sign-in is kept

In the app, the Windows keychain (Credential Manager), under `CrackedUI/…`. On the website, the tab's sessionStorage, which empties when the tab closes. Never localStorage.

## What the rules allow

`community.test.ts` runs every rule below in a real Postgres (PGlite) with each `npm test`.

- Anyone, signed in or not, can read profiles and published themes.
- An account can make and rename only its own profile, and can publish or take down only its own themes.
- A profile's bio, photo, cover and links are public, and only its owner can change them. Links are names on ten known sites, plus one https website.
- Files upload only into the account's own folder, with no folders inside it and 40 files at most, and only the owner can remove them. Taking a theme down removes its files before its listing.
- Each account can publish 10 themes an hour at most.
- Rewards from the Discord are readable only by their own account, and only the secret key can give one (`give_reward`).
- Premium is readable only by its own account, and no account can write it. Grant it from the dashboard or with the secret key on a server.
- Delete my account takes down the account's themes, then removes its files, then the account. Everything tied to the account goes with it. `account.test.ts` checks both functions.

## Not built yet

- The Discord bot that calls `give_reward()`, and the QloudUI Discord server itself.

- The server doesn't check theme files yet. Installs still go through every check in the app, as with any file someone sends you.
- Paying for premium.
- Someone with many accounts could still fill the free plan's 1 GB of storage. Supabase limits how many sign-in emails go out, but watch storage use on the dashboard.
