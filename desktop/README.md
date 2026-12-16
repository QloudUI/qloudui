# QloudUI app

React 19 with TypeScript, built by Vite and styled with Tailwind 4. Tauri 2 (Rust) turns it into an app for Windows and Mac. The same code, without the Rust side, is the website's `/app/`. "CrackedUI" in file names, storage keys and the `.crackedui` theme file is the old name; changing it would lose people's saved themes.

## Run it

In the browser you need Node 22:

```
npm ci
npm run dev
```

As an app you also need Rust (stable) and what Tauri asks for on your system: <https://v2.tauri.app/start/prerequisites/>.

```
npm run tauri dev
```

The first run compiles the Rust side and takes a few minutes.

Everything but accounts and the Marketplace works without a server. To reach one, put its address and its publishable key in `desktop/.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Git ignores that file. Secret keys never go there: they live on the server ([supabase/README.md](supabase/README.md)).

## Check it

```
npx tsc --noEmit -p .
npx vitest run
cargo test --manifest-path crates/theme/Cargo.toml
cargo test --manifest-path src-tauri/Cargo.toml --lib
```

The database rules are tested too, in a real Postgres that runs inside the tests. GitHub runs all of this on Windows and Mac for each push to `main`, and opens the Mac app to take a screenshot.

## Where things are

- `src/modules.ts`: the list of pages. The sidebar, the router, search and the guide read it. It also says how far each page reaches: a system setting, something the app draws, or the preview only.
- `src/schema/theme.ts`: the theme file and its rules. `crates/theme` is the same in Rust, and a test keeps the two equal. `docs/format-v*-proposal.md` explain each version.
- `src/community.ts`: everything the app asks the server about accounts and published themes.
- `src-tauri/src/`: the code that touches the system. `bridge.rs` sets wallpaper and colours; the other files are the bars, the dock, the launcher and the rest.
- `src-tauri/capabilities/`: what the pages may ask the Rust side to do.
- `supabase/`: the server's tables, rules and functions.

A theme is data. No field can hold code or commands, and a file from someone else goes through every check before the app keeps it.

## Release

The version is in seven files: `package.json`, `src-tauri/tauri.conf.json`, the `Cargo.toml` of `src-tauri` and `crates/theme`, and their lock files. Pushing a tag such as `app-v0.1.3` builds both installers and offers the update to every installed app, so agree on it first.
