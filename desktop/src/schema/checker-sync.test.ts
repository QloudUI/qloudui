import { describe, expect, it } from "vitest";
// @ts-ignore no @types/node in this project; vitest runs in Node, so fs is there
import { readdirSync, readFileSync } from "node:fs";
import { checkSubmission } from "../submission-check";
import { writeZip } from "../open-bundle";

/*
 * The server checks submissions with supabase/functions/_shared/checker.js, a build of src/submission-check.ts (npm run checker).
 * CI rebuilds it and fails if it differs from the committed file; this test fails if the committed file gives a different
 * verdict from the source on any theme fixture, so a rule changed without a rebuild shows up in a plain test run too.
 */
// @ts-ignore a built file with no types
const built = (await import("../../supabase/functions/_shared/checker.js")) as { checkSubmission: typeof checkSubmission };
const dirs = ["resources/default-themes", "resources/theme-fixtures/valid", "resources/theme-fixtures/invalid", "resources/theme-fixtures/raw-invalid"];
const files: string[] = dirs.flatMap((d) => readdirSync(d).filter((f: string) => f.endsWith(".json")).map((f: string) => `${d}/${f}`));
const ask = (fn: typeof checkSubmission, file: Uint8Array) => fn({ kind: "theme", about: "A test.", maker: "Tester", file: file as Uint8Array<ArrayBuffer>, picture: null });
const verdict = (v: Awaited<ReturnType<typeof checkSubmission>>) => (v.ok ? { ok: true, name: v.name, sha256: v.sha256, facts: v.facts } : v);

describe("the server's checker matches the source", () => {
  it("has fixtures to run on", () => expect(files.length).toBeGreaterThan(100));
  it("gives the same verdict as src/submission-check.ts on every theme fixture", async () => {
    for (const f of files) {
      const zip = writeZip([{ name: "theme.json", data: new Uint8Array(readFileSync(f)) as Uint8Array<ArrayBuffer> }]);
      expect(verdict(await ask(built.checkSubmission, zip)), f).toEqual(verdict(await ask(checkSubmission, zip)));
    }
  }, 120_000);
});
