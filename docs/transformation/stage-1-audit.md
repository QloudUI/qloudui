# Stage 1 audit: QloudUI

Read-only audit of `ia-discover` (= origin/main d1d7817). Checks run: `tsc --noEmit` (0 errors), `vitest run` (142 files, 1629 tests pass, 3 skipped, 47 s), `vite build --base=/app/` (to a scratch folder, so `dist/` was not touched). Not run: Cargo, Lighthouse, live Supabase, Windows. Those items say "unverified".

## 1. Product map

Status key: **Real** = changes Windows or stores real data. **Preview** = shows a result, changes nothing. **Demo** = placeholder behaviour. **Broken** = none found.

| Page (modules.ts) | Status | Evidence |
|---|---|---|
| How to use (`guide.tsx`) | Real (static help) | Reads MODULES; no data |
| Dashboard (`dashboard.tsx`) | Real | Draft theme kept in `theme-state.ts`; PC info from Rust `system_check` |
| Apply to my PC (`apply-here.tsx:76,88`) | Real on Windows; Preview on Mac and web | `apply_look`, `apply_lock`, `restore_look` in `src-tauri/src/helper.rs`, `look.rs` |
| Desktops you loved (`past-page.tsx`) | Real, local | Hidden until a first apply (`App.tsx` Sidebar, `applied`) |
| Studio, Quick edit, Mix and match | Real local edits; Preview of the system | All write one store, `useDraft` |
| Qloudy Agent (`ai.tsx`, `agent.ts`) | Demo by default | Built-in helper is "a handful of phrases" (`assistant.tsx` header). Real Claude only with your own key (Developer tools) or Premium |
| Marketplace (`market.tsx`, `shelf.tsx`) | Mixed | 148 bundled catalogue items are a fixture (`catalogue.ts:53`). Community themes are live Supabase, only if `VITE_SUPABASE_*` is set |
| Plugins (`market.tsx` PluginsPage) | Real, local | 54 fixture recipes; Rust `events.rs` runs them |
| Wallpaper, Windows look | Real on Windows (wallpaper, light/dark, accent, lock screen) | `look.rs`, `lock.rs` |
| Typography, Sounds | Real inside the app only | Reach "platform" |
| **Cursor** | **Preview, labelled Native** | `modules.ts:65` says "applied as your Windows cursor". No Rust code sets cursors. The page itself says applying "isn't in the app yet" (`cursor-sounds.tsx:93,121`) |
| Window style | Preview | App's own windows only |
| Taskbar, Dock, Start, Launcher, Island | Real on Windows as app-drawn windows; Preview on web | `taskbar.rs`, `dock.rs`, `launcher.rs`, `part-windows.tsx` |
| **Quick settings** | **Demo** | "The buttons don't switch anything yet" (`shell-parts.tsx:377`) |
| **Notification panel** | **Demo** | Sample notifications as shapes (`notifications-page.tsx:32`) |
| Widgets, Desktop, Desktop shortcuts | Real on Windows | `desk.rs`, `desk_icons.rs` |
| Layouts | Preview | Moves no windows (`layouts-page.tsx:19`) |
| Files, Themes | Real, local | Stored in the app; share as a file |
| Profile | Real if Supabase is configured | `community.ts` |
| Settings, Developer tools | Real | Dev tools hidden until switched on |

All 32 module ids have a real route (lists compared).

## 2. Problems, most severe first

1. **Cursor is mislabelled Native.** `modules.ts:65` and the guide promise a Windows cursor change that no Rust code does. Users are told Windows changed when it did not. Fix the label or build it.
2. **Two pages are demos inside a "Customize" list.** Quick settings (`shell-parts.tsx:377`) and Notification panel (`notifications-page.tsx:32`) look like features. They need a visible "preview" state or removal.
3. **Marketplace is half live.** Catalogue is a bundled fixture (`catalogue.ts:53`); the catalogue SQL says "NOT RUN ANYWHERE YET" (`migrations/20261214000000_catalogue.sql:4`). Community themes need env vars that this build lacks. No ratings, no detail page for catalogue items. A theme "detail" exists only as `/market?theme=<uuid>` (`market.tsx` `Pointed`).
4. **Premium is switched off.** `PAYMENTS_READY = false`, `MAKING_READY = false` (`premium.ts:17,20`). The AI theme generator has no image service. The landing page sells "describe it and the AI builds it".
5. **Three overlapping editors.** Studio embeds the same inspectors as the 17 part pages (`studio.tsx` imports from `shell-parts`, `system-page`, `island-page`, `desktop`, etc.). Quick edit (107 lines) is a subset of Studio. Mix is a different idea but shares `Preview`, `Stage`, `EditBar`. A part can be edited in two places.
6. **Dead "Coming soon" machinery.** Every module has a route, so `ModulePage` (`pages.tsx` end, route `App.tsx:420`), the `built` set, "Coming soon" tags (`App.tsx` Sidebar, `nav-tip.tsx:94`, `palette.tsx:65`, `guide.tsx:201`) never fire. The `milestone` field (`modules.ts:41`) is read nowhere else.
7. **Unused dependency and files.** `@fontsource-variable/figtree` (`package.json:17`) is never imported; its licence file ships anyway. `src/edge-check.local.tsx` says "gitignored" but is tracked, so it is compiled by `tsc`. `customize.tsx:18` re-exports `./preview` "so nothing breaks". Vite warns of an ineffective dynamic import of `community.ts` (`main.tsx:45`).
8. **Stale docs and names.** `desktop/README.md:5,28` says "Milestone 1" and "23 modules" (there are 32). Old name "CrackedUI" remains in 297 file hits: theme file extension `.crackedui` (`themes.tsx`), storage keys such as `crackedui.parts`, package names, the Supabase README title. Renaming storage keys needs a migration.
9. **Inconsistent states.** Marketplace shelf has skeletons and retry (`shelf.tsx:134`); community themes and Profile use bare text "Loading…" (`market.tsx:27`, `profile.tsx:545,590`). `Empty` is used in only 5 files.
10. **No design scale.** Colour tokens exist (`App.css:1-30`, 181 `var(--` uses) but type, spacing and radius are ad hoc: `text-[12px]` 289 times, `text-[13px]` 252, 191 hex values in `App.css`. 90 `<button>` without `.btn`.
11. **CI gaps.** Full test suite never runs in CI: Windows job runs one test file (`desktop-native.yml:36`) and triggers on a stale branch (`:7`). Mac job builds and runs Rust tests, no vitest. Nothing checks the landing page.
12. **Security headers.** `netlify.toml` sends only `nosniff` and `Referrer-Policy`; no CSP for the web app. The Tauri CSP is strict but `connect-src` allows any `https:`.

## 3. Landing site (repo root)

- **Responsive:** viewport tag; breakpoints at 1000, 960, 480, 400 px; reduced-motion handled. Not visually checked (unverified).
- **Accessibility, good:** skip link, one h1 then h2/h3 in order, `:focus-visible` outline, `alt` text on all 10 images, dialog and aria-live on chat.
- **Accessibility, to check:** ink-3 is `rgba(11,27,58,.62)`, noted as 4.5:1 only on white and `--card-2`; other grounds unverified. `color-scheme: light` only.
- **SEO missing:** no canonical, no Open Graph or Twitter tags, no JSON-LD, no `robots.txt`, no `sitemap.xml`, no `theme-color`. Title and description are fine. `/app/` uses hash routes, so no inner page is indexable.
- **Claims:** FAQ is honest ("chat is a demo"). But "Install as an app: coming soon" and "desktop version is planned" lag a Windows app that already applies themes.
- **Weight:** `build.mjs` only copies, no minify. Landing first load: HTML 6 kB, CSS 19 kB, JS 37 kB (gzip), plus a 147 kB hero webp (preloaded). Fine. What ships overall: 4.77 MB (0.69 MB code, 4.08 MB assets). About 2.26 MB (`tpl-*` jpg/svg, largest `tpl-cumulus.jpg` 634 kB) is used only by the old prototype, and `shot-*.png` (270 kB) by nothing. The legacy vanilla prototype (`index.html`, `app.js`, `styles.css`, `studio.js` and more, 468 kB raw) duplicates the React app and ships under `/prototype`.

## 4. Performance (`vite build --base=/app/`)

Output 5.7 MB, 264 files: JS 2.32 MB raw / 706 kB gzip; CSS 143 kB (28 gzip); wallpapers 1.9 MB of JPEG (`public/wallpapers`, `cumulus.jpg` 634 kB).

| Chunk | gzip | Note |
|---|---|---|
| `index` (app shell) | 133 kB | Eager |
| `sdk` (Anthropic) | 92 kB | Lazy, loaded on first own-key message (`agent.ts:174`). Fine |
| `react` | 68 kB | Eager |
| `preview` | 62 kB | Eager (Dashboard needs it) |
| `router` | 32 kB | Eager |
| `shell-parts` | 32 kB | Lazy |
| `zod` | 27 kB | Eager; `TEMPLATES` parsed at import (`schema/theme.ts:447`) |
| `market` / `profile` | 27 / 23 kB | Lazy |

**Over 200 kB gzip:** no single chunk. The startup set (modulepreload list in `index.html`) is **357 kB gzip, 1.15 MB raw**, above 200 kB. Causes: shell 133, react 68, preview 62, router 32, zod 27. The 148 catalogue items build as 148 tiny `item-*.js` files (139 kB raw).

## 5. Backend

| Feature | Where | State |
|---|---|---|
| Sign-in, profile, follows, rewards | tables `profiles`, `follows`, `rewards`, `discord_members`; RPCs `start_profile`, `profile_of`, `follows_of`, `free_username` (`community.ts`) | Real if configured |
| Publish, install, take down themes | table `themes`, bucket `themes` | Real if configured |
| Delete account, export data | functions `delete-account`, `export-data` | Real if deployed (unverified) |
| Discord link and membership | `discord-community` (+ old `discord-member`) | Real if bot set up (unverified) |
| Qloudy Premium chat | function `qloudy`, table `qloudy_asks`, server Claude key | Code real; deploy state unverified; no billing |
| Catalogue | table `catalogue`, bucket `catalogue` | **Not live**; app reads the fixture |
| Own-key Claude | browser to Anthropic, key in memory only | Real, dev only |
| Local only | themes, files, drafts, past desktops, sounds, plugins | `localStorage`/store/files |
| Faked | built-in Agent helper, notifications, quick-settings buttons, landing chat | Demo |

Sign-in is kept in the Windows keychain (desktop) or `sessionStorage` (web). Netlify env vars and Supabase state not checked.

## 6. Roadmap

| # | Stage | Item | Why | Effort | Risk |
|---|---|---|---|---|---|
| 1 | S2 | Honest status labels: fix Cursor reach, mark Quick settings and Notifications as preview, one shared "Preview / Windows only" badge | Users must not be misled | S | Low |
| 2 | S2 | Delete dead code: ModulePage, `built`, `milestone`, figtree, `edge-check.local.tsx`, `customize.tsx` re-export; fix README | Less noise before the redesign | S | Low |
| 3 | S2 | Design tokens: type scale, spacing, radius; shared `Loading`, `Empty`, `Error` components | One look, fewer 12px/13px literals | M | Med (touches many files) |
| 4 | S2 | Navigation: decide Discover/Create/Customize/You final order; Studio as the one edit entry; part pages link into Studio | Removes the double edit path | M | Med |
| 5 | S3 | Landing: OG/Twitter/canonical/JSON-LD, robots, sitemap; prune 2.5 MB legacy assets; minify; update "desktop app" copy | SEO and honesty | S | Low |
| 6 | S3 | Marketplace: cards, categories, search, one set of empty/error states | The store is the main page | M | Med |
| 7 | S3 | Decide fate of `/prototype` (legacy JS) and retire if unused | 468 kB duplicate | S | Low |
| 8 | S4 | Theme detail page route (`#/market/theme/:id`) for catalogue and community items; creator profile link | Needed to share and sell themes | M | Med |
| 9 | S4 | Public profile and follow UI on the existing `profile_of` RPC | Backend exists | M | Med |
| 10 | S5 | Merge Quick edit into Studio (a "simple" mode), keep Mix as a Studio tab | Ends 3-editor overlap | L | High (most-tested UI; keep tests) |
| 11 | S5 | AI theme generator UI behind `MAKING_READY`; pick image service first | Core promise | L | High (cost, abuse, billing) |
| 12 | S6 | Run catalogue migration; switch `source` to `hostSource`; upload script | Live data | M | Med (needs owner approval to run SQL) |
| 13 | S6 | Deploy/verify all 4 functions; set Netlify env vars; payments provider | Premium and community work | M | High (paid infra) |
| 14 | S7 | CI: run full vitest and tsc on PRs, fix stale branch trigger, add landing checks | 1629 tests are not gating | S | Low |
| 15 | S7 | CSP and headers for web app; narrow Tauri `connect-src` | Security | M | Med (may break widget links) |
| 16 | S7 | Startup budget: lazy `zod` parse of templates, defer `preview` off non-editing pages, WebP wallpapers; target under 250 kB gzip | Under the 200 kB goal | M | Med |
| 17 | S7 | Accessibility pass: contrast on `--ink-3`, screen-reader run on Studio | WCAG | M | Low |
| 18 | S7 | Rename CrackedUI leftovers with a storage migration and `.crackedui` import alias | Brand consistency | M | High (user data) |
| 19 | S8 | Regression on Windows, Mac, web; Lighthouse; reviewer sign-off | Gate before release | M | Low |
