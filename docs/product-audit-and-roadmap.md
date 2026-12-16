# QloudUI: product audit, architecture and roadmap

16 December 2026, from the code at commit `865e4f4`. It answers section 21 of the master product prompt.

**Sections A and B describe that day's app, before the later stages.** Section C has today's state, and section E what the later stages added.

**Read** means seen in the code. **Ran** means it was run and the result seen. **Open** means nobody has checked it yet.

## The short version

1. QloudUI already covers most of phases 1 and 2, and good parts of 3, 4 and 5. A rebuild would throw away working, tested code.
2. The riskiest gap was safety: anyone could publish a theme, and nobody could report or hide one. Stage 1 closes it: both are live since 16 December 2026.
3. The biggest unknown is whether a stranger gets from the website to a changed desktop. Nobody has watched that happen with version 0.1.2, and nothing measures it.
4. The Mac app is much smaller than the Windows app. It sets the wallpaper and light or dark. The website should keep saying so.

## A. What exists today

### Architecture

| Part | Built with | State |
|---|---|---|
| Landing page | Plain HTML, CSS and JS (`landing.*`, `templates.js`) | Live |
| Web app at `/app/` | React 19, Vite, TypeScript, zustand, zod | Live, the same code as the desktop app |
| Desktop app | Tauri 2 and Rust around that web app | 0.1.2 released for Windows and Mac, unsigned installers, signed updates |
| Server | Supabase in Frankfurt: 10 SQL files with this stage, row rules on every table, edge functions | Live |
| Old browser prototype | About 5,000 lines of JS and 1,900 of CSS in the repo root | Not shipped, still in the repo |

### Features, sorted the way the prompt asks

**Works**

- Discover: Marketplace with the Catalogue and community themes, a page and link for each theme, QR codes, profiles, follows, badges.
- Preview: live preview of every part, a 15-second trial, sizes for Windows and Mac screens.
- Create: Studio with a canvas, inspector, drag, arrow keys, 100 steps of undo, and the last 10 versions of a saved theme.
- AI: plain language becomes checked theme changes, one undo for each message, and an offline helper that needs no account. Keys never reach the browser on the Premium side.
- Apply on Windows: wallpaper, light or dark, accent, lock screen, taskbar, dock, launcher, Start panel, clock, widgets, island, music, volume.
- Safety: one click puts the old desktop back, also after a restart. Imported themes can't run code and lose their pinned apps.
- Account: export and deletion of everything the server holds.

**Needs improvement**

- Theme format: version 7 is strict and tested in TypeScript and Rust, but it has no licence, creator or source for each picture, and `minimumRuntimeVersion` is stored and never checked.
- Studio: undo is lost on reload. The theme file can be read but not edited. Layers have no list to reorder.
- Marketplace: no categories, filters or platform labels on community themes. A published theme can't be updated, so its maker has to publish it again and the old link breaks.
- Theme page: doesn't say which system, parts or version a community theme has.
- Shared links: the address has a `#` in it, so a shared theme gets no picture or title in WhatsApp or Discord, and search engines can't list it.

**New work**

- Reviews, saves, collections, install counts, rankings, an activity feed, notifications.
- Creator dashboard, payments and payouts. Premium says openly that it isn't for sale yet.
- Pages for pricing and the community, and an About page.
- A separate privacy page. The landing page answers the question only in its FAQ.

**Needs the desktop app to grow**

- A different wallpaper on each monitor, and parts on a second monitor (main screen only today).
- Cursors, system sounds, quick settings and notifications, plus live wallpaper behind other windows. These are previews today and the app labels them that way.
- On a Mac: app list, pins, icons, music, volume, opening at login, pausing during full-screen apps, and keeping people signed in.

**Not possible in a supported way**

- Changing the system font on Windows or Mac.
- Changing the cursor everywhere on a Mac.
- Restyling other apps' windows on either system, beyond what their own settings allow.
- Replacing the Mac menu bar or Dock. An app can only draw its own next to them.

### Problems found, and where they stand

| Problem | Effect | Status |
|---|---|---|
| No way to report a theme or take one down | Harmful or copied themes stay public | Fixed and live |
| Dock and desktop widgets weren't allowed to read CPU, memory or disk | A Catalogue dock or widget that shows them stays empty in 0.1.2 | Fixed, needs a new release |
| Two widgets asking together would measure almost nothing | Wrong CPU numbers once the first bug was fixed | Fixed and tested |
| Marketplace stopped at the newest 48 themes | Older themes couldn't be found | Fixed |
| Wallpaper page promised a picture for each monitor and live wallpaper behind apps | Not true on either system | Fixed |
| Mac said "Applied" without saying the accent and lock screen were skipped | Misleading | Fixed |
| Dashboard left out the Windows look and window layout from "Changes" | Under-reported what a theme does | Fixed |
| Every theme page had the tab title "QloudUI" | Useless bookmarks | Fixed |
| `README.md`, `desktop/README.md` and `docs/progress-map.md` describe the old prototype or early milestones | Confuses anyone new, and the repo is public | Fixed |
| The server never looks inside an uploaded theme | The app checks on install, so people are protected, but junk can be stored | To do |
| The landing line "the whole desktop follows" | Too strong: in a browser only the preview changes | Wording for you to decide |

### Performance

- **Ran:** the app on this PC (an older build, 0.1.0) used 14 processes, about 840 MB of private memory and 0.5% of the processor over 30 idle seconds. The processor use is good. The memory is high, because each part is its own web window. It isn't clear yet which parts cost the most.
- **Read:** every page loads on its own, and animations stop in hidden tabs. Both the site and the app respect reduced motion.
- **Open:** frame rate on a weak laptop, battery use, and memory with only the dock and taskbar on.

### Design and accessibility

- The landing page and the app have separate colour lists (`#2563eb` against `#1e6bff`) and separate drawings of the same templates, so they can drift apart.
- Keyboard use, focus, dialogs and contrast are tested in the app. The landing page has no such tests.

### Tests

About 1,750 app tests, 58 Rust tests, and database rules run in a real Postgres. Missing: a full run through the website in a real browser, and a real install on a clean PC or Mac.

## B. Recommended architecture

Keep what's there. The changes below are small and can be made one at a time.

- **Website:** keep the static landing page. Give each published theme a real address, such as `/t/<id>`, made by a small Netlify function that fills in the title and picture and then opens the app.
- **Server:** keep Supabase and its row rules. New tables come one at a time, each with tests before it goes live. Counts such as installs are added on the server, so nobody can fake them from a browser.
- **Theme format (the "Theme DNA"):** one shared file with optional parts for each system. Version 8 should add, for each picture, its creator, licence and source, plus a link to the theme it was remixed from. Older files keep opening through the upgrades that already exist. This affects every future theme, so **it needs your yes**.
- **What works where:** `desktop/src/modules.ts` is already the list of what each system can do. Move it from four labels to the prompt's four levels (full, limited, alternative, not supported), and have the theme page and Apply page read the same list.
- **Windows:** keep the Rust modules. Next are monitors, then live wallpaper.
- **Mac:** the same commands with Mac code behind them. Start with the keychain, so sign-in lasts, then the app list for the dock.
- **Shared parts:** one colour file that the landing page and the app both read.
- **Linux later:** Tauri runs there and the theme format doesn't mention Windows outside its Windows part. Each Linux desktop sets wallpaper differently, so begin with one, such as GNOME.

## C. Roadmap

Size: S is a few small edits, M is a feature in several files, L is several stages.

| # | Work | Size | State on 17 December 2026 | What's still open |
|---|---|---|---|---|
| 1 | Reports, hiding, readings, honest texts, paging | M | Live, in app 0.1.3 | Someone has to read the reports |
| 2 | Install the app on a clean Windows PC and a Mac, and time it | S | Not done | A person at each computer |
| 3 | Rewrite the stale readmes, remove the old prototype | S | Readmes rewritten | Deleting the prototype needs your yes |
| 4 | Theme page with system, parts and version, filters in the Marketplace | M | Live on the website | A new app release |
| 5 | Update a published theme and keep its link | M | Live on the website | A real update by a real maker, then a new app release |
| 6 | Real share links with picture and title | M | Live | One look in WhatsApp or Discord, once there is a community theme |
| 7 | Editable theme file with live checks | M | Live on the website | A new app release |
| 8 | Theme format 8 with licences and credits | L | Live on the website | A new app release |
| 9 | Saves, reviews, install counts | L | Live on the website | Someone to read review reports, then a new app release |
| 10 | Monitors, then live wallpaper on Windows | L | Built, tested in code only | A PC with two screens, and a look at the real desktop |
| 11 | Mac: sign-in that lasts, app list, dock | L | Built. The app list and Dock are Manuel's and ran on a Mac; the sign-in and opening at login haven't | A Mac |
| 12 | Signed installers | M | Not started | Money each year, see `release-options.md` |
| 13 | Creator dashboard and payments | L | The numbers are built | Payments need legal and tax advice first |

**Live since 17 December 2026:** `20261217000000_marketplace.sql` ran on the live database and `export-data` was deployed after it. Nobody has published a community theme yet, so publishing, updating and reviewing have only run on a test copy. The live database has no backups.

**First now:** number 2. Success is "a first changed desktop in under 5 minutes", and only a real install can show whether that happens. Measuring it for everyone would mean collecting data, so that also needs your decision.

## D. Stage 1, built now

**Changed**

- **Report this theme** on each community theme's page: six reasons and a note. One report for each theme and person, 20 a day. The maker can't see reports.
- **Hiding a theme** with a written reason. It leaves the Marketplace at once, and only its maker still sees it, with the reason. This is done in the Supabase SQL editor (steps in `desktop/supabase/README.md`).
- **Show older themes** under the community list.
- The other fixes marked "Fixed" in the table above.

**Still missing after this stage**

- No real report has been sent yet, because the Marketplace has no community themes. The rules were tested on a copy of the database.
- Nobody is told when a report arrives. Someone has to look.
- Reporting needs an account. People without one have no way to report.
- The dock and widget fix reaches people only with the next app release.

**Who reads the reports?** `community-plan.md` left this open, and it still is. Reporting only helps if one of you checks it.

## E. What the later stages added

**Marketplace**

- A theme's page lists the parts it changes and how each one reaches the computer you're on, with its kind, version and format. A theme made with a newer app says so instead of failing to install.
- Filters by kind, computer and part. Sorting by newest, most installed or most saved.
- A maker can publish an update in place of an older version. The link, reviews and numbers stay. The server keeps the version before it, so a report about it can still be checked.
- Saving themes, and one review for each person and theme, after installing it. Reviews can be reported and hidden.
- The server counts, so a browser can't write a number. One person with several accounts can still add one for each.
- Makers see their numbers on their Profile.
- Share links at `qloudui.com/t/<id>` show the theme's name and picture. Private and hidden themes give nothing away.

**Theme format 8**

- Each picture, sound, cursor and icon can name its creator, licence and source, and a theme can name the one it was made from. These are the maker's own words. The app doesn't check them.
- The theme file can be edited as text, with the same checks as an import.
- Versions up to 0.1.4 can't open a format 8 theme. A theme without credits keeps its old format number, so it still opens there.

**Windows**

- A picture for each screen. "Put my old look back" returns each screen's own.
- Live wallpaper on the desktop, off by default. It runs only while the desktop icons are hidden and the PC is plugged in.

**Mac**

- The sign-in is kept in the login keychain, and the app can open at login.

**Left out on purpose**

- People who installed a theme aren't told about its updates.
- Earlier versions are listed but can't be installed.
- No collections, rankings page or activity feed.
