import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { usePicturesOf } from "./apply-here";
import { usePictures } from "./pictures";
import { TEMPLATES } from "./schema/theme";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
URL.createObjectURL ||= (() => "blob:opened") as never;
URL.revokeObjectURL ||= () => {};

it("shows an opened design's own picture while its page is open, and forgets it after", () => {
  const sha = "a".repeat(64), files = [{ asset: { ...TEMPLATES[0].assets[0], sha256: sha }, bytes: new Uint8Array([1]) }];
  const { unmount } = renderHook(() => usePicturesOf(files));
  expect(usePictures.getState().urls[sha]).toMatch(/^blob:/);
  unmount();
  expect(usePictures.getState().urls[sha]).toBeUndefined();
});
