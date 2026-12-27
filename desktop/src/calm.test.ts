import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { whenCalm } from "./calm";

beforeEach(() => { vi.useFakeTimers(); vi.advanceTimersByTime(5000); });
afterEach(() => { vi.useRealTimers(); });
const scroll = () => dispatchEvent(new Event("scroll"));

it("draws at once on a still page, one picture a frame", () => {
  const did: number[] = [];
  whenCalm(() => did.push(1)); whenCalm(() => did.push(2));
  vi.advanceTimersByTime(1); expect(did).toEqual([1]);
  vi.advanceTimersByTime(16); expect(did).toEqual([1, 2]);
});
it("waits while the page scrolls, but never for ever, and a card that is gone draws nothing", () => {
  const a = vi.fn(), gone = vi.fn();
  scroll(); whenCalm(a); whenCalm(gone)();
  for (let i = 0; i < 6; i++) { vi.advanceTimersByTime(100); scroll(); }
  expect(a).not.toHaveBeenCalled();
  vi.advanceTimersByTime(101); expect(a).toHaveBeenCalledTimes(1); // 700 ms is the longest wait
  vi.advanceTimersByTime(1000); expect(gone).not.toHaveBeenCalled();
});
