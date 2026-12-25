> **Replaced on 24 Dec 2026 by `legal/privacy.html`**, which the website build publishes once the owners' details are set (`scripts/legal.mjs`).
>
> **Draft, needs legal review, not published.** Written on 18 Dec 2026 from what the code does (audit B-02). It makes no claim
> about which laws apply or whether QloudUI complies with them. Every [TO DECIDE] needs an answer from the owners and a lawyer before
> this goes on any page. Check each fact again against the code on the day it is published: the code changes.

# QloudUI privacy policy (draft)

## Who is responsible

- Controller: [TO DECIDE: legal name of the person or company]
- Address: [TO DECIDE]
- Contact for privacy questions: [TO DECIDE: an email address]
- Data protection officer, if one is required: [TO DECIDE]

## What QloudUI is

QloudUI is a desktop app for Windows and macOS that changes how the desktop looks, the website qloudui.com (with the web version of
the app at /app/ and the picture site Qloudy Verse at /verse/), and a server that holds accounts and the Marketplace.

## What stays on your computer

Themes you make, your settings, your Qloudy Premium chats and what they built stay on your computer. Nothing of that is sent until you
publish something, export a file, or use one of the features listed below.

## What we hold when you use each part

### Visiting the website
- We count visits without cookies (`count_visit`, migrations 20261216180000 and 20261216210000). Your IP address and browser are turned
  into codes with a random value that changes every day. Stored with them: your country, the kind of device, the hour, the site that
  sent you, and whether you opened the app, signed in or made an account.
- Each day is closed shortly after midnight, Italian time: the codes are deleted and only totals stay. If the scheduled job is not
  running, a day is closed at the first visit of the next day. [TO CHECK: the job `close-site-days` runs on the live project.]
- One address counts at most 200 browsers a day.

### Making an account and signing in
- Sign-in by an emailed code, by Google or by Discord. We hold your email address, when the account was made and last signed in, and
  which sign-in methods are linked.
- With Google: the name and picture address Google sends. Qloudy Verse may copy your Google picture as your profile photo.
- With Discord: your Discord ID and name, which are shown on your profile only if you switch that on.

### Your profile
- Name, username, bio, links (a website on https and usernames on listed sites), profile photo, cover picture, the colour of your
  profile's sky, and your privacy choices. New profiles start hidden.
- Who you follow and who follows you; whether you are in the QloudUI Discord server, and since when (asked of Discord by our bot).
- Rewards given to you, and whether you have Premium.

### The Marketplace and Qloudy Verse
- What you publish: the file and its preview pictures, the words you wrote about it, and its earlier versions with their dates. A wallpaper's original goes to a
  closed store that needs an account; its marked preview can be opened by anyone.
- What you hand in waits in a closed store until our server checks it. A refused file is deleted right away.
- Which themes you save, install, review, like and report. Reporters are never shown to the person reported.
- Your library: pictures you saved or own.

### Qloudy Premium (the AI assistant)
- What you write, your last few messages, any picture you add and its file name, and your theme's template, accent, dock and clock go
  through our server to Claude, made by Anthropic. Our server does not log the messages.
- For a new theme or picture, Claude also searches the web for what you asked for. Who asked is not sent.
- While you use a wallpaper Qloudy painted, its description and a small copy of it go along with your message.
- A link in your message may be opened by our server to show Claude a picture from it.
- Our server keeps when you asked and whether a picture was painted, never what. These rows are deleted after 31 days.
- If you use your own Claude key instead, it stays in the app's memory and goes only to Anthropic.
- Paying happens on Stripe's page, which takes your email, card and country. We send Stripe your account's id and nothing else about you.
  Our server keeps Stripe's numbers for you and your subscription, its state, and the dates it runs to.

### Features that contact other services from your device
- Weather widget: the city you type goes to Open-Meteo.
- Adding a widget from a link downloads that address.
- Updates: the desktop app downloads its updates from GitHub.
- The wallpaper library loads its pictures from qloudui.com.

## Who processes data for us

| Service | What for | [TO DECIDE] |
|---|---|---|
| Supabase | database, sign-in, file storage, server functions | region, data processing agreement |
| Netlify | hosts qloudui.com; keeps its own technical logs with IP addresses | data processing agreement, log retention |
| Anthropic | Claude, for Qloudy Premium | data processing agreement, whether inputs may be used for training |
| Stripe | payment for Qloudy Premium; with Managed Payments it is the seller and handles VAT, receipts and disputes | [TO DECIDE: Stripe's role, data processing agreement] |
| Google | sign-in with Google | |
| Discord | sign-in with Discord; checking membership of the QloudUI server | |
| GitHub | downloads of the desktop app and its updates | |
| Open-Meteo | weather, only when you use the weather widget | |

Transfers outside the EU: [TO DECIDE, per service].

## Why we may use the data

Legal basis for each purpose: [TO DECIDE with a lawyer: account and Marketplace, visit counting, Premium, safety checks and reports].

## How long we keep it

- Visit codes: until the day closes; totals after that.
- Premium usage rows: 31 days.
- A refused submission's files: deleted when it is refused.
- Everything tied to your account: until you delete the account.
- Hosting logs: [TO DECIDE: Netlify's and Supabase's own retention].
- Backups: [TO DECIDE: none are configured in the repository].

## Your choices and rights

- Download my data (Profile page): a file with everything our server holds about your account, including the list of your files.
- Delete my account (Profile page, after typing your email): removes your listings, every file of yours in all three stores, then the
  account, with your profile, follows, reviews, likes and library.
- Your rights under the law that applies, and how to complain to a supervisory authority: [TO DECIDE].

## Children

Minimum age: [TO DECIDE].

## Changes to this policy

[TO DECIDE: how users are told.] Last updated: [TO DECIDE].
