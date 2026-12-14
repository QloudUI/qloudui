import { memo, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Power, Search } from "lucide-react";
import { AppPic } from "./app-pic";
import { matches, moved } from "./launcher-window";
import { usePanelMotion } from "./motion";
import { savedDock } from "./my-apps";
import { inWindow, savedArea, savedParts, stage, startFrame } from "./part-windows";
import { panel, partOf } from "./shell-draw";
import { hour12Of, useLookLayer } from "./dock-look";
import { resolve, type StartComponent, type Theme } from "./schema/theme";

/*
 * The theme's Start panel on the real screen. The Start button on the theme's bar shows this window (src-tauri/src/launcher.rs,
 * press_start): every app on the PC with its own icon, your dock's apps first, found as you type. It looks like the preview's
 * panel (shell-draw.tsx, Start). Windows' own Start menu can't be restyled and still opens with the Windows key.
 */
const put = () => { invoke("hide_launcher").catch(() => {}); };
const chunk = (a: number[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

/** Where an arrow key goes from tile `at` (-1: none yet) in rows of tiles, the last row of a group often shorter. */
export function step(rows: number[][], at: number, key: string): number {
  const all = rows.flat().length;
  if (!all) return -1;
  if (at < 0) return 0;
  if (key === "ArrowRight" || key === "ArrowLeft") return Math.min(all - 1, Math.max(0, at + (key === "ArrowRight" ? 1 : -1)));
  let r = 0, first = 0;
  while (at >= first + rows[r].length) first += rows[r++].length;
  const col = at - first;
  if (key === "ArrowDown") return r + 1 < rows.length ? first + rows[r].length + Math.min(col, rows[r + 1].length - 1) : at;
  return r > 0 ? first - rows[r - 1].length + Math.min(col, rows[r - 1].length - 1) : at;
}

export function StartWindow() {
  const [t] = useState(savedParts), s = t && partOf(t, "start");
  const [names, setNames] = useState<string[] | null>(null), [err, setErr] = useState(""), [opened, setOpened] = useState(0);
  useEffect(() => {
    const read = () => invoke<string[]>("find_apps").then((n) => { setNames(n); setErr(""); }, (e) => { setNames((was) => was ?? []); setErr(`Your apps couldn't be read: ${String(e)}`); });
    read();
    // the button calls this as it shows the window: the page stays loaded, so it opens at once, fresh, and the list is read again behind it
    (window as { startReset?: () => void }).startReset = () => { setOpened((n) => n + 1); read(); };
    return () => { delete (window as { startReset?: () => void }).startReset; };
  }, []);
  if (!t || !s) return null;
  return (
    <div data-stage style={stage(t)} onPointerDown={(e) => { if (e.target === e.currentTarget) put(); }}>
      <Panel key={opened} t={t} s={s} names={names} err={err} />
    </div>
  );
}

function Panel({ t, s, names, err }: { t: Theme; s: StartComponent; names: string[] | null; err: string }) {
  const [q, setQ] = useState(""), [at, setAt] = useState(-1), [say, setSay] = useState(""), list = useRef<HTMLDivElement>(null), box = useRef<HTMLInputElement>(null);
  const n = s.props.columns, text = t.designTokens.color.text ?? "#ffffff", accent = resolve(t, s.style.accent), word = q.trim();
  const { groups, rows, flat } = useMemo(() => {
    const all = (names ?? []).map((_, i) => i);
    // the dock's apps by name: this window knows places in Windows' list, never paths
    const mine = (savedDock()?.components.find((c) => c.type === "dock")?.props.pinned ?? []).map((p) => (names ?? []).findIndex((x) => x.toLowerCase() === p.name.toLowerCase())).filter((i) => i >= 0);
    const groups = word ? [{ title: "Found", of: matches(names ?? [], word, 60) }] : [{ title: "On your dock", of: mine }, { title: "All apps", of: all }];
    const rows = groups.flatMap((g) => chunk(g.of, n));
    return { groups: groups.filter((g) => g.of.length), rows, flat: rows.flat() };
  }, [names, word, n]);
  const sel = word && at < 0 && flat.length ? 0 : Math.min(at, flat.length - 1);
  const go = (i: number) => { invoke("open_app", { i }).then(() => setSay(""), (e) => setSay(String(e))); };
  const frame = inWindow(startFrame(t, s, savedArea())), w = Number(frame.width);
  const size = Math.min(40, Math.floor((w - 36) / n) - 22); // as the preview sizes its tiles
  const L = useLookLayer("start", { accent, text, surface: resolve(t, s.style.background) }, undefined, hour12Of(t));
  // on the whole panel: a click on a heading takes the focus off the search, and typing goes on there
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); return put(); }
    if ((e.target as Element).closest("button") || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key.length === 1) box.current?.focus();
    const sideways = e.key === "ArrowLeft" || e.key === "ArrowRight";
    if (sideways && q && at < 0) return; // still in the words: the arrows move the cursor there until Down goes to the apps
    if (e.key.startsWith("Arrow")) { e.preventDefault(); const to = step(rows, sel, e.key); setAt(to); document.getElementById(`start-${to}`)?.scrollIntoView?.({ block: "nearest" }); }
    else if (e.key === "Enter" && sel >= 0) { e.preventDefault(); go(flat[sel]); }
  };
  let k = -1;
  return (
    <div ref={usePanelMotion(t)} data-part="start" role="dialog" aria-label="Start" onKeyDown={keys} style={{ ...panel(t, { ...s, frame }), boxShadow: `inset 0 0 0 1px ${text}24, 0 6px 18px rgba(0,0,0,.4)`, /* the window leaves 24 px for it */ ["--accent" as string]: accent, /* the focus rings, App.css */ boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 12, ...L.style }}>
      {L.layer}
      <label style={{ display: "flex", alignItems: "center", gap: 10, height: 40, flex: "none", padding: "0 14px", borderRadius: 99, background: `${text}0f`, boxShadow: `inset 0 0 0 1px ${text}1f` }}>
        <Search aria-hidden style={{ width: 16, height: 16, flex: "none", color: accent }} />
        <input ref={box} autoFocus value={q} placeholder="Search apps" aria-label="Search apps" role="combobox" aria-autocomplete="list" aria-expanded={flat.length > 0} aria-controls="start-apps"
          aria-activedescendant={sel >= 0 ? `start-${sel}` : undefined}
          onChange={(e) => { setQ(e.target.value); setAt(-1); setSay(""); if (list.current) list.current.scrollTop = 0; }}
          style={{ flex: 1, minWidth: 0, background: "none", border: 0, outline: "none", color: text, font: "inherit", fontSize: 14 }} />
      </label>
      <div ref={list} id="start-apps" role="listbox" aria-label="Apps" tabIndex={-1} style={{ flex: 1, minHeight: 0, overflowY: "auto", margin: "0 -8px", padding: "0 8px", scrollbarWidth: "thin", scrollbarColor: `${text}55 transparent` }}>
        {groups.map((g) => (
          <div key={g.title} role="group" aria-label={g.title} style={{ marginBottom: 14 }}>
            <div aria-hidden style={{ fontSize: 13, fontWeight: 600, opacity: 0.8, margin: "2px 4px 6px" }}>{g.title}</div>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: 2 }}>
              {g.of.map((i) => { k += 1; return <Tile key={i} k={k} i={i} name={names![i]} on={k === sel} size={size} text={text} accent={accent} go={go} point={setAt} />; })}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "none", paddingTop: 10, borderTop: `1px solid ${text}1a` }}>
        <p role="status" style={{ flex: 1, minWidth: 0, margin: 0, fontSize: 13, opacity: 0.8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {say || err || (names === null ? "Reading your apps…" : word && !flat.length ? `No app called "${word}"` : "")}
        </p>
        <button type="button" aria-label="Shut down or restart" title="Shut down or restart" onClick={() => { invoke("press_shell", { key: "power" }).catch((e) => setSay(String(e))); }}
          style={{ display: "grid", placeItems: "center", width: 32, height: 32, borderRadius: 8, background: `${text}0f`, border: 0, color: text, cursor: "pointer" }}><Power aria-hidden size={16} /></button>
      </div>
    </div>
  );
}

type TileProps = { k: number; i: number; name: string; on: boolean; size: number; text: string; accent: string; go: (i: number) => void; point: (k: number) => void };
/** memo, without the callbacks: pointing at one app draws two tiles again, not two hundred. */
const Tile = memo(function Tile({ k, i, name, on, size, text, accent, go, point }: TileProps) {
  return (
    <div id={`start-${k}`} role="option" aria-selected={on} title={name} onPointerMove={(e) => { if (moved(e)) point(k); }} onClick={() => go(i)}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "10px 4px 8px", borderRadius: 10, cursor: "pointer", background: on ? `${accent}33` : undefined, boxShadow: on ? `inset 0 0 0 1px ${accent}88` : undefined }}>
      <AppPic id={`app:${name}`} ask={() => invoke<ArrayBuffer>("found_icon", { name, size: 48 })} size={size}>
        <span aria-hidden style={{ width: size, height: size, borderRadius: size / 4, display: "grid", placeItems: "center", fontSize: size * 0.42, fontWeight: 600, background: `${text}24` }}>{[...name][0]?.toUpperCase()}</span>
      </AppPic>
      <span style={{ maxWidth: "100%", fontSize: 12, lineHeight: "15px", textAlign: "center", overflow: "hidden", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflowWrap: "anywhere" }}>{name}</span>
    </div>
  );
}, (a, b) => a.k === b.k && a.i === b.i && a.name === b.name && a.on === b.on);
