import { layer } from "./wall-gif";
import { mp4Of, type Piece } from "./mp4";
import { shapeOf, type Shape } from "./wall-library";

/*
 * A live library picture as a 4K video, made in the browser from the full picture and the same shader as on screen: eight seconds that
 * run into their own start. Made picture by picture, not recorded while it plays, so a slow computer takes longer and still gets every frame.
 */
const FPS = 30, FRAMES = 240, OVER = 30, HIGH = 2160; // the first second melts out of what comes after the last
/** How large the video is in this shape: 4K's height, and an even number of pixels wide, as video needs. */
export const videoSize = (shape: Shape): [number, number] => [2 * Math.round((HIGH * shapeOf(shape).ratio) / 2), HIGH];
export const NO_VIDEO = "no 4K video here";

export async function videoFor(whole: Blob, live: string, shape: Shape, across: number, tell: (part: number) => void = () => {}): Promise<Blob> {
  const [wide, high] = videoSize(shape);
  const how: VideoEncoderConfig = { codec: "avc1.640033", width: wide, height: high, framerate: FPS, bitrate: Math.round((24e6 * wide) / 3840), bitrateMode: "variable", latencyMode: "quality", avc: { format: "avc" } };
  if (typeof VideoEncoder !== "function" || !(await VideoEncoder.isConfigSupported(how)).supported) throw new Error(NO_VIDEO);
  const img = await createImageBitmap(whole), full = Math.round((high * img.width) / img.height), left = -Math.round((full - wide) * across);
  const canvas = () => { const c = document.createElement("canvas"); c.width = wide; c.height = high; return c; };
  const c = canvas(), over = canvas(), pen = c.getContext("2d")!, pen2 = over.getContext("2d")!, pieces: Piece[] = [];
  let l: ReturnType<typeof layer> | undefined, avcC: Uint8Array | undefined, broke: unknown;
  const enc = new VideoEncoder({
    output: (x, meta) => {
      const d = meta?.decoderConfig?.description;
      if (d) avcC = d instanceof ArrayBuffer ? new Uint8Array(d.slice(0)) : new Uint8Array((d as ArrayBufferView).buffer, (d as ArrayBufferView).byteOffset, d.byteLength).slice();
      const data = new Uint8Array(x.byteLength); x.copyTo(data); pieces.push({ data, key: x.type === "key" });
    },
    error: (e) => { broke = e; },
  });
  try {
    l = layer(img, live, full, high); enc.configure(how);
    const one = (to: CanvasRenderingContext2D, i: number) => { l!.draw(40 + i / FPS); to.drawImage(img, left, 0, full, high); to.drawImage(l!.cv, left, 0); }; // from 40 s, as on screen
    for (let i = 0; i < FRAMES && !broke; i++) {
      one(pen, i);
      if (i < OVER) { one(pen2, i + FRAMES); pen.globalAlpha = 1 - i / OVER; pen.drawImage(over, 0, 0); pen.globalAlpha = 1; }
      const f = new VideoFrame(c, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      enc.encode(f, { keyFrame: i % 60 === 0 }); f.close();
      while (enc.encodeQueueSize > 4 && !broke) await new Promise((ok) => setTimeout(ok, 4)); // a 4K picture is 33 MB: never more than a few waiting
      if (i % 6 === 0) { tell(i / FRAMES); await new Promise((ok) => setTimeout(ok)); }
    }
    if (broke) throw broke;
    await enc.flush();
    if (broke || !avcC || pieces.length !== FRAMES) throw broke ?? new Error("the video came out short");
    return new Blob([mp4Of(pieces, wide, high, FPS, avcC)], { type: "video/mp4" });
  } finally { l?.end(); img.close(); if (enc.state !== "closed") enc.close(); }
}
