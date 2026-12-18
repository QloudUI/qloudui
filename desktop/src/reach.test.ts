import { describe, expect, it } from "vitest";
// @ts-ignore no @types/node in this project; vitest runs in Node
import { readFileSync } from "node:fs";
import { reach } from "./reach";
import { checkTheme, TEMPLATES, type Theme } from "./schema/theme";

const every = (() => { const r = checkTheme(JSON.parse(readFileSync("resources/theme-fixtures/valid/format-8-every-part.json", "utf8"))); if (!r.ok) throw new Error("fixture"); return r.theme; })();
const clone = (t: Theme) => structuredClone(t);

describe("what reaches the screen", () => {
  it("names every preview-only part of a theme with all parts, on Windows and on a Mac", () => {
    const w = reach(every, "windows"), m = reach(every, "mac");
    for (const n of ["Cursor", "Sounds", "Desktop shortcuts", "Quick settings", "Notification panel", "Window layout"]) expect(w.previewOnly).toContain(n);
    expect(w.onScreen).toContain("Dock");
    expect(m.previewOnly).toContain("Start panel");
    expect(w.onScreen).toContain("Start panel");
    expect(m.say).toMatch(/Preview only, not put on your Mac/);
  });
  it("says nothing is preview-only for a plain template", () => {
    const r = reach(TEMPLATES[0], "windows");
    expect(r.previewOnly).toEqual([]);
    expect(r.say).toMatch(/^Reaches your PC/);
  });
  it("warns about a platform the theme was not made for, and about Windows-only parts on a Mac claim", () => {
    const t = clone(every);
    t.compatibility.platforms = ["macos"];
    expect(reach(t, "windows").notes.join(" ")).toMatch(/made it for Mac/);
    expect(reach(t, "mac").notes.join(" ")).toMatch(/only show on Windows/);
  });
  it("warns when the app is older than the runtime the theme asks for", () => {
    const t = clone(TEMPLATES[0]);
    t.compatibility.minimumRuntimeVersion = "9.0.0";
    expect(reach(t, "windows", "0.1.4").notes.join(" ")).toMatch(/9\.0\.0 or newer. This is 0\.1\.4/);
    expect(reach(t, "windows", "9.0.0").notes).toEqual([]);
  });
});
