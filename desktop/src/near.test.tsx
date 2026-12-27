import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });
it("what is below the first screen comes right after it, a part at a time", async () => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.useFakeTimers();
  const { Later } = await import("./near");
  render(<><h1>First</h1><Later><p>Second</p></Later><Later><p>Third</p></Later></>);
  expect([screen.queryByText("First") !== null, screen.queryByText("Second"), screen.queryByText("Third")]).toEqual([true, null, null]);
  await act(() => vi.advanceTimersByTimeAsync(5));
  expect([screen.queryByText("Second") !== null, screen.queryByText("Third")]).toEqual([true, null]);
  await act(() => vi.advanceTimersByTimeAsync(40));
  expect(screen.queryByText("Third")).toBeTruthy();
});
