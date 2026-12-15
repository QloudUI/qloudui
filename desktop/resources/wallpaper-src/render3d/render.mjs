// node render.mjs <scene[:LIGHT]> <out.png> [width] [passes] [exposure] [x0,y0,x1,y1 from the bottom left, to test a patch]   Renders a scene of ours with headless Chrome on this PC's graphics chip.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const [what, out, w = "960", passes = "4", exposure = "0.8", patch] = process.argv.slice(2), [scene, light] = what.split(":"), here = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "qloud-render-")), W = +w, H = Math.round(W * 9 / 16), t0 = Date.now();
const chrome = spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--no-first-run", "--disable-background-timer-throttling", "--disable-gpu-watchdog", pathToFileURL(join(here, "render.html")).href]);
try {
  const ws = await new Promise((ok, no) => { chrome.stderr.on("data", (d) => { const m = /ws:\/\/\S+/.exec(d); if (m) ok(m[0]); }); chrome.on("exit", () => no(new Error("Chrome closed"))); });
  let page;
  for (let i = 0; i < 40 && !page; i++) { page = (await (await fetch(`http://${new URL(ws).host}/json`)).json()).find((p) => p.url.includes("render.html")); if (!page) await new Promise((r) => setTimeout(r, 250)); }
  const s = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => s.addEventListener("open", r));
  let n = 0; const waits = new Map();
  s.addEventListener("message", (e) => { const m = JSON.parse(e.data); waits.get(m.id)?.(m); });
  const run = (expression) => new Promise((ok) => { waits.set(++n, ok); s.send(JSON.stringify({ id: n, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } })); });
  const tick = setInterval(async () => console.log(`${Math.round((Date.now() - t0) / 1000)}s ${Math.round(((await run("window.progress||0")).result?.result?.value ?? 0) * 100)}%`), 30000);
  const r = await run(`go(${JSON.stringify((light ? `#define ${light}\n` : "") + readFileSync(join(here, `${scene}.frag`), "utf8"))},${W},${H},${+passes},${+exposure},${W > 2000 ? 96 : 120}${patch ? `,[${patch.split(",").map(Number)}]` : ""})`);
  clearInterval(tick);
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description);
  writeFileSync(out, Buffer.from(r.result.result.value.png, "base64"));
  console.log(out, `${W}x${H}`, r.result.result.value.gpu, `${((Date.now() - t0) / 1000).toFixed(0)}s`);
  s.close();
} finally { chrome.kill(); setTimeout(() => { try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* Windows may hold a file a moment longer */ } }, 800); }
