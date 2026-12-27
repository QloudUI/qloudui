import { beforeEach, expect, it, vi } from "vitest";

// the picture's pixels are played here: jsdom paints nothing
let px: ImageData | null = null, meanwhile = () => {};
vi.mock("./dock-fit", async (real) => ({ ...(await real<object>()), screenPixels: async () => { meanwhile(); return px; } }));
import { wallOf } from "./frame";
import { readsWell } from "./reads-well";
import { templateById, useDraft } from "./theme-state";

const flat = (c: number) => { const data = new Uint8ClampedArray(128 * 72 * 4).fill(255); for (let i = 0; i < data.length; i += 4) data.fill(c, i, i + 3); return { data, width: 128, height: 72, colorSpace: "srgb" } as ImageData; };
const clock = () => useDraft.getState().draft.components.find((c) => c.type === "clock")!.style.color;
const start = () => structuredClone(useDraft.getState().draft), steps = () => useDraft.getState().past.length, yes = () => true;
const newWall = () => useDraft.getState().edit((d) => { wallOf(d)!.sha256 = "ab".repeat(32); });
beforeEach(() => {
  px = flat(250); meanwhile = () => {};
  const t = structuredClone(templateById("midnight-city")!); t.components.find((c) => c.type === "clock")!.style.color = "#ffffff";
  useDraft.getState().edit((d) => { for (const k of Object.keys(d)) delete (d as Record<string, unknown>)[k]; Object.assign(d, t); });
});

it("fixes a white clock on a white wallpaper Qloudy just made, says so, and adds no undo step", async () => {
  const before = start(); newWall(); const had = steps();
  expect(await readsWell(before, yes)).toMatch(/^ So it reads well on this wallpaper: .*made the clock easier to read/);
  expect(clock()).not.toBe("#ffffff"); expect(steps()).toBe(had);
});
it("leaves everything alone when the wallpaper stayed, no picture can be measured, you stopped it, or you changed something meanwhile", async () => {
  expect(await readsWell(start(), yes)).toBe("");
  const before = start(); newWall(); px = null;
  expect(await readsWell(before, yes)).toBe("");
  px = flat(250);
  expect(await readsWell(before, () => false)).toBe("");
  meanwhile = () => useDraft.getState().edit((d) => { d.metadata.name = "Mine"; });
  expect(await readsWell(before, yes)).toBe(""); expect(clock()).toBe("#ffffff"); expect(useDraft.getState().draft.metadata.name).toBe("Mine");
});
