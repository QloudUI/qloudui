# Qloudy Verse: the picture side of QloudUI

Built 17 December 2026 for `qloudui.com/verse/`. Pictures, live pictures, GIFs and 4K videos for every screen, each with its own page. One library and one account with the Marketplace, two front doors.

## How it's organised
Three ways in, always on the left (behind Browse on a phone):
1. **Your screen:** Windows, Mac, phone, profile picture.
2. **What you get:** 4K pictures, Live, GIFs, 4K videos.
3. **Categories:** Anime, Gaming, Cozy, Nature and the rest.

Inside a screen or a kind, the categories are buttons and sections. Inside a category, the kinds are buttons. The screen you pick stays picked, and every preview is cut for it.

## Where the ideas come from (seen 17 December 2026)
| Source | Taken from it |
|---|---|
| [Apple App Store on the web](https://apps.apple.com) | The device as the first choice, then a rail of kinds and categories |
| [recent.design](https://recent.design) (Godly before) | A rail of kinds with category buttons above the wall |
| [Steam, Wallpaper Engine](https://steamcommunity.com/app/431960/workshop/) | A ranking per week |
| [Shutterstock navigation study](https://joshjoonlee.com/sstk-nav) | Plain labels, little depth, everything in one view |
| [Storyblocks study](https://katherinekusuda.com/cross-asset-pairings) | "More like this" next to each picture |
| [Unsplash](https://unsplash.com/wallpapers), [Pexels](https://www.pexels.com/search/videos/wallpaper/) | One address per topic and per picture, counts next to topics |

Mobbin was signed out that day, so it wasn't used.

## What it does that those don't
- **Search with a picture, or a part of one.** Draw a box around the cat and the other cat comes first. The model runs in the visitor's browser, so their picture never leaves it.
- **One picture, every screen and kind.** The browser cuts it, and makes the GIF or the 4K video when you press download.
- **A strip of real colours.** Every slice is a colour out of one of the pictures.

## Rules
- Looking is open. Downloading, saving and liking take a free account. Visitors only get small pictures with QloudUI's name.
- One like per account and picture, no comments. Weeks start on Monday (UTC). Nobody sees who liked what.
- Every picture has a short description in `library/about.json`. The build stops when one is missing.
- The page's data says the pictures are made with AI, as [Google asks](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content).

## Templates (20 December 2026)
`/verse/templates/` has every whole look in one place: Premium first, then Free by mood (`MOODS` in `scripts/verse.mjs`), and a page for each. Free ones are the app's own templates and the Marketplace's themes; they open in QloudUI. Premium ones say Payment required, like the Premium wallpapers. `/verse/themes/` leads here.

After adding a template or theme, or changing how one looks:
1. In `desktop`: `npx vitest run src/verse/things --update`
2. In `desktop`: `node scripts/template-pictures.mjs <id>` (all of them without an id). It puts QloudUI's name on the wallpaper, under the widgets
3. A free one needs a mood in `MOODS`. The build stops when a picture or a mood is missing.

## This week's set and the membership page (26 December 2026)
- `/verse/weekly/` keeps every set that is out, newest first. The first page and `/verse/premium/` show this week's. The sets are in `verse/weekly.js`, and a Monday needs no new build.
- On the first page a new set waits behind clouds, once a week. Opening it is kept on that computer (`verse.set`). With reduced motion or without JavaScript there are no clouds.
- "Welcome back" counts the free pictures added since the last visit (`verse.visit`, only on that computer). There is no streak on purpose.
- `/verse/premium/` is the membership: what it opens, its limits, how to cancel, then the set, every Premium wallpaper and every Premium template.
- Members have the title High Flyer on their profile, here and in the app. Other people see it when the member shows their badges, and on Qloudy Verse only on an open profile.
- Why it is like this, with sources, and how to add a set: `docs/research/trust-and-return.md`.

## Where things are
- `scripts/verse.mjs` makes the pages from `library/index.json` and `library/about.json`. `verse/` holds their look, script, previews and the search model.
- `desktop/src/verse/` is the app's own code the pages load: `account.ts`, `live.ts`, `look.ts`. Built by `npm run verse` in `desktop`.
- After adding pictures: describe them in `library/about.json`, then run `desktop/scripts/verse-pictures.mjs` as it says at the top.

## Found in search: what happens by itself
After a new picture, cursor pack or template is added the usual way and pushed:
- It gets its own page, title, description and large picture, and a place in the sitemap, which Google reads.
- A free picture joins the subject pages (clouds, rain, lofi, Japan, winter) when its `words` in `library/index.json` fit. A cursor pack joins Anime, Cute or Black when it has that tag. The rules are in `verse/topics.mjs`, so give new things true words.
- Once the deploy is live, `netlify/functions/on-deploy.mjs` tells Bing and the other IndexNow search engines about the new pages.
- The build stops, and says what to run, when something new has no picture yet, its name is taken, or a cursor pack has no group yet (`FEELS` in `scripts/verse.mjs`). The tests stop two pages with the same title.
- The last step of the deploy, `scripts/private.mjs`, stops it when a key, a phone number, a private email or the like is in the files.

Two things still need a person or an agent: a whole new subject page (choose its pictures by eye and write its advice in `verse/topics.mjs`), and comparing the two guides with a real PC from time to time (`checked` in the same file).

## Before it goes live
The three steps under "Likes on Qloudy Verse" in `desktop/supabase/README.md`.

## Limits
- The 4K video needs a browser that can write H.264. Others get told so.
- With 85 pictures, a search for something we don't have shows the nearest thing. It gets better with every picture added.
