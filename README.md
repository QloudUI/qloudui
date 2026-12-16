# QloudUI

QloudUI lets you design how your desktop looks and put it on your computer. You pick a template or start from a theme someone published, change it in the Studio, and apply it. It runs as a desktop app and in the browser at [qloudui.com/app](https://qloudui.com/app/).

## Get it

[Download the latest version](https://github.com/QloudUI/qloudui/releases/latest) for Windows 11 or Mac. The installers aren't signed by Microsoft or Apple yet, so both systems warn you before the first start.

What works depends on the computer, and each page of the app says which of these it does:

- **Windows:** the wallpaper, light or dark, and the accent are set through Windows itself. On top of that the app draws its own parts: taskbar, dock, Start panel, launcher, island, widgets. Nothing inside Windows is patched.
- **Mac:** the wallpaper and light or dark. The rest of a theme shows in the preview.
- **Browser:** the Studio, the Marketplace and a preview. It can't change your desktop.

## Where things are

| Folder | What it is |
|---|---|
| `desktop/` | The app: React and TypeScript, with Rust (Tauri 2) around it. The website's `/app/` is built from the same code. Start with [desktop/README.md](desktop/README.md). |
| `desktop/supabase/` | The server: tables, their access rules and functions. [Its README](desktop/supabase/README.md) has the setup steps. |
| `landing.html`, `landing.css`, `landing.js`, `templates.js` | The page at qloudui.com. |
| `netlify/functions/` | The page behind a theme's share link. |
| `docs/` | Plans and records. [The product audit and roadmap](docs/product-audit-and-roadmap.md) is the current one. |

The other `.js`, `.css` and `.html` files in the root, with `server.mjs`, are the first browser prototype. Nothing builds or ships them any more.

## Website

Netlify runs the build in `netlify.toml` on each push to `main`: `scripts/build.mjs` copies the landing page to `dist/`, then the app is built into `dist/app/`.

## Contributing

Pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

QloudUI is source-available under the Functional Source License, version 1.1, with Apache 2.0 as the future license (`FSL-1.1-ALv2`, full text in `LICENSE.md`). You can use, change and share it for anything except a competing commercial product. Two years after each version is released, that version also becomes available under the Apache License 2.0.
