// A picture of every cursor pack (verse/cursors/<pack>-cursor.jpg, 1200 x 750), for its page in Qloudy Verse, shared links and picture search: on the
// page itself the pack is drawn by a script, which none of those can see. Run it after a pack was added or looks different:
// node scripts/cursor-pictures.mjs [pack ...] (from desktop, needs Google Chrome; CHROME says where it is when it isn't in the usual place).
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createServer } from "vite";

const OUT = "../verse/cursors", ids = process.argv.length > 2 ? process.argv.slice(2) : Object.values(JSON.parse(readFileSync("../verse/things.json", "utf8")).things).flatMap((t) => t.pack ?? []);
const CHROME = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome");
mkdirSync(OUT, { recursive: true });
const server = await createServer({ logLevel: "warn", server: { port: 5198, strictPort: false } });
await server.listen();
const home = mkdtempSync(`${tmpdir()}/cursor-pictures-`), chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${home}`, "--no-first-run", "--hide-scrollbars", "about:blank"]);
try {
  const port = await new Promise((ok, no) => { let said = ""; chrome.on("error", no); chrome.stderr.on("data", (d) => { said += d; const m = /ws:\/\/[^:]+:(\d+)\//.exec(said); if (m) ok(m[1]); }); });
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"), ws = new WebSocket(tab.webSocketDebuggerUrl), waiting = new Map();
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = (m) => { const { id, result, error } = JSON.parse(m.data); if (!id) return; const [ok, no] = waiting.get(id); if (error) no(new Error(error.message)); else ok(result); };
  let n = 0;
  const ask = (method, params = {}) => new Promise((ok, no) => { waiting.set(++n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params })); });
  const run = async (expression) => { const r = await ask("Runtime.evaluate", { expression, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await ask("Page.enable");
  await ask("Page.navigate", { url: `${server.resolvedUrls.local[0]}scripts/cursor-pictures.html` });
  for (const end = performance.now() + 60_000; !(await run("typeof show === 'function'").catch(() => false)); ) { if (performance.now() > end) throw new Error("the page didn't load"); await new Promise((ok) => setTimeout(ok, 300)); }
  await run("document.fonts.load('700 24px Nunito').then(() => 1)");
  for (const id of ids) writeFileSync(`${OUT}/${id}-cursor.jpg`, Buffer.from(await run(`show(${JSON.stringify(id)})`), "base64"));
  console.log(`${ids.length} pictures`);
  ws.close();
} finally {
  const gone = new Promise((ok) => chrome.once("exit", ok)); chrome.kill(); await Promise.race([gone, new Promise((ok) => setTimeout(ok, 3000))]);
  await server.close(); rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
