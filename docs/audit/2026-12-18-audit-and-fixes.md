# QloudUI audit and fixes, 18 Dec 2026

Branch `claude/master-fixes` (local, not pushed), made from `origin/main` 276e8df. Six fixers worked in parallel, each in its own worktree; their branches were merged here and checked together.

## Where things stand

- The product is in good shape for a preview. Nothing CRITICAL was found. Themes are data only, keys never reach the browser, every table has row-level security, and IPC is local only.
- The HIGH problems were: the Windows taskbar or Mac Dock left hidden after a crash or uninstall. invalid saved themes silently dropped. no cost caps on Qloudy Premium. public previews made in the poster's browser. no end-to-end test of the real app. releases not waiting for tests. and no legal pages. All are fixed on this branch except the legal pages (drafts only) and signing (paid certificates).
- Nothing native has run on a real PC or Mac yet. Every native fix compiles and has unit tests, but needs the device checks in `desktop/docs/plans/native-device-checks.md`.

The five Phase 1 audit reports (architecture and native, security and privacy, themes and Studio, design and UX, AI/Marketplace/performance/tests) are in the session scratchpad and are summarised here.

## What changed, by area

| Area | Branch / commit | Fixed |
|---|---|---|
| Design and UX | `claude/fix-design` 97119f5 | Page-not-found screen and old-link redirects (#/agent, #/files). Skip to content. 24 px hit areas. motion and z-index tokens. 11 px minimum text. plugin description shown once |
| Themes and Studio | `claude/fix-theme` f77faa1 | Saved themes that fail the check are kept aside and listed, never dropped (C-06). the Apply page says which parts reach the screen and which are preview only, and flags wrong compatibility claims (C-10, C-11). library backup and restore (C-07). import errors name the field (C-04). checker.js kept in sync by CI (C-18). "Open in Studio" opens the full Studio (C-14). picture cap 25 to 50 MB (C-19) |
| AI and Premium | `claude/fix-ai` 8fe4374, 0c323ad, 2f358a0, 19b1ee7 | Spend ledger with a daily total cap, a per-member daily message cap and a monthly per-member cap, with a reservation before each message. distinct error messages. Stop works with your own key. admin spend panels. landing meta text no longer over-claims the agent |
| Security and privacy | `claude/fix-security` aa9e4d6 | The server now makes the public and clean previews itself from the checked original (B-01). admin take-down and clear-photo actions. themes bucket limit 32 to 2 MB (B-05). release workflow: actions pinned by SHA, the signing key only in the signing step, and a test job the build must pass (B-06, E-35). nightly prune of old AI asks (B-10). CSP on 404 (B-13). follow and Discord-check rate limits (B-14). legal drafts in `docs/legal/` (B-02, not published) |
| Native Windows and Mac | `claude/fix-native` d92193f | Panic hook and uninstaller give the taskbar/Dock/menu bar back to the user's own settings (A-01). only the primary Windows taskbar is hidden (A-02). right-click menu on the theme's bar with Open, Show tray icons, Quit (A-03). re-registers after Explorer restarts or screens change (A-04). undo restores a slideshow, and explains Spotlight (A-06). Explorer calls off the main thread (A-09). navigation guard so the app only loads its own pages (B-07). idle polling pauses while parts are hidden, volume follows events (E-28) |
| Tests | `claude/fix-tests` 8f36843 | Flaky timeouts fixed (E-33): three full runs in a row, 0 failures. new Windows end-to-end job `desktop-e2e.yml` that applies a theme, checks the real wallpaper, undoes it and checks the taskbar (E-34. it has never run) |
| Review fixes | 48da03c | See "Fresh review" below |

## Fresh review

A reviewer who saw only the code and the criteria found five problems in the combined branch. All are fixed:

1. Pressing Stop late, or a cut-off stream, could book $0 and let the caps never fill. Fixed: a message that is stopped or breaks part-way is charged at least the $0.50 it held, and each message settles its own hold by id.
2. With more than 30 failed themes, the oldest set-aside copies could be pushed out and then lost at the next save. Fixed: no limit on the set-aside list, and the library keeps its whole original text (`theme-library.before-check`) before the first save after such a load. Test added.
3. The Mac claims disagreed between the website, the release notes and the app. The Mac app does have code to put up the wallpaper, dark mode, dock, launcher and widgets, so the website's earlier lines were put back, with "it has been tested less than the Windows app". The release notes lost the stale "New in 0.1.4".
4. Between running the ledger migration and deploying the new function, the old function would show "Premium isn't active" to everyone. Fixed: the old call shape reserves nothing and skips the new caps, so it behaves as before until the new function is deployed.
5. The first-run order had been changed against your 9 Dec decision. Put back: the computer picker comes first.

Smaller: the Apply page now says to right-click the theme's taskbar to quit while it is up.

## Checks run on the combined branch

- `npx tsc --noEmit`: exit 0.
- `npx vitest run`: 192 files, 2241 passed, 3 skipped, 0 failed. The last change touched only the Premium server code, and all 253 server tests pass after it.
- `cargo test` in `src-tauri`: 87 passed. In `crates/theme`: 9 passed. `cargo check --all-targets`: clean.
- Supabase tests (security fixer): 241 passed.
- `node scripts/build.mjs` and `npm run web`: both build. Headless Chrome at 1280 and 375 px: landing, first run, dashboard, Themes, Apply and the missing-page screen render, with no console errors.

## Not tested

- Anything on a real PC or Mac: taskbar and Dock give-back after a crash, the uninstaller hook, the bar's right-click menu, Explorer restart, slideshow undo, the navigation guard. Mac code was not compiled here (the Mac CI job compiles it on push).
- The end-to-end job and the new release `check` job: they only run on GitHub.
- The new migrations and the server-made previews (`check-submission/draw.ts` uses ImageMagick in WebAssembly. pictures over about 5 MB may hit edge-function limits).

## Needs your decision

1. Push `claude/master-fixes` to main.
2. Run the two migrations on the live database, in order: `20261226000000_security_fixes.sql`, then `20261227000000_qloudy_ledger.sql`. There are no backups.
3. Deploy functions right after: `qloudy`, `admin`, `check-submission`, `discord-community`.
4. Confirm the Premium caps: $10 a day in total, 60 messages a day per member, $15 a month per member, $0.50 held per message until it is settled.
5. Choose a moment for the device checks on your screen.

Also: the legal drafts need a lawyer before publishing; code signing needs paid certificates (`desktop/docs/plans/signing.md`); the Market Place session should know that `submission()` now takes a fourth argument and that previews are made on the server.

## Next, roughly in order

1. Device checks on Windows, then on a Mac.
2. First run of the e2e job. fix its selectors.
3. Signing certificates, then publish the privacy policy, terms and imprint.
4. Admin buttons for take-down (the function is ready).
5. Skipped items: in-app reduce motion, Italian in the app, per-part reset in Studio, measured RAM and CPU.
