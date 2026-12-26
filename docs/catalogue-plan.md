# Catalogue plan

Date: 14 Dec 2026. Status: plan only. No SQL has run, nothing is deployed. Read: supabase README and migrations, community.ts, market.tsx, bundle.ts, import-review.ts, schema/theme.ts, schema/widgets.ts, parts.tsx, agent.ts, premium.ts, cloudy-premium.tsx, crates/theme, docs/plans/native-apply.md, the three research files. Nothing listed was missing. Ideas only; every name, picture and line is ours.

## 1. The table
`catalogue` is separate from `themes` (what strangers publish). One row per official item.

| column | meaning |
|---|---|
| id (text, slug) | `dock-harbor` |
| kind | theme, dock, taskbar, widget, island, start, launcher, cursor, icons, sound, motion, wallpaper |
| name, line, tags[] | name, one-liner, search words |
| preview, file | paths in the bucket |
| bytes, sha256 | checked by the app before use |
| version, min_app | item version, lowest app version |
| systems[] | `windows`, later `mac` |
| popular (int), added (date), disabled (bool) | sort keys and a kill switch |

Rules: public `select` where `disabled = false`. No insert, update or delete policy for anyone; default grants revoked; we write with the secret key from a local script. Index on (kind, added). `community.test.ts` style PGlite test for each rule. The SQL is written first and run live only after Manuel's yes. Never `supabase db push`.

Personal data: none. The table holds no user text, so it needs nothing in delete-account or export-data. If a later step adds per-user rows (installs, likes), those go in a separate table with RLS, cascade on account delete, and a line in export-data.

## 2. The bucket
Public bucket `catalogue`, 5 MB per file, allowed types json, webp, png, ogg, cur, ani. Paths: `<kind>/<id>/<version>/item.json`, `preview.webp`. The host address lives in one constant, `CATALOGUE_HOST`, next to `fileUrl` in community.ts; the CSP `img-src` and `connect-src` are changed in that one step if the host moves (R2 needs its address added). Installed items are cached on disk, so the shelf works offline after first use.

## 3. Item format: data, one small engine
An item is JSON, never code. One engine (`draw.tsx`) draws blocks: text, icon, ring, bar, graph, waveform, picture, list, button. A block binds to a reading from a fixed list the app owns: time, date, cpu, memory, network, battery, volume, media, weather, calendar, countdown, disk. A reading that the computer does not report shows "not available", never a made-up number.

```json
{ "format": 1, "kind": "widget", "name": "Pulse",
  "box": { "w": 220, "h": 110, "radius": "lg" },
  "blocks": [
    { "block": "ring", "reading": "cpu", "at": [12, 12, 86, 86], "color": "accent" },
    { "block": "text", "reading": "time", "at": [110, 20, 100, 30], "size": "lg" },
    { "block": "graph", "reading": "network", "at": [110, 60, 100, 36] } ] }
```

Fit with the theme schema. The item is not a new kind of theme. Its `kind` maps onto a part the theme already has: dock, taskbar, island, start, launcher, widget. A new optional `look` field on those parts holds the item (or its id), so it rides inside the theme as data. That is a schema bump (format 8), mirrored rule for rule in `crates/theme`, with new fixtures in `resources/theme-fixtures`; `parity.test.ts` must give the same verdict in TS and Rust on every one. Colours and radii link to theme tokens (`accent`, `lg`), so one item follows any theme. Colour variants are one item with a colour setting. Limits: at most 24 blocks, 20 KB of JSON, no URLs, no paths, no text with hidden control characters (reuse `shown`). The app checks size and SHA-256, then runs the same `parseThemeBytes`-style checks used for a stranger's file.

Speed rules: draw only when a reading changes; animate transform and opacity only; slow or stop when away (`away.ts`) or when a full-screen app runs.

## 4. Try on, install, remove
- Try on: the existing `parts.tsx` flow lays the item over the user's current theme as a draft. Nothing is saved.
- Install: replaces only that part (a dock changes the dock, nothing else), after storing the previous part value.
- Remove: puts the stored value back. The Windows taskbar always returns if the app stops.

## 5. Shelves
Grouped like the sidebar: Look (Themes, Wallpapers, Cursors, Icon packs, Sounds, Motion), Bars and panels (Docks, Taskbars, Start panels, Launchers, Quick settings, Notification panels, Islands), On the desktop (Widgets). Each has search, filters, Popular, New; lists paged, thumbnails lazy.

Open in wave 1, because they work for real on Windows today: Themes, Docks, Taskbars, Widgets, Islands, Start panels, Launchers. Closed until they work for real: Cursors (preview-only on Mac, real on Windows but the scheme needs more tests), Quick settings, Notification panels, Sounds, Motion, Wallpapers (painted or photo only, needs the image decision, see questions). Icon packs open only once the licence list for pictures exists.

## 6. First wave, by name
Themes (10): Lantern Hour, Paper Fog, Copper Night, Mint Ledger, Quiet Tide, Ember Desk, Slate Bloom, Salt and Pine, Dusk Atlas, Pale Signal.
Docks (10): Harbor, Pebble, Glass Rail, Ribbon, Tidepool, Notch Row, Ember Bar, Soft Shelf, Lumen, Stack.
Taskbars (10): Slim Line, Floating Pill, Edge Glass, Ledger, Compact Two, Quiet Strip, Beacon, Wide Calm, Linen, Pillar.
Widgets (10): Pulse, Orbit Clock, Tape Graph, Battery Ring, Memory Bar, Net Sparks, Day Sheet, Focus Timer, Sound Wave, Quick Note.
Islands (6): Drift, Bean, Spark, Tide, Lantern, Loop.
Start panels (6): Open Shelf, Grid Calm, List Plain, Wide Tiles, Compact, Search First.
Launchers (6): Spot, Hush, Ribbon Search, Corner Bar, Big Type, Quick Rows.
Total 58 items. Each carries a provenance line (who drew it, licence) in the licence list.

## 7. Plugins
A recipe is data: `when` (one trigger plus optional conditions) and `do` (one or more actions), both picked from lists the app owns. Before enabling, the app shows a plain-words sentence built from the recipe. Recipes from others carry no code; code plugins wait for a sandbox, a later round.

When-list: scroll over the taskbar; a window is maximised or touches the bar; time of day or sunrise/sunset; battery under a level; plugged in or not; a named app opens or closes; a full-screen app starts; the screen locks; Wi-Fi network changes; hotkey pressed.
Do-list: change volume; change brightness; switch light or dark; hide or show the bar or dock; apply a saved theme; start or stop a timer; mute media; open an app; show a toast; change one part (for example the dock).

Starter recipes (6):
1. Scroll over the taskbar changes volume.
2. Hide the bar only when a window is maximised.
3. Light theme in the morning, dark at night.
4. Battery under 20 percent: show a toast and switch to the quiet theme.
5. Full-screen app starts: hide the dock and widgets, back when it ends.
6. Screen locks: mute media.

## 8. Build step one: one dock, all the way
Before scaling: (1) write `catalogue` SQL and its PGlite test, ask Manuel, run it; (2) make the bucket and upload `dock-harbor` with a local script; (3) list it in a minimal Catalogue shelf (Docks only) with lazy preview; (4) try on via `parts.tsx`; (5) Install changes only the dock, cached offline; (6) Remove restores the old dock; (7) tests in TS and Rust parity, clean console, measured idle CPU and installer size (now 3.75 MB, limit 5). Only then the other items.

## 9. Built (14 Dec 2026, branch claude/catalogue-plan)
One `Shelf` for every kind, in tabs in the order Themes, Docks, Taskbars, Widgets, Islands, Start panels, Launchers, Plugins, with one search and one Popular/New switch. 83 items (10 each of Themes, Taskbars, Widgets, Islands, Start panels, Launchers, Plugins; 13 Docks), all in `desktop/resources/catalogue`, listed by `desktop/scripts/catalogue-index.mjs` from `catalogue-meta.json`. A look is drawn by the same engine (`dock-look.tsx`, `useLookLayer`) inside the taskbar, island, Start, launcher and widgets drawings, so the preview and the real windows show it. A theme item carries looks for several parts and a palette, and installs as one step (`catalogue-store.ts`). Plugins are recipes (`plugins.ts`): triggers are a time window (optional days) or a switch; actions are light/dark, the wallpaper timetable and hiding widgets. Needing native work, and so not shipped: scroll over the taskbar for volume, hide the bar when a window is maximised, battery level, a named app opening, a full-screen app, the screen locking, Wi-Fi changes, hotkeys. The `catalogue` SQL check list gained `plugin`; it has not been run anywhere.

## 10. First wave of the idea list (14 Dec 2026, second pass)
Built from `docs/marketplace-ideas.md`, rows 1 to 25, in our own names and code. 153 items, about 285 KB of data in `desktop/resources/catalogue`.

How it hangs together:
- **Recipes** (`plugins.ts`, `schema/catalogue.ts`). Triggers: a time window (with days), a switch, the sun (worked out on the PC for a place picked from our own list, `sun.ts`, `places.ts`), battery level while unplugged, a full-screen app, and one of nine hotkeys (Ctrl + Alt + 1 to 9). Actions held while the trigger lasts: light or dark, the wallpaper timetable, hide widgets, quiet (animations off), bar size, bar labels, bar clock, bar material, scroll for volume, middle-click close, running marks, keep awake, wallpaper rotation. Actions done once at a moment: volume, mute, open the app in slot 1, 2 or 3. A recipe never holds a name, a path or a command; the three slots are filled by the person in Tools from the list of apps on their own PC.
- **Looks** (`dock-look.tsx`). Blocks now have their own corners, shapes, gradients and five more patterns; a part's surface can be an arch, a drop, a leaf or a tab, with a border and a shadow; three more motions (sweep, bob, spin), all transform or opacity only. Text fits its box and follows the theme's 12 or 24 hour setting and font.
- **Native layer, Windows only** (`src-tauri/src/events.rs`, `media.rs`, `open_apps.rs`, `launcher.rs`, `desk.rs`; all behind `cfg(windows)` with plain "works on Windows only" answers elsewhere): keep awake (one thread holding the "system required" state), the nine recipe keys (kept apart from the launcher's own keys), the full-screen change told to the pages (the existing once-a-second check, now also telling recipes, and only while one asks), set volume or mute, close an app (WM_CLOSE) from its bar button, open a slot app, the system drive's fullness. Each is one fixed command listed in `build.rs` and granted per window in `capabilities/`. None of it could be compiled here; CI is the only check, and a real Windows PC the only test.
- **Tools** (Catalogue, top): quick toggles, place, app slots, to-do list, photo folder, Reset everything. Every card has "What it changes".
- **Shelves**: Themes, Docks, Taskbars, Widgets, Islands, Start panels, Launchers, Plugins, Wallpapers (packs painted on the PC from gradients, and rotation recipes).
- **Not built**: Cursor Packs (our drawn set has three finishes; ten items would only be colour variants, which this list forbids, so the shelf stays closed), Quick settings and Desk tools shelves (the toggles live in Tools), a Clear Bar strength slider (four presets instead), one bar per drive (one for the system drive), running marks on the real dock (the dock window doesn't know which apps are open).
- **Sumi** (theme and Sumi Ink wallpaper pack, 14 Dec 2026). Cream paper, near-black ink, one vermilion seal accent: rounded paper panels for Start and launcher, a slim rounded bar, a dock and an island. Wallpaper scenes can now hold up to 8 ink-wash strokes and one small seal (painted on the PC from data, no picture shipped); a theme item may carry `scenes`, which are painted with it and taken out by Remove. **Left rail (15 Dec 2026):** a taskbar look may say `box.place: "left"` (catalogue item format 1, optional; theme files and the Rust theme crate are untouched). The bar then draws standing up (icons in a column, hours over minutes, the date's day over its month, Quick settings and tray at the foot, pills and running marks too); Start opens from its top and the hover previews to its right; on Windows the real bar window takes the full height of the left edge and reserves it as an app bar (`ABE_LEFT`), and is laid again when the look is installed or removed. Sumi's taskbar uses it. Not done: the inset rounded frame (`edge`) is still preview-only; "right" and a left bar in the theme file itself (theme format 8, needs its own proposal and the Rust mirror); the Windows-only parts (app bar, previews) were written without a Rust toolchain and are checked only by CI and on a real PC.

## 11. New items without an update of the app (26 Dec 2026)
Sections 1 and 2 were never used: there is no table and no bucket. `scripts/build.mjs` copies `desktop/resources/catalogue` to `qloudui.com/catalogue`, and the installed app reads the list and the files there (`siteSource` in `desktop/src/catalogue.ts`), with the size, SHA-256 and shape checks any item file gets. An item is still only data, so the site can't send the app a program.

To add one: put its `item.json` in `desktop/resources/catalogue/<kind>/<id>/1.0.0/`, its words in `desktop/scripts/catalogue-meta.json`, run `node scripts/catalogue-index.mjs` in `desktop`, and push to main. `"disabled": true` in the words takes an item off the shelf the same way (offline, an app still shows the list it was built with).

- Offline, or when the site doesn't answer in 6 seconds, the shelf shows what the app was built with.
- A row an older app can't read, or whose `min_app` is newer than it, is left out there. The rest of the list stays. A column it doesn't know is ignored, so one that must stop older apps (a price, say) needs `min_app` too.
- Still in the app, so still part of an update: cursor packs (code draws them), the built-in templates, and new kinds of blocks, readings and actions.
- Wallpapers already came this way, from `qloudui.com/library`. What people publish comes from the database.
- Apps up to 0.1.4 have the old, built-in list. This starts with the release after it.
