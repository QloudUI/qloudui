import { afterEach, expect, it, vi } from "vitest";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
afterEach(() => vi.unstubAllGlobals());

it("draws one picture of every shape first, then every frame of each loop once", async () => {
  type Ask = [pack: string, shape: string, px: number, t: number];
  const asked: Ask[] = [];
  vi.stubGlobal("OffscreenCanvas", class {});
  vi.stubGlobal("Worker", class { onmessage?: (e: object) => void; postMessage(m: Ask) { asked.push(m); setTimeout(() => this.onmessage?.({ data: { close() {} } })); } terminate() {} });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ clearRect() {}, drawImage() {} } as never);
  const { elsewhere, liven } = await import("./cursor-live");
  elsewhere(() => new Worker(""));
  const box = document.createElement("div"); box.innerHTML = '<canvas data-shape="arrow"></canvas><canvas data-shape="link"></canvas><canvas data-shape="pen"></canvas>';
  const stop = liven(box, "koi-pond"); // 36 frames a loop, and a pen holds still
  await vi.waitFor(() => expect(asked).toHaveLength(36 + 36 + 1));
  expect(asked.slice(0, 3).map(([, shape, , t]) => `${shape} ${Math.round(t * 36)}`).sort()).toEqual(["arrow 11", "link 11", "pen 0"]);
  expect(new Set(asked.map((a) => a.join(" "))).size).toBe(asked.length);
  stop();
});
