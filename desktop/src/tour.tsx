import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { isTauri } from "@tauri-apps/api/core";
import { ArrowUp } from "lucide-react";
import { answer } from "./answer";
import { Cloud, Puff } from "./cloud";
import { savedMatch, useMatchWall } from "./match-wall";
import { canAnimate, pressAt, reduced } from "./motion";
import { shippedWall } from "./pictures";
import { dockAt, dockOf, Preview, wallOf } from "./preview";
import { oneStep, templateById, useDraft } from "./theme-state";
import { useTour } from "./tour-state";

/*
 * Qloudy shows you around. He leaves his corner as a drop of water, lands beside the real thing, says one or two plain sentences and
 * presses it himself: a drop falls on the button, and from there another one flies to the desktop it changes. Then it's your turn,
 * with everything on the page working as always. Next is always yours: nothing goes on by itself, so nobody has to read fast.
 * It ends with the desktop you came with, unless you ask to keep the one you made together. The water is the landing page's (landing.js, flyDrop and visit).
 */
type P = { x: number; y: number };
type Kit = { alive: () => boolean; target: Element; drop: (from: () => P, to: () => P, look?: Look) => Promise<void>; view: () => Element | null; self: () => P; me: <T>(f: () => T) => T; type: (words: string) => Promise<void>; nod: () => void };
type Look = { picture?: string; colour?: string };
type Stop = { page?: string; at: () => Element | null; say: (app: boolean) => string; turn?: string; nice?: string; ask?: boolean; show?: (k: Kit) => Promise<void> };

const $ = (q: string) => document.querySelector(q);
const middle = (e: Element | null): P => { const r = e?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 }; };
const pause = (ms: number) => new Promise<void>((ok) => setTimeout(ok, reduced() ? Math.min(ms, 60) : ms));
const VIEW = '.stage-col figure, [aria-labelledby="theme-h"] figure'; // the big desktop on the Studio, or on the Dashboard
/** He picks one that looks nothing like the desktop you have. */
const SHOWN = ["cloud-nine", "lofi-room"];
const other = () => SHOWN.find((id) => id !== useDraft.getState().baseId)!;

/** Presses the real thing with a drop, and sends what it does on to the desktop. */
async function press(k: Kit, el: HTMLElement | null, on: () => Element | null, look: Look) {
  if (!el) return;
  await k.drop(k.self, () => middle(on()), look);
  if (!k.alive()) return;
  const b = on(); if (canAnimate(b) && !reduced()) b.animate([{ transform: "none" }, { transform: "scale(0.9)", offset: 0.35 }, { transform: "scale(1.04)", offset: 0.7 }, { transform: "none" }], { duration: 380, easing: "ease-out" });
  await k.drop(() => middle(on()), () => middle(k.view()), look);
  if (!k.alive()) return;
  const p = middle(k.view()); pressAt(p.x, p.y); // the change opens from where the drop fell
  k.me(() => el.click()); k.nod();
}

const STOPS: Stop[] = [
  { page: "/dashboard", at: () => $(`[data-tile="${other()}"]`), say: () => "Start here. Each picture is a finished desktop. I'll take this one.", turn: "Now you: press a picture you like.", nice: "Good pick!",
    show: async (k) => { const id = (k.target as HTMLElement).dataset.tile!; await press(k, k.target.querySelector("input"), () => k.target, { picture: shippedWall(wallOf(templateById(id)).file, true) }); } },
  { page: "/studio?mode=simple", at: () => $("main [data-swatch]")?.parentElement ?? null, say: () => "This is the Studio, where you make it yours. One press changes the colour.", turn: "Now you: press any colour.", nice: "That suits it.",
    show: async (k) => { const b = [...k.target.querySelectorAll<HTMLElement>("[data-swatch]")].filter((x) => x.ariaPressed !== "true")[1] ?? null; await press(k, b, () => b, { colour: b?.style.backgroundColor }); } },
  { page: "/studio?mode=simple", at: () => $('main input[name="Dock position"]')?.closest("[role=radiogroup]") ?? null, say: () => "The row of icons is the dock. It opens your apps. I'll move it to the side.", turn: "Now you: put it where you like it.", nice: "Fits right in.",
    show: async (k) => { const b = k.target.querySelector<HTMLElement>('input[value="left"]:not(:checked)') ?? k.target.querySelector<HTMLElement>('input[value="right"]'); await press(k, b, () => b?.closest("label") ?? null, {}); } },
  { page: "/studio?mode=simple", at: () => $(".stage-col figure"), say: () => "You can also just tell me what you want.", turn: "Now you: write something, or press one of these.", ask: true, show: (k) => k.type(dockAt(dockOf(useDraft.getState().draft).frame) === "right" ? "Dock on the left" : "Dock on the right") },
  { page: "/studio?mode=simple", at: () => $("main header a[href$='/apply'], main a[href$='/apply']"), say: (app) => (app ? "When you like it, start here. You see what will change first, and nothing on your real desktop changes before you say so." : "When you like it, start here. A website can't change your computer, so this gives you the QloudUI app, and the app does it.") },
  { page: "/studio?mode=simple", at: () => $('main button[aria-label="Undo"]'), say: () => "Changed your mind? Undo takes back every step. Watch, I'll drink it all up.",
    show: async (k) => { for (let i = 0; i < 4 && k.alive(); i++) { const n = k.drop(() => { const p = middle(k.view()); return { x: p.x + (i % 2 ? 60 : -60), y: p.y + (i - 1.5) * 16 }; }, k.self); await (i < 3 ? pause(150) : n); } if (k.alive()) k.me(putBack); k.nod(); } },
];
const END = STOPS.length;

type Kept = Pick<ReturnType<typeof useDraft.getState>, "baseId" | "draft" | "undo" | "parkedClock" | "past" | "future">;
let before: Kept | null = null, made: Pick<Kept, "baseId" | "draft"> | null = null;
/** Your own desktop again, its undo history included, as if he had never touched it. */
function putBack() { const { baseId, draft } = useDraft.getState(); if (before && draft !== before.draft) { made = { baseId, draft }; useDraft.setState(before); } }

export function Tour() {
  const [n, setN] = useState(0), [here, setHere] = useState(false), [nice, setNice] = useState(false), [said, setSaid] = useState(""), [words, setWords] = useState(""), [mini, setMini] = useState(false);
  const cloud = useRef<HTMLDivElement>(null), body = useRef<HTMLSpanElement>(null), water = useRef<HTMLSpanElement>(null), card = useRef<HTMLElement>(null), next = useRef<HTMLButtonElement>(null), small = useRef<HTMLDivElement>(null);
  const at = useRef<P>(null!), goal = useRef<Element | null>(null), trip = useRef<{ from: P; t0: number; ms: number; done: () => void } | null>(null), own = useRef(false), theirs = useRef(false), run = useRef(0), loose = useRef(new Set<HTMLElement>()), arrived = useRef(false);
  const go = useNavigate(), where = useLocation(), draft = useDraft((s) => s.draft), stop = STOPS[n] as Stop | undefined;
  const corner = (): P => { const r = $(".cloud-button")?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.bottom - 4 } : { x: innerWidth - 58, y: innerHeight - 24 }; };
  if (!at.current) { const r = $("[data-qloudy]")?.getBoundingClientRect(); at.current = r?.width ? { x: r.left + r.width / 2, y: r.bottom - 4 } : corner(); } // from where he sat when you asked (How to use), or from his corner

  /** Where he sits: on the edge of the thing, or under it when there's no room above. His feet, in window pixels. */
  const seat = (): P => {
    const t = goal.current, s = cloud.current?.offsetWidth || 84; if (!t?.isConnected) return corner();
    const r = t.getBoundingClientRect(), x = r.left + Math.min(r.width * 0.82, r.width - 14);
    return { x: Math.max(s / 2 + 8, Math.min(innerWidth - s / 2 - 8, x)), y: r.top > s + 12 ? r.top + s * 0.14 : r.bottom + s * 0.86 };
  };
  const self = (): P => ({ x: at.current.x, y: at.current.y - (cloud.current?.offsetHeight ?? 84) * 0.4 });
  const fly = (t: Element | null) => new Promise<void>((done) => {
    goal.current = t; const to = seat(), way = Math.hypot(to.x - at.current.x, to.y - at.current.y);
    if (reduced() || way < 4) { at.current = to; return done(); }
    trip.current?.done(); trip.current = { from: { ...at.current }, t0: performance.now(), ms: Math.min(900, 380 + way * 0.45), done };
  });
  const move = (el: HTMLElement | null, frames: Keyframe[], ms: number) => { if (canAnimate(el) && !reduced()) el.animate(frames, { duration: ms, easing: "ease-out" }); };
  const land = () => move(body.current, [{ transform: "scale(0.25, 0.1)" }, { transform: "scale(1.22, 0.78)", offset: 0.3 }, { transform: "scale(0.92, 1.1)", offset: 0.55 }, { transform: "scale(1.04, 0.97)", offset: 0.78 }, { transform: "none" }], 560);
  const nod = () => move(body.current, [{ transform: "none" }, { transform: "translateY(4px) scale(1.06, 0.92)", offset: 0.4 }, { transform: "none" }], 360);
  const cheer = () => { // a jump, with a few small clouds
    move(body.current, [{ transform: "none" }, { transform: "scale(1.14, 0.82)", offset: 0.2 }, { transform: "translateY(-26px) scale(0.94, 1.08) rotate(-6deg)", offset: 0.5 }, { transform: "scale(1.08, 0.9)", offset: 0.82 }, { transform: "none" }], 620);
    if (!reduced()) cloud.current?.querySelectorAll<HTMLElement>(".tour-puffs > svg").forEach((p, i, all) => { const a = Math.PI * (1.08 + (0.84 * i) / (all.length - 1)); p.animate?.([{ transform: "scale(0.2)", opacity: 1 }, { transform: `translate(${Math.cos(a) * 62}px, ${Math.sin(a) * 58}px) scale(1)`, opacity: 0 }], { duration: 720, delay: i * 16, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)", fill: "backwards" }); });
  };
  /** A drop on its way: it swells first, then goes faster and faster, and gets longer the faster it goes. */
  const drop = (alive: () => boolean) => (from: () => P, to: () => P, look: Look = {}) => {
    if (reduced() || document.hidden) return Promise.resolve();
    const d = document.createElement("i"), t0 = performance.now(); d.className = "tour-drop"; d.ariaHidden = "true";
    if (look.picture) { d.classList.add("is-full"); d.style.backgroundImage = `url("${look.picture}")`; } if (look.colour) d.style.setProperty("--ink-drop", look.colour);
    document.body.append(d); loose.current.add(d);
    return new Promise<void>((ok) => {
      const end = () => { d.remove(); loose.current.delete(d); ok(); };
      requestAnimationFrame(function step(now) {
        const p = Math.min(1, (now - t0) / 620), a = from(), b = to(); if (!alive()) return end();
        if (p >= 1) { if (look.picture || look.colour) ripple(b, look.colour); return end(); }
        const e = p < 0.22 ? 0 : ((p - 0.22) / 0.78) ** 1.9, q = 1 - e, mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 60 - Math.abs(b.x - a.x) * 0.1, x = q * q * a.x + 2 * q * e * mx + e * e * b.x, y = q * q * a.y + 2 * q * e * my + e * e * b.y;
        const vx = q * (mx - a.x) + e * (b.x - mx), vy = q * (my - a.y) + e * (b.y - my), big = p < 0.22 ? p / 0.22 : 1, long = 1 + e * 0.45;
        d.style.opacity = "1"; d.style.transform = `translate(${x}px, ${y}px) rotate(${Math.atan2(vy, vx)}rad) scale(${big * long}, ${big / long})`;
        requestAnimationFrame(step);
      });
    });
  };
  const ripple = (p: P, colour?: string) => { const r = document.createElement("i"); r.className = "tour-ring"; r.style.left = `${p.x}px`; r.style.top = `${p.y}px`; if (colour) r.style.setProperty("--ink-drop", colour); document.body.append(r); loose.current.add(r); const end = () => { r.remove(); loose.current.delete(r); }; if (r.animate) r.animate([{ transform: "scale(0.1)", opacity: 0.95 }, { transform: "scale(1)", opacity: 0 }], { duration: 700, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)", fill: "both" }).onfinish = end; else end(); };
  /** The desktop he changes: the one on the page, or the small one in his words when that's out of sight. */
  const view = () => small.current?.firstElementChild ?? $(VIEW);

  useEffect(() => { // while he's here: his own corner is empty, he follows what he sits on, and the words keep clear of both
    const { baseId, draft, undo, parkedClock, past, future } = useDraft.getState(); before = { baseId, draft, undo, parkedClock, past, future }; made = null;
    document.documentElement.dataset.tour = ""; useMatchWall.setState({ on: false }); // paused, not switched off: a colour he picks isn't yours
    next.current?.focus({ preventScroll: true });
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const c = cloud.current, w = card.current, t = trip.current, to = seat(); if (!c || !w) return;
      if (t) {
        const u = Math.min(1, (now - t.t0) / t.ms), e = u * u * (3 - 2 * u), lift = Math.min(150, Math.hypot(to.x - t.from.x, to.y - t.from.y) * 0.3), x = t.from.x + (to.x - t.from.x) * e, y = t.from.y + (to.y - t.from.y) * e - Math.sin(Math.PI * e) * lift, vx = x - at.current.x, vy = y - at.current.y, v = Math.hypot(vx, vy);
        at.current = { x, y }; c.dataset.fly = "";
        if (v > 0.5 && water.current) water.current.style.transform = `rotate(${Math.atan2(vy, vx) + Math.PI / 2}rad) scale(${1 - Math.min(0.3, v * 0.01)}, ${1 + Math.min(0.9, v * 0.03)})`;
        if (u === 1) { trip.current = null; delete c.dataset.fly; land(); t.done(); }
      } else at.current = to;
      c.style.transform = `translate(${at.current.x}px, ${at.current.y}px)`;
      if (innerWidth < 640) { w.style.transform = ""; return; } // a phone has the words at the bottom (App.css)
      const s = c.offsetWidth, W = w.offsetWidth, H = w.offsetHeight, { x, y } = at.current, g = goal.current?.isConnected ? goal.current.getBoundingClientRect() : null, v = view()?.getBoundingClientRect();
      const cut = (l: number, p: number, r?: DOMRect | null) => !!r && l < r.right + 6 && l + W > r.left - 6 && p < r.bottom + 6 && p + H > r.top - 6, clampX = (l: number) => Math.max(12, Math.min(innerWidth - W - 12, l)), clampY = (p: number) => Math.max(12, Math.min(innerHeight - H - 12, p));
      const ways: [number, number][] = [[x + s / 2 + 8, clampY(y - s * 0.9)], [x - s / 2 - 8 - W, clampY(y - s * 0.9)], [clampX(x - W / 2), Math.max(y, g?.bottom ?? 0) + 12], [clampX(x - W / 2), Math.min(y - s, g?.top ?? innerHeight) - H - 12], [clampX((g?.left ?? x) - W - 16), clampY(y - H / 2)]];
      const inside = ([l, p]: [number, number]) => l >= 8 && p >= 8 && l + W <= innerWidth - 8 && p + H <= innerHeight - 8, [l, p] = ways.find((o) => inside(o) && !cut(...o, g) && !cut(...o, v)) ?? ways.find((o) => inside(o) && !cut(...o, g)) ?? [x > innerWidth / 2 ? 12 : innerWidth - W - 12, clampY(innerHeight)]; // no room anywhere: in the corner away from him
      w.style.transform = `translate(${Math.round(l)}px, ${Math.round(p)}px)`;
    };
    raf = requestAnimationFrame(frame);
    const all = loose.current;
    return () => { cancelAnimationFrame(raf); run.current++; delete document.documentElement.dataset.tour; all.forEach((x) => x.remove()); useMatchWall.setState({ on: savedMatch() }); const main = $("main") as HTMLElement | null; if (main) main.style.scrollPadding = ""; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, for as long as he's here

  useEffect(() => { // one stop: go there, sit down, say it, show it
    const mine = ++run.current, alive = () => run.current === mine;
    setHere(false); setNice(false); setSaid(""); setWords(""); setMini(false); arrived.current = theirs.current = false;
    void (async () => {
      let target: Element | null = null;
      if (stop) {
        if (stop.page && where.pathname + where.search !== stop.page) go(stop.page);
        for (let i = 0; i < 300 && alive() && !(target = stop.at()); i++) await new Promise((ok) => setTimeout(ok, 50)); // the page may still be loading
        if (!alive()) return;
        arrived.current = true;
        const main = $("main") as HTMLElement | null; if (main) main.style.scrollPadding = innerWidth < 640 ? "96px 0 330px" : "96px 0 0"; // room for him above it, and on a phone for his words below
        const y = target?.getBoundingClientRect().top ?? 0, far = y < -innerHeight || y > 2 * innerHeight; // on a phone the pictures are ten screens down: no ride past all of it
        target?.scrollIntoView?.({ block: "center", behavior: far || reduced() ? "auto" : "smooth" });
      } else if (useDraft.getState().draft !== before!.draft) { const { baseId, draft } = useDraft.getState(); made = { baseId, draft }; }
      if (!stop && !made) return void leave();
      await fly(target); if (!alive()) return;
      if (document.activeElement === document.body || document.activeElement?.tagName === "H1") next.current?.focus({ preventScroll: true }); // a new page took it to its title
      await pause(280); if (!alive()) return;
      const v = $(VIEW)?.getBoundingClientRect(), seen = v ? Math.min(v.bottom, innerHeight - (innerWidth < 640 ? 330 : 0)) - Math.max(v.top, 0) : 0;
      setMini(!stop || (!!stop.show && (!v || seen < v.height * 0.6))); setHere(true); // his words bring the desktop with them when you couldn't see it change
      if (!stop) return cheer();
      await pause(900); if (!alive() || !target) return;
      const mineOnly = <T,>(f: () => T) => { own.current = true; try { return f(); } finally { own.current = false; } };
      await stop.show?.({ alive, target, drop: drop(alive), view, self, me: mineOnly, nod, type: async (words) => { for (let i = 1; i <= words.length; i++) { if (!alive() || theirs.current) return; setWords(words.slice(0, i)); await pause(34); } await pause(320); if (alive() && !theirs.current) await tell(words, true); } });
    })();
    return () => { run.current++; };
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps -- a stop is one trip, whatever else changes on the way

  useEffect(() => useDraft.subscribe((s, was) => { if (s.draft !== was.draft && !own.current && here) { setNice(true); cheer(); } }), [here]); // you did it yourself
  useEffect(() => { if (stop?.page && arrived.current && where.pathname !== stop.page.split("?")[0]) setN(END); }, [where.pathname]); // eslint-disable-line react-hooks/exhaustive-deps -- you went somewhere by yourself: he asks what to keep, and goes home
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key !== "Escape" || e.defaultPrevented || e.repeat || document.querySelector('[aria-modal="true"], dialog[open]')) return; e.preventDefault(); setN((x) => { if (x === END) no(); return END; }); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Words to him do what they do in his chat (answer.ts). */
  const tell = async (text: string, self_ = false) => {
    const mine = run.current, alive = () => run.current === mine; if (!self_) theirs.current = true; setWords(""); setSaid("");
    await drop(alive)(self, () => middle(view())); if (!alive()) return;
    const p = middle(view()); pressAt(p.x, p.y); own.current = true;
    try { const fold = oneStep(), r = answer(text); fold(r.also); setSaid(r.say); if (r.changed && !self_) { setNice(true); cheer(); } else nod(); } finally { own.current = false; }
  };
  const leave = () => { setHere(false); goal.current = null; void fly(null).then(() => { useTour.setState({ on: false }); requestAnimationFrame(() => ($("main h1") as HTMLElement | null)?.focus({ preventScroll: true })); }); };
  const no = () => { if (before && useDraft.getState().draft !== before.draft) useDraft.setState(before); leave(); };
  const keep = () => { own.current = true; if (made && useDraft.getState().draft !== made.draft) useDraft.getState().open(made.baseId, made.draft); own.current = false; leave(); };
  const send = (e: FormEvent) => { e.preventDefault(); if (words.trim()) void tell(words.trim()); };

  return (
    <>
      <div ref={cloud} aria-hidden className="tour-cloud"><span ref={water} className="tour-water" /><span className="tour-puffs">{Array.from({ length: 9 }, (_, i) => <Puff key={i} />)}</span><span ref={body} className="tour-body"><Cloud className="size-full" /></span></div>
      <section ref={card} role="dialog" aria-label="Qloudy shows you around" data-here={here || undefined} className="tour-card" onKeyDown={(e) => { if (e.repeat && e.key === "Enter") e.preventDefault(); }}>{/* a held Enter must not run through the stops, or answer the question at the end */}
        {mini && <div ref={small} aria-hidden inert className="tour-mini"><Preview t={stop ? draft : made?.draft ?? draft} /></div>}
        <div className="min-w-0">
          <div role="status" aria-atomic="false"><p className="tour-say">{here && (stop ? stop.say(isTauri()) : "That's all there is to it. Shall we keep the desktop we made?")}</p>{here && said && <p className="tour-turn">{said}</p>}{here && nice && stop?.nice && <p className="tour-turn">{stop.nice}</p>}{here && !(nice && stop?.nice) && stop?.turn && <p className="tour-turn">{stop.turn}</p>}</div>
          {stop?.ask && here && <>
            <form onSubmit={send} className="tour-ask"><input value={words} onChange={(e) => { theirs.current = true; setWords(e.target.value); }} aria-label="Tell Qloudy what you want" placeholder="Make it blue" maxLength={120} /><button type="submit" aria-label="Send" className="btn btn-primary btn-icon"><ArrowUp size={16} aria-hidden /></button></form>
            <div className="mt-2 flex flex-wrap gap-1.5">{["Make it blue", "Try Arena"].map((x) => <button key={x} type="button" className="btn btn-secondary btn-sm" onClick={() => void tell(x)}>{x}</button>)}</div>
          </>}
          {stop ? <div key="on" className="tour-foot">
            <span role="img" aria-label={`Step ${n + 1} of ${END}`} className="tour-steps">{STOPS.map((_, i) => <i key={i} data-on={i <= n || undefined} style={{ "--i": i } as CSSProperties} />)}</span>
            <span className="flex gap-1.5"><button type="button" aria-label="Stop the tour" className="btn btn-ghost" onClick={() => setN(END)}>Stop</button><button ref={next} type="button" className="btn btn-primary" onClick={() => here && setN(n + 1)}>{n === END - 1 ? "Finish" : "Next"}</button></span>
          </div> : <div key="end" className="tour-foot justify-start!"><button ref={next} type="button" className="btn btn-primary" onClick={() => here && keep()}>Yes, keep it</button><button type="button" className="btn btn-secondary" onClick={no}>No, go back to mine</button></div>}
        </div>
      </section>
    </>
  );
}
