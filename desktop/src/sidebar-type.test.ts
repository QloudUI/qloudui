import { describe, expect, it } from "vitest";
import app from "./App.tsx?raw";

describe("the sidebar's text keeps the app's 12 px floor", () => {
  it("no size under 12 px in App.tsx (section headings, counts, Ctrl K, the folded Menu label)", () => {
    const sizes = [...app.matchAll(/text-(?:\[(\d+(?:\.\d+)?)px\]|(caption|body|label|title|heading)\b)/g)].map((m) => m[1] ? +m[1] : ({ caption: 12, body: 13, label: 14, title: 15, heading: 22 } as Record<string, number>)[m[2]]);
    expect(sizes.length).toBeGreaterThan(5);
    expect(sizes.filter((n) => n < 12)).toEqual([]);
  });
});
