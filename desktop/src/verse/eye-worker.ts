import * as ort from "onnxruntime-web/wasm";
import engine from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { SIZE, unit } from "./eye";

/* The model behind picture search, on a thread of its own: it takes a moment, and the page stays smooth meanwhile (look.ts asks, one at a time). */
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = { wasm: engine };
const model = fetch("/verse/eye.onnx").then(async (r) => { if (!r.ok) throw new Error(String(r.status)); return ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer())); });
self.onmessage = async ({ data }: MessageEvent<Float32Array>) => {
  try { postMessage(unit((await (await model).run({ pixel_values: new ort.Tensor("float32", data, [1, 3, SIZE, SIZE]) })).image_embeds.data as Float32Array)); } catch (e) { postMessage(String(e)); }
};
