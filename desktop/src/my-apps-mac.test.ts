import { beforeEach, describe, expect, it, vi } from "vitest";

const tauri = vi.hoisted(() => ({ pins: [] as unknown[] }));
vi.mock("@tauri-apps/api/core", () => ({ isTauri: () => true, invoke: vi.fn(async (cmd: string) => (cmd === "taskbar_pins" ? tauri.pins : null)) }));
beforeEach(() => localStorage.clear());

describe("the apps in a Mac's own Dock", () => {
  it("come through as pins, in order, and a path that isn't an .app is dropped", async () => {
    tauri.pins = [
      { name: "Mail", path: "/System/Applications/Mail.app" }, { name: "Safari", path: "/System/Volumes/Preboot/Cryptexes/App/System/Applications/Safari.app" },
      { name: "Sneaky", path: "/Applications/Safari.app/Contents/MacOS/Safari" }, { name: "Up", path: "/Applications/../etc/x.app" }, { name: "Relative", path: "Notes.app" },
    ];
    const { readMyApps } = await import("./my-apps");
    expect((await readMyApps()).bar.map((p) => p.name)).toEqual(["Mail", "Safari"]);
  });
});
