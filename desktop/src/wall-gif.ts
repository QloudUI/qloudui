import { gifOf } from "./gif";
import { COMMON, VERT } from "./live-scenes";
import { fxOf, fxScene } from "./live-fx";
import { shapeOf, type Shape } from "./wall-library";

/*
 * A moving library picture as a real GIF, drawn here: the same picture and the same shader as on screen (live-fx.ts), four seconds that
 * run into their own start, so it loops without a jump. The GIF is small on purpose: a 4K one would weigh hundreds of megabytes.
 */
const FRAMES = 40, OVER = 10, DELAY = 10; // ten frames a second; the last second melts into the first

const uniform = (gl: WebGLRenderingContext, p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);

/** Draws the moving layer at a moment, as large as the canvas. Throws when this computer can't (no WebGL, or a refused shader). */
export function layer(img: ImageBitmap, live: string, wide: number, high: number) {
  const cv = document.createElement("canvas"), fx = fxOf(live); cv.width = wide; cv.height = high;
  const gl = cv.getContext("webgl", { antialias: false, alpha: true, depth: false });
  if (!gl || !fx) throw new Error("no moving pictures here");
  const end = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, COMMON + fxScene(fx).frag]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { end(); throw new Error("the scene can't be drawn"); } // a browser keeps only a few of these open
  gl.useProgram(p); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.viewport(0, 0, wide, high); gl.uniform2f(uniform(gl, p, "R"), wide, high); gl.uniform2f(uniform(gl, p, "IR"), img.width, img.height); gl.uniform1i(uniform(gl, p, "I"), 0);
  return { cv, draw: (t: number) => { gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uniform(gl, p, "T"), t); gl.drawArrays(gl.TRIANGLES, 0, 3); }, end };
}

/** across: where the crop sits, 0 at the left edge of the picture to 1 at the right. */
export async function gifFor(whole: Blob, live: string, shape: Shape, across: number): Promise<Blob> {
  const { ratio, gif: high } = shapeOf(shape), img = await createImageBitmap(whole, { resizeWidth: 1920, resizeHeight: 1080, resizeQuality: "high" });
  const full = Math.round((high * img.width) / img.height), wide = Math.min(full, Math.round(high * ratio)), left = -Math.round((full - wide) * across);
  const c = document.createElement("canvas"), pen = c.getContext("2d", { willReadFrequently: true })!;
  c.width = wide; c.height = high;
  const breathe = () => new Promise<void>((ok) => setTimeout(ok)), frames: Uint8ClampedArray[] = [];
  let l: ReturnType<typeof layer> | undefined;
  try {
    l = layer(img, live, full, high);
    for (let i = 0; i < FRAMES + OVER; i++) {
      l.draw(40 + (i * DELAY) / 100); // from 40 s, as on screen: a scene needs a moment to spread out
      pen.drawImage(img, left, 0, full, high); pen.drawImage(l.cv, left, 0);
      const now = pen.getImageData(0, 0, wide, high).data;
      if (i < FRAMES) frames.push(now);
      else { const first = frames[i - FRAMES], k = (i - FRAMES) / OVER; for (let j = 0; j < now.length; j++) first[j] = now[j] + (first[j] - now[j]) * k; }
      await breathe();
    }
  } finally { l?.end(); img.close(); }
  return new Blob([await gifOf(frames, wide, high, DELAY, breathe) as BlobPart], { type: "image/gif" });
}
