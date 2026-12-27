import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight, RotateCcw } from "lucide-react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { byId } from "./modules";
import { offerApp } from "./get-app";
import { Card, Header } from "./pages";
import { Row, Segmented, Switch } from "./preview";
import { useDraft } from "./theme-state";
import { useWallUrl } from "./pictures";
import { resolve } from "./schema/theme";
import { themeAccent } from "./shell-draw";
import "./pc-page.css";

/** Windows' own switches, as src-tauri/src/pc.rs names them, each with what Windows does out of the box. */
const USUAL = { "windows-light": 1, "apps-light": 1, glass: 1, "bar-colour": 0, "title-colour": 0, centre: 1, "task-view": 1, seconds: 0, names: 0, motion: 1 };
type Id = keyof typeof USUAL;
const MODES: Id[] = ["windows-light", "apps-light"]; // a theme sets these too and keeps the old ones, so they are left out of "back" (pc.rs)
type Values = Record<Id, number>;
type Set1 = [Id, number];
const BACK = "The switches are back as they were. Light or dark stays as you picked it.";

/** The switches as Windows has them, read again when you come back from Settings. On the website they only move the drawing. */
function usePc() {
  const [v, setV] = useState<Values>(USUAL), [changed, setChanged] = useState(false), [said, setSaid] = useState("");
  const read = useCallback(async () => {
    if (!isTauri()) return;
    const now = await invoke<{ id: Id; value: number; changed: boolean }[]>("pc_look");
    setV({ ...USUAL, ...Object.fromEntries(now.map((s) => [s.id, s.value])) });
    setChanged(now.some((s) => s.changed));
  }, []);
  useEffect(() => {
    const again = () => { read().catch(() => setSaid("Windows didn't say how these are set. Close this page and open it again.")); };
    again();
    addEventListener("focus", again);
    return () => removeEventListener("focus", again);
  }, [read]);
  // one at a time, in the order they were pressed; Windows is read, and the last word said, once the last one is through
  const line = useRef(Promise.resolve()), waiting = useRef(0), failed = useRef("");
  const run = (what: () => Promise<unknown>, done = "") => {
    if (!waiting.current++) { failed.current = ""; setSaid(""); }
    line.current = line.current.then(async () => {
      try { await what(); } catch (e) { failed.current = `${String(e)}.`; }
      if (--waiting.current) return;
      await read().catch(() => {});
      setSaid(failed.current || done);
    });
  };
  const set = (...all: Set1[]) => {
    setV((x) => ({ ...x, ...Object.fromEntries(all) })); // the drawing answers at once; Windows takes a moment
    if (!isTauri()) { setSaid(""); return setChanged((c) => c || all.some(([id]) => !MODES.includes(id))); }
    run(async () => { for (const [id, value] of all) await invoke("pc_set", { id, value }); });
  };
  const undo = () => {
    if (!changed) return;
    if (isTauri()) return run(() => invoke("pc_undo"), BACK);
    setV((x) => ({ ...USUAL, "windows-light": x["windows-light"], "apps-light": x["apps-light"] })); setChanged(false); setSaid(BACK);
  };
  const open = (page: string) => run(() => invoke("pc_open", { page }));
  return { v, changed, said, set, undo, open };
}

/** A small PC that does what the switches say, with your theme's wallpaper and accent. With Animations off, it stops gliding too. */
function Drawing({ v }: { v: Values }) {
  const t = useDraft((d) => d.draft), wall = useWallUrl(t, true), [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), v.seconds ? 1000 : 15_000);
    return () => clearInterval(id);
  }, [v.seconds]);
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", ...(v.seconds ? { second: "2-digit" } : {}) });
  const on = (b: unknown) => (b ? "" : undefined);
  return (
    <figure role="img" aria-label="A drawing of a PC that shows each change" className="pc-draw"
      data-dark-bar={on(!v["windows-light"])} data-dark-apps={on(!v["apps-light"])} data-solid={on(!v.glass)} data-left={on(!v.centre)} data-still={on(!v.motion)}
      data-tint-bar={on(v["bar-colour"] && !v["windows-light"])} data-tint-title={on(v["title-colour"])} data-names={v.names || undefined}
      style={{ "--wall": wall ? `url("${wall}")` : "none", "--tint": String(resolve(t, themeAccent(t))) } as CSSProperties}>
      <div aria-hidden className="pc-win"><b><i /><i /><i /></b><p /><p /><p /></div>
      <div aria-hidden className="pc-win pc-front"><b><i /><i /><i /></b><p /><p /><p /><span /></div>
      <div aria-hidden className="pc-bar">
        <div className="pc-apps"><i className="pc-start" />{!!v["task-view"] && <i className="pc-view" />}{["Mail", "Music", "Files"].map((n) => <i key={n} className="pc-app"><s>{n}</s></i>)}</div>
        <time>{time}</time>
      </div>
    </figure>
  );
}

type Look = "light" | "dark" | "mix" | "apps";
const LOOKS: Record<Look, Set1[]> = { light: [["windows-light", 1], ["apps-light", 1]], dark: [["windows-light", 0], ["apps-light", 0]], mix: [["windows-light", 0], ["apps-light", 1]], apps: [["windows-light", 1], ["apps-light", 0]] };

const Go = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <li><button type="button" onClick={onClick} className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left text-body text-ink hover:bg-surface-2">{children}<ChevronRight size={15} aria-hidden className="text-ink-3" /></button></li>
);

export function PcPage() {
  const { v, changed, said, set, undo, open } = usePc(), app = isTauri();
  const look: Look = v["windows-light"] ? (v["apps-light"] ? "light" : "apps") : v["apps-light"] ? "mix" : "dark";
  const flip = (id: Id, label: string, hint: string) => <Row label={label} hint={hint}><Switch label={label} checked={!!v[id]} onChange={(b) => set([id, Number(b)])} /></Row>;
  const lighter = !v.glass && !v.motion;
  return (
    <>
      <Header m={byId("pc")!}><p>{app ? "Windows' own switches in one place. Each one works the moment you flip it, and one button puts the switches back." : "Try Windows' own switches on the drawing. In the QloudUI app, they change your PC the moment you flip them."}</p></Header>
      <div className="grid gap-5 px-8 pt-6 pb-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="space-y-3 self-start lg:sticky lg:top-5">
          <Drawing v={v} />
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={undo} aria-disabled={!changed} className="btn btn-secondary btn-sm"><RotateCcw size={14} aria-hidden /> Put the switches back</button>
            {!app && <Link to="/apply" onClick={offerApp} aria-haspopup="dialog" className="btn btn-primary btn-sm">Get the app</Link>}
            <p role="status" className={`text-caption ${said === BACK ? "text-ink-2" : "text-warn"}`}>{said}</p>
          </div>
        </div>
        <div className="space-y-5">
          <Card title="Colours">
            <Row label="Light or dark" hint="Mixed keeps apps light under a dark taskbar. To go back, pick your old one here: Put the switches back leaves this alone.">
              <Segmented name="Light or dark" value={look} onChange={(l) => set(...LOOKS[l])} options={[{ v: "light", label: "Light" }, { v: "dark", label: "Dark" }, { v: "mix", label: "Mixed" }, { v: "apps", label: "Dark apps" }]} />
            </Row>
            {flip("title-colour", "Colour on title bars", "Your Windows accent on the top of each window")}
            <fieldset disabled={!!v["windows-light"]} className="border-t border-line py-3 disabled:opacity-60">
              {flip("bar-colour", "Colour on the taskbar and Start", v["windows-light"] ? "Windows only does this with Dark or Mixed" : "Your Windows accent behind your apps")}
            </fieldset>
            {flip("glass", "See-through taskbar and menus", "Lets your wallpaper shine through")}
          </Card>
          <Card title="Windows' taskbar">
            <Row label="Apps on the taskbar" hint="In the middle, or on the left as in older Windows">
              <Segmented name="Apps on the taskbar" value={v.centre ? "middle" : "left"} onChange={(p) => set(["centre", Number(p === "middle")])} options={[{ v: "left", label: "Left" }, { v: "middle", label: "Middle" }]} />
            </Row>
            <Row label="Names beside the icons">
              <Segmented name="Names beside the icons" value={String(v.names)} onChange={(n) => set(["names", Number(n)])} options={[{ v: "0", label: "Never" }, { v: "1", label: "If they fit" }, { v: "2", label: "Always" }]} />
            </Row>
            {flip("seconds", "Seconds in the clock", "Uses a little more battery")}
            {flip("task-view", "Task view button", "Shows every open window and desktop")}
            <p className="border-t border-line pt-3 text-caption text-ink-3">A theme can bring a taskbar of its own. That one has <Link to="/taskbar" className="text-accent underline">its own page</Link>.</p>
          </Card>
          <Card title="Easy on this PC">
            <Row label="Lighter PC" hint="Turns off see-through effects and animations together. An older PC feels quicker.">
              <Switch label="Lighter PC" checked={lighter} onChange={(b) => set(["glass", Number(!b)], ["motion", Number(!b)])} />
            </Row>
            {flip("motion", "Animations", "Windows and menus glide open and closed")}
            {app && <ul className="-mx-2 border-t border-line pt-2"><Go onClick={() => open("start-up")}>Choose which apps start with your PC</Go></ul>}
          </Card>
          {app && <Card title="In Windows Settings">
            <p className="mb-2 text-caption text-ink-3">Windows keeps these for itself, so each one opens its page there.</p>
            <ul className="-mx-2">
              <Go onClick={() => open("text-size")}>Text size</Go><Go onClick={() => open("pointer")}>Mouse pointer size and colour</Go><Go onClick={() => open("text-cursor")}>Text cursor</Go>
              <Go onClick={() => open("contrast")}>High contrast</Go><Go onClick={() => open("night-light")}>Night light</Go><Go onClick={() => open("taskbar")}>Search box and widgets on the taskbar</Go>
            </ul>
          </Card>}
        </div>
      </div>
    </>
  );
}
