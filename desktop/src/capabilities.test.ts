import { describe, expect, it } from "vitest";

// A window's page calls the app's own commands, and src-tauri/capabilities says which window may call which. A missing line there
// fails silently: the reading just never shows. So what each part of the screen asks for is checked against its file.
const files = import.meta.glob<{ windows: string[]; permissions: string[] }>("../src-tauri/capabilities/*.json", { eager: true, import: "default" });
const may = (window: string) => Object.values(files).filter((f) => f.windows.includes(window)).flatMap((f) => f.permissions);

describe("what each window may ask the computer", () => {
  it.each(["taskbar", "dock", "desk"])("lets the %s read how busy the PC is, which its looks can show", (w) => expect(may(w)).toContain("allow-pc-stats"));
  it("keeps changing the look of the PC to the main window", () => {
    for (const w of ["taskbar", "dock", "desk", "island", "launcher", "start", "preview"]) expect(may(w).filter((p) => /look|lock|session|opened|autostart|update/.test(p))).toEqual([]);
  });
});
