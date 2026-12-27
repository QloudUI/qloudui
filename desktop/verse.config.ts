import { defineConfig } from "vite";

/* npm run verse: accounts, moving pictures, picture search and cursors for Qloudy Verse, and signing up on the countdown (src/verse). Part of `npm run web`, after scripts/build.mjs made dist. */
export default defineConfig({
  publicDir: false, logLevel: "warn", base: "/verse/app/",
  worker: { format: "es" },
  build: { outDir: "../dist/verse/app", emptyOutDir: true, modulePreload: false, rolldownOptions: { input: { account: "src/verse/account.ts", live: "src/verse/live.ts", look: "src/verse/look.ts", cursors: "src/verse/cursors.ts", early: "src/verse/early.ts" }, preserveEntrySignatures: "exports-only", output: { entryFileNames: "[name].js" } } },
});
