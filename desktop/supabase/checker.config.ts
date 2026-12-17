import { defineConfig } from "vite";

/*
 * npm run checker: src/submission-check.ts with everything it needs, as one file for the server (functions/_shared/checker.js). The
 * server can't read the app's source as it is (import.meta.glob, names without .ts), and this way both check with the same rules.
 * Run it and deploy check-submission again after changing the check, the theme format or the Catalogue's item format.
 */
export default defineConfig({
  configFile: false, publicDir: false, logLevel: "warn",
  build: { target: "es2022", minify: true, emptyOutDir: false, outDir: "supabase/functions/_shared", lib: { entry: "src/submission-check.ts", formats: ["es"], fileName: () => "checker.js" } },
});
