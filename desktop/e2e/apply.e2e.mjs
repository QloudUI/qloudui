// End-to-end test of the real app on a Windows machine: launch, first screen, Apply, read Windows back, Undo, quit.
// Drives the built app through tauri-driver (WebDriver). Run by .github/workflows/desktop-e2e.yml; never on a dev PC,
// because it changes the real wallpaper and light or dark. Plain fetch against the W3C WebDriver protocol: no extra packages.
//   env: APP (path to the exe), SAVE_DIR (screenshots), NATIVE_DRIVER (msedgedriver.exe, optional if on PATH)
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const APP = resolve(process.env.APP ?? "src-tauri/target/debug/crackedui-desktop.exe");
const OUT = resolve(process.env.SAVE_DIR ?? "e2e/out");
const BASE = "http://127.0.0.1:4444";
mkdirSync(OUT, { recursive: true });

const ps = (what) => {
  const r = spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", resolve(here, "system.ps1"), what], { encoding: "utf8" });
  assert.equal(r.status, 0, `system.ps1 ${what} failed: ${r.stderr}`);
  return JSON.parse(r.stdout);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (what, fn, ms = 30000) => {
  const end = Date.now() + ms; let last;
  while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch (e) { last = e; } await sleep(250); }
  throw new Error(`Timed out waiting for ${what}${last ? `: ${last.message}` : ""}`);
};

const driverArgs = process.env.NATIVE_DRIVER ? ["--native-driver", process.env.NATIVE_DRIVER] : [];
const driver = spawn(process.env.TAURI_DRIVER ?? "tauri-driver", driverArgs, { stdio: ["ignore", "inherit", "inherit"] });
let session;
const wd = async (method, path, body) => {
  const res = await fetch(`${BASE}${path}`, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json();
  if (!res.ok) throw new Error(`${method} ${path}: ${JSON.stringify(json.value)}`);
  return json.value;
};
const run = (script, ...args) => wd("POST", `/session/${session}/execute/sync`, { script, args });
const shot = async (name) => writeFileSync(resolve(OUT, `${name}.png`), Buffer.from(await wd("GET", `/session/${session}/screenshot`), "base64"));
const note = (m) => console.log(`\n== ${m}`);

let failed = false, quit = false;
try {
  await until("tauri-driver", () => fetch(`${BASE}/status`).then((r) => r.ok), 30000);
  session = (await wd("POST", "/session", { capabilities: { alwaysMatch: { browserName: "wry", "tauri:options": { application: APP } } } })).sessionId;

  note("1. first launch shows the dashboard");
  await until("the dashboard", () => run("return location.hash.includes('/dashboard') && !!document.querySelector('main')"), 60000);
  await shot("1-first-launch");
  // skip the welcome card so the template picker is on the page (the flag is first-visit.ts' WELCOME_FLAG)
  await run("localStorage.setItem('crackedui.welcome','done'); location.reload();");
  await until("the template picker", () => run("return document.querySelectorAll('input[name=\"dash-template\"]').length > 1"));

  const before = ps("state");
  console.log("before:", before);

  note("2. pick a template, then Apply");
  const picked = await run("const r=[...document.querySelectorAll('input[name=\"dash-template\"]')].find(i=>!i.checked); r.click(); return r.value;");
  await until("the template to be chosen", () => run("return document.querySelector('input[name=\"dash-template\"]:checked')?.value", picked).then((v) => v === picked));
  await run("location.hash = '#/apply'");
  await until("the Apply button", () => run("const b=document.querySelector('[data-apply-main]'); return !!b && !b.disabled"));
  await shot("2-before-apply");
  await run("document.querySelector('[data-apply-main]').click()");
  // a runner's desktop is usually empty, but if the "Keep your desktop icons?" question shows, answer "Keep them"
  const said = await until("the Apply result", () => run(`
    const keep=[...document.querySelectorAll('[role=alertdialog] button')].find(b=>b.textContent.trim()==='Keep them'); if(keep) keep.click();
    const s=[...document.querySelectorAll('main [role=status]')].map(e=>e.textContent.trim()).find(t=>/^Applied |didn't take the theme/.test(t)); return s||''`), 90000);
  await shot("3-after-apply");
  console.log("app said:", said);
  assert.match(said, /^Applied /, "Apply did not report success");

  note("3. Windows itself changed");
  await sleep(1500); // Windows writes the wallpaper and broadcasts the colour change a moment after the call returns
  const after = ps("state");
  console.log("after:", after);
  assert.notEqual(after.spiWallpaper, before.spiWallpaper, "SystemParametersInfo still reports the old wallpaper");
  assert.notEqual(after.regWallpaper, before.regWallpaper, "the WallPaper registry value did not change");
  const flipped = after.appsLight !== before.appsLight || after.systemLight !== before.systemLight;
  // the first template may already match the runner's mode: that is a warning, not a failure (the wallpaper check above is the hard one)
  if (!flipped) console.warn("::warning::light or dark was already what this template wants, so it did not change; set the runner opposite to test it");

  note("4. Put my old look back");
  await run("location.hash = '#/apply'");
  await until("the undo button", () => run("return [...document.querySelectorAll('main button')].some(b=>b.textContent.trim()==='Put my old look back' && !b.disabled)"));
  await run("[...document.querySelectorAll('main button')].find(b=>b.textContent.trim()==='Put my old look back').click()");
  await until("the old look to be back", () => ps("state").spiWallpaper === before.spiWallpaper, 60000);
  const restored = ps("state");
  console.log("restored:", restored);
  assert.equal(restored.spiWallpaper, before.spiWallpaper, "wallpaper was not restored");
  assert.equal(restored.regWallpaper, before.regWallpaper, "WallPaper registry value was not restored");
  assert.equal(restored.appsLight, before.appsLight, "apps light/dark was not restored");
  assert.equal(restored.systemLight, before.systemLight, "system light/dark was not restored");
  await shot("4-after-undo");

  note("5. quit gives the taskbar back");
  // with nothing of the theme left up, closing the main window quits the app (lib.rs on_window_event -> quit -> taskbar::close)
  await wd("DELETE", `/session/${session}`); quit = true;
  await until("the taskbar", () => ps("tray").visible, 20000);
  console.log("PASS");
} catch (e) {
  failed = true;
  console.error("FAIL:", e.stack ?? e);
  if (session && !quit) await shot("failure").catch(() => {});
} finally {
  driver.kill();
  // never leave the app or its hidden taskbar behind on the runner
  spawnSync("taskkill", ["/F", "/IM", "crackedui-desktop.exe"]);
}
process.exit(failed ? 1 : 0);
