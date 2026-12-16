// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { AllowHint } from "./apply-here";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it("says to choose Allow only when a Mac's Apply is slow, as it is while macOS waits for an answer", () => {
  vi.useFakeTimers();
  const at = document.createElement("div"), root = createRoot(at);
  act(() => root.render(<AllowHint />));
  expect(at.textContent).toBe("");
  act(() => { vi.advanceTimersByTime(3000); });
  expect(at.textContent).toContain("Choose Allow");
  act(() => root.unmount());
  vi.useRealTimers();
});
