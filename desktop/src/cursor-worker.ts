import { drawCursor, type CursorShape, type PackId } from "./cursor-art";
import { MEMORY } from "./cursor-kit";

/* Draws cursor frames on a thread of its own, so a page full of packs stays smooth meanwhile (cursor-live.ts asks, and gets them back in order). */
self.onmessage = ({ data: [pack, shape, px, t] }: MessageEvent<[PackId, CursorShape, number, number]>) => {
  const c = new OffscreenCanvas(px, px); drawCursor(c.getContext("2d", MEMORY) as unknown as CanvasRenderingContext2D, pack, shape, px, t, Math.max(96, px));
  const pic = c.transferToImageBitmap(); self.postMessage(pic, { transfer: [pic] });
};
