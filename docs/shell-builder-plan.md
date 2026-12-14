# Shell builder plan

Date: 14 Dec 2026. Status: plan only, no feature code. Builds on `docs/catalogue-plan.md`, `schema/catalogue.ts`, `dock-look.tsx` and `part-windows.tsx`. Quickshell was read for its feature list only. Nothing here copies its design, names or code.

## 1. What a user can make
- **Bars**: a strip on any screen edge (taskbar, top bar, side rail).
- **Widgets**: a box on the desk, under every window.
- **Panels**: a larger box that opens from a bar or a hotkey (Start-like, quick settings, a media panel).
- **Popups**: a small box tied to one block in a bar, open on click, closed on click away.

All four are a **look** (`Look` in `schema/catalogue.ts`): a box, a plate and up to 24 blocks. The builder extends that format rather than starting a second one.

**Components** (blocks). Existing: text, icon, ring, bar, graph, waveform, picture, list, shape. New:
- `clock` (wraps the time and date readings and the 12/24 hour setting).
- `button`: on press runs one action from the recipe Do-list (section 7 of the catalogue plan), or opens a popup.
- `slider`: volume only at first (already readable and settable for the island and desk).
- `apps`: the open-apps row (`open_apps.rs`).
- `tray`: today sample icons only (`tray-apps.ts`). Real tray icons need native work first.
- `media`: title plus play, pause, next (`system-media.ts`, `media.rs`).
- `row` and `column`: simple stacks, so a bar can flow instead of using fixed `at` boxes.

**Data** stays the fixed reading list the app owns (`Reading` in the schema), plus `scheme`, `fullscreen` and `charging` from `events.rs`. Missing data shows "not available".

**Workspaces** (Windows virtual desktops) are not in the app today. They are later native work, not a promise.

**Mapping onto part windows.** A bar or panel is a part, drawn the way `part-windows.tsx` draws the island and desk: Rust opens a see-through window at an anchor, and the page draws the look at real size with `dock-look.tsx`. A bar takes the taskbar or dock slot it is assigned to. Widgets go in the desk window. Panels and popups are a new window kind that exists only while open. The item rides in the theme under the part's `look` field, mirrored in `crates/theme`.

## 2. The code API
**Language.** Plain JavaScript, one file per item, `name.qloud.js`. Two parts:

```js
export const layout = { kind: "bar", box: { w: 1200, h: 36 }, blocks: [ /* data only */ ] };
export function view(data, state) { return { /* changes to blocks, by id */ }; }
export function on(event, state) { return { state, act: null }; }
```

- `layout` is a literal: plain objects, arrays, strings, numbers. It is read by a parser, never run. A file with only `layout` is a complete item and is the same data as a Catalogue look.
- `view` (optional) gets the readings the layout uses and the item's own `state`, and returns small changes: text, colour, value, visible. It cannot add new kinds of blocks.
- `on` (optional) gets a block press or a timer tick and returns new `state` and at most one action name from the allow-list.

Types ship as a `.d.ts`, so editors give completion. TS is fine if compiled to JS first.

**Live reload.** The user picks a folder once (default `Documents\QloudUI\Make`). Rust watches it for `*.qloud.js`. The app reads the file. The user's code never does. On save the app parses `layout`, checks it with the Catalogue's zod rules, loads `view` and `on` into the sandbox and redraws. Target: under 200 ms from save to screen. A file that fails keeps the last good version on screen.

**Errors.** A thin red strip on the item, and a line in the Make page with file, line, column and a plain sentence ("'gpu' is not a reading"). A runtime error in `view` or `on` switches off only that function until the next save.

**Exposed.** The readings, a few events (block pressed, popup opened or closed, a tick the item asks for at 1, 5 or 60 s, scheme or full-screen change) and the item's own `state` (JSON, 8 KB cap, kept on this computer). Nothing else.

## 3. Safety
The threat: a Marketplace item written to steal, spy or damage. It must not reach files, network, keys, the clipboard, other apps, or Tauri commands. It must not freeze the desktop.

**Choice: QuickJS compiled to WebAssembly, run in one Web Worker, with a data-only message bridge.**

- QuickJS starts with an empty global scope: no `fetch`, `WebSocket`, `import`, DOM or Tauri `invoke`. We add the readings, `state` and `log`. Nothing else exists for the code to ask for.
- The worker that hosts QuickJS has no Tauri bridge, and its only output is `postMessage` of plain data. The page checks every message with zod (block ids, value types, lengths) before drawing.
- Limits: an interrupt handler stops any call after 5 ms, and memory is capped at 8 MB per item. Three stops in a minute switch the item off with a note. One worker per window, shared by its items.
- Actions are names from the recipe Do-list, never paths or commands. "Open an app" names an app slot the user filled, as recipes do today. Every action the code can return is listed statically in the file (`export const acts = [...]`); anything not listed is dropped. Install shows these in the existing "What it changes" card.
- Capabilities: part windows keep their current small allow-lists (`capabilities/parts.json`). The builder adds no new Tauri permission for item code. The Rust side runs the action after checking it against the item's declared list again.

**Why not the others.**
- *Sandboxed iframe*: it still runs full browser JS with `fetch`. Blocking that relies on a perfect CSP, and one mistake leaks data. It also needs `frame-src`, which is `'none'` today.
- *Plain Web Worker*: workers get `fetch` and `importScripts`, and our `connect-src` allows `https:` for Supabase. A loop cannot be stopped short of killing the worker.
- *Declarative only (no code)*: the safest, and it is phase 1. It cannot do logic ("red when battery under 20"), which is what users ask for.
- QuickJS denies by default and has hard limits. The cost is a Wasm file of about 1 MB, loaded only for items with code, and two CSP changes (`'wasm-unsafe-eval'` in `script-src`, `worker-src 'self'`). Neither allows remote code. Security review before it lands.

**Shared items, before install.**
1. Size cap (64 KB per file) and SHA-256 against the listing, as `catalogue.ts` does today.
2. `layout` checked by the same zod schema; `view` and `on` must parse in QuickJS; no other top-level exports.
3. A static scan for obvious abuse, such as huge string literals. This is a filter. The sandbox is the defence.
4. Install shows: parts it changes, readings it uses, actions it may take, whether it has code. Items with code are marked "has code".
5. Community items wait in a review queue before listing. The `disabled` switch removes an item from shelves and turns off installed copies at next start.

## 4. The visual builder
A Make page with three panes: block palette, the item at real size, and a property sheet. Drag a block in, place it, resize it with handles. Boxes snap to a 4 px grid.

**Same format.** The builder only edits `layout`. Saving writes the file with `layout` pretty-printed and the rest of the file (`view`, `on`, comments) kept byte for byte, because the parser records where the `layout` literal starts and ends and replaces only that span.

**Round trip.** Editing the file in a text editor reloads the builder live. Blocks that `view` changes show a small "code" mark; the builder shows their static value and tells the user code also sets them. If `layout` is not a plain literal (for example it calls a function), the builder opens read-only and says why. Every builder change goes through a test: load file, change, save, reload, compare.

## 5. Against Quickshell, honestly
Quickshell is a strong toolkit for Linux users who write QML. Its config code can run processes, read files and open sockets.

Where ours is better for our users:
- Runs on Windows, with no Linux or QML to learn.
- A visual builder for people who never wrote code, producing the same file a coder edits.
- Shared items are safe to install by default. A Quickshell config can run any process; ours cannot touch the machine.
- One-click share and install through the Marketplace, with try-on that saves nothing.

What we will not do:
- No running programs, reading files, opening sockets or shell commands from item code. Ever, for shared items.
- No lockscreen, login screen or replacing Windows' own security prompts.
- No window management. We draw parts beside Windows.
- Fewer services than Quickshell for a long time. No Bluetooth or notification server, and no real tray until the native work exists.
- No free-form HTML or CSS from items. Only our blocks.

## 6. Performance budget
- Zero idle work: an item that uses no changing reading and no tick runs no timers and no sandbox calls, the rule `dock-look.tsx` already follows (`usedReadings`).
- Readings are pushed at most once a second, and only those the item uses. `view` runs only when one of them changes. Budget: 2 ms per call, hard stop at 5 ms.
- Animations use transform and opacity only. They stop under reduced motion, when away (`away.ts`) and during full-screen apps.
- The Wasm runtime loads only when an item has code. Closed panels and popups have no window.
- Measured, not assumed: an idle CPU check per phase on a mid-range laptop, target under 0.5% for a bar with a clock.

## 7. Phases
1. **Builder for widgets, no code (about 1 to 1.5 weeks).** Make page with drag and drop for the existing blocks, property sheet, a read-only code view showing the `layout` the builder makes, export and import a `.qloud.js` file with only `layout`. Install it to the desk like a Catalogue widget. No new runtime, no CSP change. Shippable on its own.
2. **Files and live reload (about 1 week).** The watched folder, checks on save, the error strip, the `.d.ts` and the file-to-builder round trip.
3. **Code in the sandbox (about 2 weeks).** QuickJS-Wasm worker, `view` and `on`, state, limits, declared actions, CSP change, security review, tests that try to reach `fetch`, loop forever and blow memory.
4. **Bars, panels, popups (about 2 to 3 weeks).** New part window kind for panels and popups, row and column stacks, `button`, `slider`, `apps`, `media` blocks. Native work for real tray and virtual desktops is scoped separately.
5. **Sharing (about 1 to 1.5 weeks).** Publish from the Make page to the community table, review queue, "has code" marking, kill switch. The Supabase side waits for the owner's yes, as in the catalogue plan.

Total about 7 to 9 weeks for one developer, estimated, not measured.

## 8. Open questions for the owner
1. May community items with code be listed, or only official ones at first?
2. Who reviews community submissions, and how fast must review be?
3. Is the CSP change (`wasm-unsafe-eval`, `worker-src 'self'`) acceptable after a security review?
4. Is Windows virtual desktop support (workspaces) worth native work now, or later?
5. Real tray icons: build the native tray reader before or after phase 4?
6. Should the builder live in the main app or as its own window?
7. Does "free to use" also mean the file format and `.d.ts` are published under an open licence?
