/* What scripts/cursor-pictures.mjs asks for: one cursor pack as a still picture, drawn by the pack's own code. Not part of the app. */
import "../src/fonts";
import { drawCursor, framesOf, packOf, type CursorShape, type PackId } from "../src/cursor-packs";

/** Where the five shapes stand that say what a pack is like: as on its page (cursors.css), the arrow largest. */
const AT: [CursorShape, x: number, y: number, size: number][] = [["arrow", 0.33, 0.5, 0.4], ["link", 0.65, 0.3, 0.24], ["busy", 0.6, 0.72, 0.19], ["text", 0.86, 0.33, 0.17], ["move", 0.82, 0.72, 0.17]];

(window as unknown as { show: (id: PackId) => string }).show = (id) => {
  const c = document.getElementById("c") as HTMLCanvasElement, g = c.getContext("2d")!, { width: w, height: h } = c, back = g.createLinearGradient(0, 0, w, h), t = Math.round(framesOf(id) * 0.3) / framesOf(id);
  packOf(id).back.forEach((colour, i) => back.addColorStop(i, colour));
  g.fillStyle = back; g.fillRect(0, 0, w, h);
  for (const [shape, x, y, size] of AT) {
    const px = Math.round(size * w), one = document.createElement("canvas"); one.width = one.height = px;
    drawCursor(one.getContext("2d") as CanvasRenderingContext2D, id, shape, px, t);
    g.drawImage(one, x * w - px / 2, y * h - px / 2);
  }
  // our name, small, as on every public picture
  g.font = "700 24px Nunito, sans-serif"; g.textBaseline = "middle";
  const name = "QloudUI", wide = g.measureText(name).width + 36;
  g.fillStyle = "rgb(255 255 255 / 0.9)"; g.beginPath(); g.roundRect(w - wide - 28, h - 72, wide, 44, 22); g.fill();
  g.fillStyle = "#0b1b3a"; g.fillText(name, w - wide - 10, h - 49);
  return c.toDataURL("image/jpeg", 0.86).split(",")[1];
};
