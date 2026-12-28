# Launch checklist

What is left before QloudUI can be in the Microsoft Store and safely sell Premium. Written on 24 December 2026. The code is ready except where a line says otherwise. What remains needs a person: accounts, names, money, and a yes for each change to the live server.

## Next, for Manuel (and his Claude), 28 December 2026

Everything the other steps built is on main and live, except these. Each says where the details are.

- [ ] **A monthly limit on the Claude account with the Premium key.** Part 2 below; the admin page has the link too, under "Premium chat cost". Only the owner of that account can do it.
- [ ] **Better pictures from Qloudy Premium.** The app's part is on main. Its server part waits, in this order: run `20270106000000_free_looks.sql` in the SQL editor, then deploy `qloudy` with "Verify JWT" off. Until then a new theme uses more than one message, because Qloudy's look at its own drawing is counted.
- [ ] **Emails to us** (a report arrived, half of the day's money is gone). The function, its table and its timer are live and wait for two secrets, `ALERT_MAIL` and `ALERT_MAIL_PASSWORD`: `desktop/supabase/README.md`, "Emails to us".
- [ ] **The check for robots at the sign-in.** The page is live and off. It needs a Cloudflare account of QloudUI's own, its public key in `netlify.toml` and its secret in Supabase: `desktop/supabase/README.md`, "Robots". Switch it on in Supabase only after a desktop version newer than 0.1.4 is out: older ones can't send sign-in codes then.
- [ ] **A new desktop version**, after 0.1.4. The app work since then is on main and nobody with the installed app has it yet. It also carries the check for robots.
- [ ] **On 1 January, when the site is open:** run `node scripts/indexnow.mjs` once, and add `sitemap.xml` in Google Search Console. The new search pages are published, but behind the countdown until then.
- [ ] **Not on main, on purpose:** Multi-Monitor Studio (branch `claude/multi-monitor`, not pushed) and the safer undo (`claude/safe-undo`, not pushed). Both change Windows itself, clash with the newer app and have to be tried on a real PC first. Shimul has them.

## The choice of stores

- **Windows: Microsoft Store.** The account is free and Microsoft signs the app, so the Smart App Control and SmartScreen warnings go away. One risk: Microsoft has to accept that the app changes Windows' own look settings ([why, and what we ask for](store/microsoft-store.md)). It refused another app that asked for more than we do. If it refuses ours, the way round is a certificate of our own and a normal installer in the Store.
- **Mac: a signed download from qloudui.com.** The Mac App Store is not worth trying now. Its apps must run in a sandbox, which blocks hiding the Dock and setting the wallpaper the way we do, and it has rules against apps that replace the desktop ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), 2.4.5 and 2.5). Apple also signs apps outside its store ([Developer ID](https://developer.apple.com/developer-id/)), and then a Mac opens them without a warning.
- **When both are signed:** remove the warnings from the download steps (`desktop/src/first-open.tsx`, its two uses, and the link under the download buttons in `landing.html`).

## Upload to main: the order

The website goes last. The database and the functions come first, or the new pages ask for things the server doesn't have. "Upload to main" is the yes for step 7 only; steps 4 to 6 change the live server and each needs its own yes.

**Before, only you can do these**
1. Netlify, Environment variables: `OPENING_KEY`. The legal pages name just QloudUI and an email for now (`netlify.toml`, Shimul, 27 December 2026), so the presents show.
2. Done, seen 27 December 2026. Supabase, Authentication: your own SMTP sender, and `https://qloudui.com/**` in the redirect URLs. It sends at most 30 sign-in emails an hour (Rate Limits); Google and Discord have no such limit.
3. Netlify, Usage and billing: which plan it is, and how many credits are left.

**The live server**
4. Done 27 December 2026. SQL editor, one at a time, in this order: `20270101000000_opening.sql`, `20270102000000_early_birds.sql`, `20270103000000_take_back.sql`.
5. Done 27 December 2026. Deploy `pay`, `export-data` and `delete-account`. Check "Verify JWT" is off after each. 28 December 2026: `qloudy`, `admin` and the new `alerts` too, with the limits in `_shared/price.ts`, and the SQL files `20270104000000_first_days.sql` and `20270105000000_alerts.sql`.
6. Supabase secrets: `QLOUDY_MEMBER_USD` and `QLOUDY_MEMBER_DAY` to the defaults in `_shared/price.ts`, or remove them. Stripe, Webhooks: add `refund.failed`, `charge.dispute.funds_withdrawn`, `charge.dispute.funds_reinstated`, `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Stripe, the restricted key: also write for PaymentIntents. Stripe, Managed Payments settings: switch off refunds that are approved without asking us. Then try the refund rules and one single sale with play money (`desktop/supabase/README.md`, Payments, step 7).

**The website**
7. Bring in the newest main, run all tests, look for secrets in the changes, commit, push. Netlify publishes it by itself.
8. Look at qloudui.com on a phone and a laptop: the countdown, pre-registering, the sign-in code, the three answers, and the way in with the key.

**The day Premium sells, after Stripe's live account is approved**
9. First the seller's real name and address on the legal pages (part 3): whoever takes money has to say who they are. Take `LEGAL_NAME` out of `netlify.toml`, it wins over Netlify's own settings. Then put the live key, price and webhook secret in the Supabase secrets. Take the "on sale yet" sentences out of `landing.html` and its 8 translations, and publish.
10. Pay once with a real card, see Premium come on, take one theme, withdraw, and see the rest of the money come back and the theme lock. Buy one cursor pack on its own.
11. Only then the New Year code, on 1 January itself, and `NEW_YEAR_CODE` to `yes` in Netlify, then publish again.

If something goes wrong after step 7, publish the previous deploy again in Netlify (Deploys, the one before, Publish deploy). The old website keeps working with the new database, with one difference: from step 4 on, the 20 Premium cursors need Premium there and in the installed app too. Whoever had one already keeps it.

## 1. Decide together

- [ ] Who runs QloudUI on paper: one of you, both, or a company. Ask an accountant whether a monthly subscription needs a VAT number (partita IVA). It decides the Store account type, the seller name, the Stripe account and the tax.
- [ ] A contact email and a postal address that may be public. A P.O. box or a business address is better than a home.
- [ ] Read `legal/privacy.html` and `legal/terms.html`. They promise these things in your name:
  - 16 or older for an account, 18 for Premium (or a parent does it)
  - in the EU, Iceland, Liechtenstein, Norway and the UK, money back within 14 days: all of it when nothing was used, else less the days and the Premium things they choose to pay for and keep. Nobody else, and nothing after 14 days
  - what someone took with Premium stays theirs when it ends
  - an email 30 days before a higher price, and 15 days before new terms
  - an answer to every report sent by email, and six months to object to a decision
- [ ] Have a lawyer read both. Ask whether the closed line "Terms for the EU, EEA and UK" above the Subscribe button is clear enough for the right to withdraw, and about the EU withdrawal button (it's built: "Withdraw from contract here" on the pass, then "Confirm withdrawal", then a confirmation with date and time to save. Is that file enough, or does it have to come by email too?), the two boxes people tick before they pay and whether Stripe's receipt is enough proof of them, charging for the days and offering to pay for a Premium thing instead of giving it back, refusing a new subscription for 90 days after a withdrawal, and asking outside Europe for no refunds, whether the visit counter needs consent, the mark on AI pictures, and a short agreement between the two of you about personal data.
- [ ] The price of Premium and of single things, and the most one member may cost (the live server still has the old limit until its secrets are set, see the order above). Also the limit for everyone together: when it's reached, Premium pauses for all paying members until the next day.

## 2. Accounts (only you can make these)

- [ ] **Microsoft Partner Center**, free, at [storedeveloper.microsoft.com](https://storedeveloper.microsoft.com). A personal account can't be turned into a company one later, and Microsoft wants a company account from anyone who sells as a business. Then reserve the name QloudUI.
- [ ] **Apple Developer Program**, 99 US dollars a year, for the Mac download. Can wait until after Windows.
- [ ] **Manuel: the Claude account with the Premium key.** Open [Spend limits](https://platform.claude.com/spending/spend-limits) in the account that owns `qloudui-premium-chat`, then Monthly spend limit, Set limit. $50 is a good start, and it can go up when Premium sells. It holds for the whole account, and Premium stops until the next month when it's reached. If the key isn't in your account, tell Shimul. Tick this when it's done.
- [ ] **Stripe**, for Premium. The steps are in `desktop/supabase/README.md`, Payments.
- [ ] **Open-Meteo**: its free weather service is for apps that aren't commercial ([terms](https://open-meteo.com/en/terms)). Take the paid plan before Premium sells, or drop the weather.
- [ ] **Supabase**: the live database has no backups. Get a plan with backups before money is involved. If that changes how long logs are kept, correct the privacy policy.
- [ ] Sign or accept the data processing agreements of Supabase, Netlify, Anthropic and Stripe.

## 3. Put the legal pages online

- [ ] In Netlify, Site configuration, Environment variables, set `LEGAL_NAME`, `LEGAL_ADDRESS`, `LEGAL_EMAIL`, `VITE_LEGAL_DATE` (the day, like 2027-01-15) and, if you have one, `LEGAL_VAT`. They stay out of the public code.
- [ ] In GitHub, Settings, Secrets and variables, Actions, Variables, set the same `VITE_LEGAL_DATE`.
- [ ] Publish the website again. `/privacy/` and `/terms/` appear, with links on every page and in the app.

## 4. The live server (each line needs a yes first)

- [ ] Run what "Upload to main: the order" says, in that order. `20261229000000_subscriptions.sql`, `20261230000000_flags.sql` and `20261231000000_pass.sql` are live already (27 December 2026).
- [ ] Deploy `pay`, `delete-account`, `export-data` and `admin`. Check "Verify JWT" is off after each.
- [ ] Add the Stripe secrets, in test mode first. Buy, cancel, keep and withdraw once with Stripe's test card, in the app.
- [ ] The day real payments open: take "You can't buy that yet" out of `landing.html` and its 8 translations in `landing-lang/`.
- [ ] Check that Download my data works and that a test report shows on the admin page.

## 5. Build and try the Store copy

- [ ] Push to main. `desktop-native.yml` builds the package on a clean Windows, installs it, checks it and runs Microsoft's own test. This part has never run yet, so expect a round of fixes.
- [ ] Set `STORE_NAME`, `STORE_PUBLISHER` and `STORE_PUBLISHER_NAME` as GitHub variables, from Partner Center, Product identity.
- [ ] Release a new version. The Store package is on the workflow run as `store-package`.
- [ ] Try it on a real Windows 11 PC: apply a theme, put the old look back, switch on Start with Windows and restart, uninstall.

## The New Year opening (only if you want it live)

Until 1 January 2027, 00:00 where the visitor is, qloudui.com shows the countdown and every other page sends people to it. The countdown is live since 27 December 2026; what isn't ticked is still open.

- [x] First put the legal pages online (part 3). Pre-registering makes an account, so the presents part of the countdown stays hidden until the privacy policy and the terms exist.
- [x] Run [20270101000000_opening.sql](../desktop/supabase/migrations/20270101000000_opening.sql) in Supabase, so the three answers are kept. Without it the page still works and says the answers could not be sent.
- [x] Then run [20270102000000_early_birds.sql](../desktop/supabase/migrations/20270102000000_early_birds.sql): pre-registering, the two presents, the Early bird badge and the 20 Premium cursors. It needs [20261229000000_subscriptions.sql](../desktop/supabase/migrations/20261229000000_subscriptions.sql) first. Run it before the new app and website go out: it keeps the 20 cursors for everyone who already took one for free.
- [x] Deploy `export-data` and `delete-account` again after that SQL, with "Verify JWT" off, so Download my data includes the number and the presents.
- [x] In Supabase, Authentication, URL Configuration, check that `https://qloudui.com/verse/**` is in the list of redirect URLs. Google and Discord send people back to the countdown there.
- [x] In Supabase, Authentication, Emails, set up your own SMTP sender (Resend and Brevo have free plans). The built-in one only writes to the project's own team, two emails an hour, so without it the 6-digit code reaches nobody else. Google and Discord work without it.
- [ ] In Netlify, add an environment variable `OPENING_KEY` with 16 or more letters and digits of your own. Open `https://qloudui.com/?key=` followed by it once in each browser that should get in early. Keep it out of chats.
- [x] Push to main, then look at the countdown on a phone and a laptop.
- [ ] While it is closed, nobody can sign in outside the pre-register button, buy Premium or come back from a payment on the website, and the pages behind it answer "closed for now" to Google. Four days of that is fine. The installed apps keep working, signing in included; only the download button in the Mac app opens the website and meets the countdown.
- [ ] The New Year code (half price for three months, 99 uses, 1 January only; its name stays out of this public repository) needs Premium to be on sale: Stripe's live account and the legal pages. The steps are in `desktop/supabase/README.md`, Payments, "A code with a discount". Make the live code on 1 January, just before you post it, and post it only on the social pages.
- [ ] When Premium goes on sale, three sentences on the home page that say it isn't on sale yet have to go (`landing.html`, with their translations). Search for "on sale yet".
- [ ] Before you share the link widely, look at Netlify, Usage and billing. On the free plan every site stops until the next month when the month's 300 credits are used up. One visitor who looks at the whole home page uses about 0.08 credits and each publish 15, so the free plan is enough for roughly 3,500 such visitors. The Personal plan ($9 a month, 1,000 credits) can buy more by itself when they run out (Auto recharge, $5 for 500). Prices seen on 27 December 2026.
- [ ] On 2 January, run the clean-up command at the top of that SQL file. Read the answers before 31 March 2027: after that night they delete themselves, as the privacy page promises. (The sender codes go every night by themselves.)

## 6. Send it to Microsoft

- [ ] Make the testers' account and give it Premium.
- [ ] Fill in Partner Center from [store/microsoft-store.md](store/microsoft-store.md).
- [ ] Optional, and wise: ask Partner Center support first whether our `unvirtualizedResources` list is acceptable.
- [ ] Submit. Testing can take three working days.

## 7. After launch

- [ ] One of you looks at the admin page for reports every day, and reads the contact mailbox.
- [ ] Answer refund requests within 48 hours, or Stripe may decide for you.
- [ ] Type `metadata:refund=by_hand` in Stripe's search box every few days: that money has to go back by hand within 14 days, for a withdrawal exactly the amount in its `sum` note. Change the mark to `done` afterwards.
- [ ] Link the Store page from qloudui.com, next to the download for Windows 10.

## Left out on purpose

- Blocking a member and signing in with Apple. Only the Mac App Store would ask for them.
- A button to hide a review. One line of SQL does it for now.
