// The pictures of Qloudy Verse's templates (verse/templates/<id>.webp at 1280 x 720, and small/ at 640 x 360): the app's own preview, photographed
// in a Chrome without a window. Run it after a template was added or looks different, and after verse/things.json has it:
// node scripts/template-pictures.mjs [id ...] (from desktop, needs Google Chrome; CHROME says where it is when it isn't in the usual place).
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createServer } from "vite";

const OUT = "../verse/templates", ids = process.argv.length > 2 ? process.argv.slice(2) : JSON.parse(readFileSync("../verse/things.json", "utf8")).templates.map((t) => t.id);
const CHROME = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome");
mkdirSync(`${OUT}/small`, { recursive: true });
const server = await createServer({ logLevel: "warn", server: { port: 5199, strictPort: false } });
await server.listen();
const home = mkdtempSync(`${tmpdir()}/template-pictures-`), chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${home}`, "--no-first-run", "--hide-scrollbars", "about:blank"]);
try {
  const port = await new Promise((ok, no) => { let said = ""; chrome.on("error", no); chrome.stderr.on("data", (d) => { said += d; const m = /ws:\/\/[^:]+:(\d+)\//.exec(said); if (m) ok(m[1]); }); });
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"), ws = new WebSocket(tab.webSocketDebuggerUrl), waiting = new Map();
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = (m) => { const { id, result, error } = JSON.parse(m.data); if (!id) return; const [ok, no] = waiting.get(id); if (error) no(new Error(error.message)); else ok(result); };
  let n = 0;
  const ask = (method, params = {}) => new Promise((ok, no) => { waiting.set(++n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params })); });
  const run = async (expression) => { const r = await ask("Runtime.evaluate", { expression, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await ask("Page.enable");
  await ask("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await ask("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }); // a still wallpaper
  await ask("Emulation.setLocaleOverride", { locale: "en-GB" });
  await ask("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36", platform: "Win32" }); // the Windows look on any computer: on a Mac the preview draws Apple's menu bar
  // every picture at the same moment, so a new one fits the rest
  await ask("Page.addScriptToEvaluateOnNewDocument", { source: "{ const D = Date, t = +new D(2026, 11, 20, 10, 24); Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(t); } static now() { return t; } }; }" });
  await ask("Page.navigate", { url: `${server.resolvedUrls.local[0]}scripts/template-pictures.html` });
  for (const end = performance.now() + 120_000; !(await run("typeof show === 'function'").catch(() => false)); ) { if (performance.now() > end) throw new Error("the page didn't load"); await new Promise((ok) => setTimeout(ok, 300)); }
  for (const id of ids) {
    await run(`show(${JSON.stringify(id)})`);
    for (const [file, scale] of [[`${id}`, 1], [`small/${id}`, 0.5]]) writeFileSync(`${OUT}/${file}.webp`, Buffer.from((await ask("Page.captureScreenshot", { format: "webp", quality: 82, clip: { x: 0, y: 0, width: 1280, height: 720, scale } })).data, "base64"));
    console.log(id);
  }
  ws.close();
} finally {
  const gone = new Promise((ok) => chrome.once("exit", ok)); chrome.kill(); await Promise.race([gone, new Promise((ok) => setTimeout(ok, 3000))]);
  await server.close(); rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
