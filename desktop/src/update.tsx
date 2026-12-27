import { useEffect, useState } from "react";
import { Channel, invoke, isTauri } from "@tauri-apps/api/core";
import { Download } from "lucide-react";
import { isMac } from "./keys";
import { Qloudy } from "./qloudy";

const EVERY = 6 * 60 * 60 * 1000; // the app can stay open for days behind its icon by the clock

/** Says when a newer version of the app is out, and installs it on one click (src-tauri/src/update.rs). Never shown on the website. */
export function UpdateCard() {
  const [version, setVersion] = useState(""), [later, setLater] = useState(""), [at, setAt] = useState<number | null>(null), [bad, setBad] = useState<"" | "download" | "install">("");
  const busy = at !== null;
  useEffect(() => {
    if (!isTauri() || busy) return;
    const look = () => void invoke<string | null>("find_update").then((v) => setVersion(v ?? ""), () => {}); // offline, or GitHub is down: the next look finds it
    look();
    const t = setInterval(look, EVERY);
    return () => clearInterval(t);
  }, [busy]);
  const install = async () => {
    if (busy) return;
    setBad(""); setAt(0);
    const on = new Channel<number>();
    on.onmessage = setAt;
    try { await invoke("install_update", { on }); } catch (e) { // when it works, the app closes and opens again
      const late = String(e).startsWith("install");
      setBad(late ? "install" : "download"); setAt(null);
      if (late) import("./taskbar-window").then((m) => m.restoreBar()).catch(() => {}); // Windows had its own taskbar back by then
    }
  };
  if (!version || version === later) return null;
  // Look Guard and the "not being saved" warning use the same spot and matter more: they come first in the page, and hide this one
  return (
    <div role="status" data-update className="guard-in fixed inset-x-0 bottom-4 max-sm:bottom-[76px] z-30 mx-auto flex w-[min(640px,calc(100vw-2rem))] flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-line bg-surface px-4 py-3 text-body text-ink shadow-2xl backdrop-blur-xl [[data-look-guard]~&]:hidden [[data-not-saving]~&]:hidden">
      {busy || bad ? <Qloudy key={bad} is={bad ? "no" : "wait"} className="-my-1 size-11" /> : <Download size={16} aria-hidden className="shrink-0 text-accent" />}
      <p className="min-w-0 flex-1 basis-60">
        {at === 100 ? "Installing. QloudUI closes and opens again by itself."
          : busy ? <>Downloading QloudUI {version}. <span aria-hidden className="tabular-nums">{at}%</span></>
          : bad === "download" ? "The update didn't download. Check your connection and try again."
          : bad ? (isMac() ? "The update didn't install. Move QloudUI to your Applications folder, then try again." : "Windows didn't let the update install. Get the new version at qloudui.com.")
          : `QloudUI ${version} is ready. Your designs and settings stay.`}
      </p>
      <div className="flex gap-2">
        <button type="button" className="btn btn-primary" aria-disabled={busy} onClick={() => void install()}>{bad ? "Try again" : "Restart to update"}</button>
        {!busy && <button type="button" className="btn btn-secondary" onClick={() => { setLater(version); document.querySelector<HTMLElement>("main h1")?.focus(); }}>Later</button>}
      </div>
    </div>
  );
}
