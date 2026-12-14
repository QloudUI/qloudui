import { afterEach, expect, it, vi } from "vitest";
import { restWhileAway } from "./away";
const { readFileSync } = await import(/* @vite-ignore */ ["node", "fs"].join(":"));

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const css = readFileSync("src/App.css", "utf8") as string;
const away = () => document.documentElement.classList.contains("away");

it("the small loops rest while another app is in front, also when the app starts behind one", () => {
  vi.spyOn(document, "hasFocus").mockReturnValue(false);
  restWhileAway();
  expect(away()).toBe(false); // on the website the page may simply not have been clicked yet
  window.dispatchEvent(new Event("blur")); expect(away()).toBe(true);
  window.dispatchEvent(new Event("focus")); expect(away()).toBe(false);
  vi.stubGlobal("isTauri", true);
  restWhileAway(); expect(away()).toBe(true);
});

it("every endless loop in App.css is on the resting list", () => {
  const rest = css.match(/\.away :is\(([^{]*)\) \{ animation-play-state: paused !important; \}/)![1];
  const loops = [...css.matchAll(/([^{}\n]+)\{ animation: [^;}]*infinite/g)].map((m) => m[1].trim().split(/[ .:]/).filter(Boolean).pop()!);
  expect(loops.length).toBeGreaterThan(4);
  for (const l of loops) expect(rest, l).toContain(l);
});
