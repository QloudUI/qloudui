import { renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useSpin } from "./spin";

afterEach(() => vi.unstubAllGlobals());

it("draws a drag once a frame, however many pointer moves arrive in it", () => {
  const frames: FrameRequestCallback[] = [];
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => frames.push(f));
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const draw = vi.fn();
  const { result } = renderHook(() => useSpin({ rest: (a) => a, draw }));
  const ev = (x: number, t: number) => ({ clientX: x, timeStamp: t, button: 0, pointerId: 1, currentTarget: {} }) as never;
  result.current.hold.onPointerDown(ev(0, 0));
  for (let i = 1; i <= 8; i++) result.current.hold.onPointerMove(ev(10 + i * 5, i * 8)); // a 120 Hz touch screen, 8 moves
  expect(draw).not.toHaveBeenCalled();
  expect(frames).toHaveLength(1);
  frames.shift()!(16);
  expect(draw).toHaveBeenCalledTimes(1);
  expect(draw).toHaveBeenLastCalledWith(50); // the latest angle, not the first
});
