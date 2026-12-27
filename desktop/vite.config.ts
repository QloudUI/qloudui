import { defineConfig } from "vitest/config";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// @ts-expect-error type error without @types/node package
import process from "node:process";
const host = process.env.TAURI_DEV_HOST;

/** The page's plain first picture goes on screen before the app's code runs: the code is fetched at once, and public/boot.js starts it after the first frame. */
const firstPicture: Plugin = {
  name: "first-picture", apply: "build",
  transformIndexHtml: { order: "post", handler: (html) => {
    const out = html.replace(/<script type="module" crossorigin src="(([^"]*?)assets\/[^"]+)"><\/script>/, '<script defer src="$2boot.js" data-entry="$1"></script>\n    <link rel="modulepreload" crossorigin href="$1">');
    if (out === html) throw new Error("index.html: the app's own script isn't where first-picture looks for it");
    return out;
  } },
};

// https://vite.dev/config/
export default defineConfig(() => ({
  plugins: [react(), tailwindcss(), firstPicture],
  test: {
    environment: "jsdom",
    setupFiles: ["src/test-setup.ts"],
    // The full run builds a jsdom for each of ~190 files and the heavy pages (market, app, a11y, dashboard, shell parts, welcome) compile
    // their lazy chunks on first open. With every core busy that took over 15 s and 11 tests timed out, passing alone. Twice the time
    // costs nothing when tests are healthy. Workers are capped so the machine keeps a core for itself and the runs do not starve each other.
    testTimeout: 40000,
    hookTimeout: 40000,
    maxWorkers: "50%",
  },
  // the libraries every page needs get files of their own, so the app's own code stays small and each piece caches on its own
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\/](react|react-dom|scheduler)[\/]/ },
            { name: "router", test: /node_modules[\/]react-router[\/]/ },
            { name: "zod", test: /node_modules[\/]zod[\/]/ },
          ],
        },
      },
    },
  },

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },
}));
