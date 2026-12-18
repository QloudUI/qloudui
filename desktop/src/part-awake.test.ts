import { expect, it, vi } from "vitest";

const heard = vi.hoisted(() => ({} as Record<string, (e: { payload: boolean }) => void>));
vi.mock("@tauri-apps/api/window", () => ({ getCurrentWindow: () => ({ listen: async (n: string, cb: (e: { payload: boolean }) => void) => { heard[n] = cb; return () => {}; } }) }));

const { partAwake } = await import("./part-awake");

it("a part's page asks nothing while the native side has its window put away, and asks again once it's back", () => {
  expect(partAwake()).toBe(true); // on the screen until told otherwise
  heard["part-awake"]({ payload: false });
  expect(partAwake()).toBe(false);
  heard["part-awake"]({ payload: true });
  expect(partAwake()).toBe(true);
});
