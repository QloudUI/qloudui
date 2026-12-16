import { expect, it } from "vitest";

// a native command left out of build.rs or of every window's capabilities compiles, passes its mocks, and is refused in the real app
it("every native command is declared and allowed in a window", () => {
  const raw = import.meta.glob(["../src-tauri/build.rs", "../src-tauri/src/lib.rs", "../src-tauri/capabilities/*.json"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
  const names = [...raw["../src-tauri/src/lib.rs"].match(/generate_handler!\[([^\]]+)\]/)![1].matchAll(/(\w+)\s*(?:,|$)/g)].map((m) => m[1]);
  const declared = raw["../src-tauri/build.rs"], allowed = Object.entries(raw).filter(([p]) => p.endsWith(".json")).map(([, text]) => text).join("");
  expect(names.length).toBeGreaterThan(30);
  expect(names.filter((n) => !declared.includes(`"${n}"`) || !allowed.includes(`"allow-${n.replaceAll("_", "-")}"`))).toEqual([]);
});
