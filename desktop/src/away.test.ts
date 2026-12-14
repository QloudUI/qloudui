import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AWAKE, isAway, REST_MS, restWhileAway } from "./away";
const { readFileSync } = await import(/* @vite-ignore */ ["node", "fs"].join(":"));
const css = readFileSync("src/App.css", "utf8") as string;

const added: [string, EventListenerOrEventListenerObject][] = [];
const on = (e: string) => window.dispatchEvent(new Event(e));
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  const add = window.addEventListener.bind(window);
  vi.stubGlobal("addEventListener", (k: string, f: EventListener, o?: AddEventListenerOptions) => { added.push([k, f]); add(k, f, o); });
});
afterEach(() => {
  added.splice(0).forEach(([k, f]) => { window.removeEventListener(k, f); window.removeEventListener(k, f, true); });
  vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); document.documentElement.classList.remove("away");
});

it("rests while another app is in front, and wakes when you come back", () => {
  vi.spyOn(document, "hasFocus").mockReturnValue(false);
  restWhileAway();
  expect(isAway()).toBe(false); // on the website the page may simply not have been clicked yet
  on("blur"); expect(isAway()).toBe(true);
  on("pointermove"); expect(isAway()).toBe(true); // the mouse only passes over it
  on("focus"); expect(isAway()).toBe(false);
});

it("in the app, started behind another window, it rests from the start", () => {
  vi.spyOn(document, "hasFocus").mockReturnValue(false);
  vi.stubGlobal("isTauri", true);
  restWhileAway(); expect(isAway()).toBe(true);
});

it("rests after a minute without a touch, and the first move wakes it", () => {
  const woke = vi.fn(); window.addEventListener(AWAKE, woke);
  restWhileAway();
  vi.advanceTimersByTime(REST_MS - 1000); on("pointermove");
  vi.advanceTimersByTime(REST_MS - 1000); expect(isAway()).toBe(false); // counted from the last move
  vi.advanceTimersByTime(1000); expect(isAway()).toBe(true);
  on("keydown"); expect(isAway()).toBe(false);
  expect(woke).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(REST_MS); expect(isAway()).toBe(true); // and it rests again
  window.removeEventListener(AWAKE, woke);
});

it("scrolling counts as a touch, also by the scrollbar, which sends no pointer events", () => {
  restWhileAway();
  vi.advanceTimersByTime(REST_MS); expect(isAway()).toBe(true);
  document.body.dispatchEvent(new Event("scroll")); expect(isAway()).toBe(false); // an inner list's scroll doesn't bubble
});

it("a tab you come back to wakes, even when the click went to the browser and not the page", () => {
  restWhileAway();
  on("blur"); vi.advanceTimersByTime(REST_MS); expect(isAway()).toBe(true);
  document.dispatchEvent(new Event("visibilitychange")); expect(isAway()).toBe(false);
});

it("every endless loop in App.css is on the resting list", () => {
  const rest = css.match(/\.away :is\(([^{]*)\) \{ animation-play-state: paused !important; \}/)![1];
  const loops = [...css.matchAll(/([^{}\n]+)\{ animation: [^;}]*infinite/g)].map((m) => m[1].trim().split(/[ .:]/).filter(Boolean).pop()!);
  expect(loops.length).toBeGreaterThan(4);
  for (const l of loops) expect(rest, l).toContain(l);
});
