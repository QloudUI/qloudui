# Launch checklist

What is left before QloudUI can be in the Microsoft Store and safely sell Premium. Written on 24 December 2026. The code is ready except where a line says otherwise. What remains needs a person: accounts, names, money, and a yes for each change to the live server.

## The choice of stores

- **Windows: Microsoft Store.** The account is free and Microsoft signs the app, so the Smart App Control and SmartScreen warnings go away. One risk: Microsoft has to accept that the app changes Windows' own look settings ([why, and what we ask for](store/microsoft-store.md)). It refused another app that asked for more than we do. If it refuses ours, the way round is a certificate of our own and a normal installer in the Store.
- **Mac: a signed download from qloudui.com.** The Mac App Store is not worth trying now. Its apps must run in a sandbox, which blocks hiding the Dock and setting the wallpaper the way we do, and it has rules against apps that replace the desktop ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), 2.4.5 and 2.5). Apple also signs apps outside its store ([Developer ID](https://developer.apple.com/developer-id/)), and then a Mac opens them without a warning.

## 1. Decide together

- [ ] Who runs QloudUI on paper: one of you, both, or a company. Ask an accountant whether a monthly subscription needs a VAT number (partita IVA). It decides the Store account type, the seller name, the Stripe account and the tax.
- [ ] A contact email and a postal address that may be public. A P.O. box or a business address is better than a home.
- [ ] Read `legal/privacy.html` and `legal/terms.html`. They promise these things in your name:
  - 16 or older for an account, 18 for Premium (or a parent does it)
  - all the money back within 14 days
  - an email 30 days before a higher price, and 15 days before new terms
  - an answer to every report sent by email, and six months to object to a decision
- [ ] Have a lawyer read both. Ask about the EU withdrawal button, whether the visit counter needs consent, the mark on AI pictures, and a short agreement between the two of you about personal data.
- [ ] The price, and the most one member may cost. At $6.99 about $5.50 to $6.10 is left, and today's limit lets one member cost up to $15 in a month. Also the limit for everyone together: at $10 a day Premium pauses for all paying members.

## 2. Accounts (only you can make these)

- [ ] **Microsoft Partner Center**, free, at [storedeveloper.microsoft.com](https://storedeveloper.microsoft.com). A personal account can't be turned into a company one later, and Microsoft wants a company account from anyone who sells as a business. Then reserve the name QloudUI.
- [ ] **Apple Developer Program**, 99 US dollars a year, for the Mac download. Can wait until after Windows.
- [ ] **Stripe**, for Premium. The steps are in `desktop/supabase/README.md`, Payments.
- [ ] **Open-Meteo**: its free weather service is for apps that aren't commercial ([terms](https://open-meteo.com/en/terms)). Take the paid plan before Premium sells, or drop the weather.
- [ ] **Supabase**: the live database has no backups. Get a plan with backups before money is involved. If that changes how long logs are kept, correct the privacy policy.
- [ ] Sign or accept the data processing agreements of Supabase, Netlify, Anthropic and Stripe.

## 3. Put the legal pages online

- [ ] In Netlify, Site configuration, Environment variables, set `LEGAL_NAME`, `LEGAL_ADDRESS`, `LEGAL_EMAIL`, `VITE_LEGAL_DATE` (the day, like 2027-01-15) and, if you have one, `LEGAL_VAT`. They stay out of the public code.
- [ ] In GitHub, Settings, Secrets and variables, Actions, Variables, set the same `VITE_LEGAL_DATE`.
- [ ] Publish the website again. `/privacy/` and `/terms/` appear, with links on every page and in the app.

## 4. The live server (each line needs a yes first)

- [ ] Run `20261229000000_subscriptions.sql`, then `20261230000000_flags.sql`, once each in the SQL editor.
- [ ] Deploy `pay`, `delete-account`, `export-data` and `admin`. Check "Verify JWT" is off after each.
- [ ] Add the Stripe secrets, in test mode first. Buy, cancel and refund once with Stripe's test card.
- [ ] Check that Download my data works and that a test report shows on the admin page.

## 5. Build and try the Store copy

- [ ] Push to main. `desktop-native.yml` builds the package on a clean Windows, installs it, checks it and runs Microsoft's own test. This part has never run yet, so expect a round of fixes.
- [ ] Set `STORE_NAME`, `STORE_PUBLISHER` and `STORE_PUBLISHER_NAME` as GitHub variables, from Partner Center, Product identity.
- [ ] Release a new version. The Store package is on the workflow run as `store-package`.
- [ ] Try it on a real Windows 11 PC: apply a theme, put the old look back, switch on Start with Windows and restart, uninstall.

## 6. Send it to Microsoft

- [ ] Make the testers' account and give it Premium.
- [ ] Fill in Partner Center from [store/microsoft-store.md](store/microsoft-store.md).
- [ ] Optional, and wise: ask Partner Center support first whether our `unvirtualizedResources` list is acceptable.
- [ ] Submit. Testing can take three working days.

## 7. After launch

- [ ] One of you looks at the admin page for reports every day, and reads the contact mailbox.
- [ ] Answer refund requests within 48 hours, or Stripe may decide for you.
- [ ] Link the Store page from qloudui.com, next to the download for Windows 10.

## Left out on purpose

- Blocking a member and signing in with Apple. Only the Mac App Store would ask for them.
- An alert when a report arrives, and a button to hide a review. The admin page and one line of SQL do it for now.
