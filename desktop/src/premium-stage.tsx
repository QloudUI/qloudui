import { useDeferredValue, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { CloudTrio, Puff, Seal } from "./cloud";
import { useOs } from "./computer";
import type { Looks } from "./dock-look";
import { reduced } from "./motion";
import { Near } from "./near";
import { Preview } from "./preview";
import { SampleApps } from "./sample-apps";
import { THEME_PARTS } from "./schema/catalogue";
import { PREMIUM_TEMPLATES, type Theme } from "./schema/theme";
import { useSpin } from "./spin";
import { useDraft } from "./theme-state";

/* What Premium looks like, to touch: a desktop you swipe through (ThemeStage) and a screen or card that leans to your pointer (Tilt). */

/** Leans toward the mouse, with the light on it following. A finger, a pen and reduced motion get it flat. */
export function Tilt({ className = "", children }: { className?: string; children: ReactNode }) {
  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduced()) return;
    const el = e.currentTarget, r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`); el.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
    el.style.setProperty("--lx", `${x * 100}%`); el.style.setProperty("--ly", `${y * 100}%`);
  };
  const rest = (e: PointerEvent<HTMLDivElement>) => { for (const k of ["--rx", "--ry"]) e.currentTarget.style.removeProperty(k); };
  return <div className={`tilt ${className}`} onPointerMove={lean} onPointerLeave={rest}><div className="tilt-face">{children}</div></div>;
}
/** A card shows the theme as it comes: its own dock, bar and widgets, not the looks and widgets installed on this computer. */
export const AS_SHIPPED: Looks = { ...Object.fromEntries(THEME_PARTS.map((k) => [k, null])), widgets: [] };
const STILLS = import.meta.glob<string>("../../verse/templates/small/*.webp", { eager: true, query: "?url", import: "default" });
/** A theme as it comes, on a card: its picture (scripts/template-pictures.mjs), as 29 live desktops side by side are too much for a slow computer. On a Mac, where parts are drawn differently, the live one. */
export function ThemeStill({ t }: { t: Theme }) {
  const src = STILLS[`../../verse/templates/small/${t.metadata.id}.webp`];
  return useOs() === "mac" || !src ? <Near><ThemeArt t={t} /></Near>
    : <img src={src} alt="" loading="lazy" decoding="async" width={640} height={360} className="aspect-video w-full rounded-[10px] border border-line bg-surface-2 object-cover" />;
}
/** A Premium theme as it comes, drawn live. */
export const ThemeArt = ({ t }: { t: Theme }) => <SampleApps.Provider value><Preview t={t} looks={AS_SHIPPED} /></SampleApps.Provider>;

const FIRST = ["attic-rain", "aero-dream", "garden-day", "pastel-pop", "pixel-night", "ink-frame"]; // far apart in mood, so each swipe is a surprise; any other comes after
const rank = (t: Theme) => (FIRST.indexOf(t.metadata.id) + 1 || FIRST.length + 1);
const THEMES = [...PREMIUM_TEMPLATES].sort((a, b) => rank(a) - rank(b));

const DAY = "#5aaeff"; // over your own desktop it is an ordinary day
/** The colour a theme gives the sky: its accent, or its background when the accent is white. */
const toneOf = (t: Theme) => { const { accent, background } = t.designTokens.color; return /^#f[0-9a-f]f[0-9a-f]f[0-9a-f]$/i.test(accent) ? background ?? DAY : accent; };

/** Your own desktop, then the same screen in each theme that comes with Premium. It goes to the first one by itself, once, so you see the change happen; after that it only moves when you do. */
export function ThemeStage() {
  const mine = useDraft((s) => s.draft), n = THEMES.length + 1, [at, setAt] = useState(() => (reduced() ? 1 : 0)), touched = useRef(false);
  const box = useRef<HTMLDivElement>(null), from = useRef<{ x: number; t: number; wide: number; on: boolean } | null>(null);
  const go = (by: number) => { touched.current = true; setAt((x) => x + by); };
  useEffect(() => { const id = setTimeout(() => { if (!touched.current) setAt((x) => x || 1); }, 1100); return () => clearTimeout(id); }, []);
  const came = Math.sign(at - useDeferredValue(at)) * 2; // the desktop just coming in at the far side can't be seen yet: it's drawn once the slide is on its way, so the slide doesn't wait for it
  const now = ((at % n) + n) % n, t = now ? THEMES[now - 1] : null, tone = t ? toneOf(t) : DAY;
  useEffect(() => { // the sky is the chat's own, behind everything: this only tells it the colour
    const panel = box.current?.closest(".chat-sky ~ *")?.parentElement;
    if (!panel) return;
    panel.dataset.toned = ""; panel.style.setProperty("--tone", tone);
    return () => { delete panel.dataset.toned; panel.style.removeProperty("--tone"); };
  }, [tone]);

  const move = (e: PointerEvent) => {
    const f = from.current, el = box.current!;
    if (!f) return;
    const dx = e.clientX - f.x;
    if (!f.on && !e.buttons) { from.current = null; return; } // let go outside the row, before it was a drag
    if (!f.on) { if (Math.abs(dx) < 6) return; f.on = true; el.dataset.drag = ""; el.setPointerCapture(e.pointerId); }
    el.style.setProperty("--drag", String(Math.max(-1.4, Math.min(1.4, dx / f.wide))));
  };
  const end = (e: PointerEvent) => {
    const f = from.current, el = box.current!; from.current = null;
    if (!f?.on) return;
    delete el.dataset.drag; el.style.removeProperty("--drag");
    const dx = e.clientX - f.x, flick = Math.abs(dx) / Math.max(1, performance.now() - f.t) > 0.4; // a quick flick counts, however short
    if (e.type === "pointerup" && (flick || Math.abs(dx) > f.wide * 0.3)) go(dx < 0 ? 1 : -1);
  };
  return (
    <div role="group" aria-label="Themes that come with Premium" className="stage"
      onKeyDown={(e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); go(by); } }}>
      <CloudTrio is={t ? "together" : "alone"} className="stage-cloud" />
      <div ref={box} aria-hidden className="stage-row" onPointerDown={(e) => { if (e.button) return; const card = box.current!.querySelector<HTMLElement>("[data-o='0']"); from.current = { x: e.clientX, t: performance.now(), wide: (card?.offsetWidth || 300) * 0.86, on: false }; touched.current = true; }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
        {[-2, -1, 0, 1, 2].map((o) => { const i = (((at + o) % n) + n) % n, c = i ? THEMES[i - 1] : null; return (
          <div key={c?.metadata.id ?? "mine"} data-o={o} className="stage-card" style={{ "--o": o } as React.CSSProperties} onClick={o ? () => go(o) : undefined}>
            {o && o === came ? null : <Tilt className="stage-screen">{c ? <ThemeArt t={c} /> : <Preview t={mine} />}</Tilt>}
          </div>
        ); })}
      </div>
      <div className="stage-say">
        <button type="button" aria-label="Previous theme" className="btn btn-secondary btn-icon" onClick={() => go(-1)}><ChevronLeft size={17} aria-hidden /></button>
        <p role="status" className="min-w-0 flex-1 text-center">
          <b className="block truncate text-label font-semibold text-ink">{t?.metadata.name ?? "Your desktop now"}</b>
          <span className="block text-caption text-ink-2">{t ? `Premium theme ${now} of ${THEMES.length}` : `See it in ${THEMES.length} Premium themes`}</span>
        </p>
        <button type="button" aria-label="Next theme" className="btn btn-secondary btn-icon" onClick={() => go(1)}><ChevronRight size={17} aria-hidden /></button>
      </div>
    </div>
  );
}

/** The passes: each the sky at another hour. month: sunrise. year: night. gift: day. life: the sun itself. */
export const PASSES = { month: "Monthly pass", year: "Yearly pass", gift: "Gift pass", life: "Lifetime pass" } as const;
/** mood: the weather on the card. dusk: it won't renew, so its clouds have a rest. rain: a payment was refused. */
export type Pass = { kind: keyof typeof PASSES | null; /** until when */ line?: string; since?: string; mood?: "dusk" | "rain"; /** it ended while you held it */ over?: true };
const buzz = () => { if (!reduced()) navigator.vibrate?.(8); }; // a tick in the hand, on phones that can
/** Poked, the clouds jump one after the other and puffs fly off. Only a toy, so it's for the pointer alone. */
function poke(e: MouseEvent<HTMLElement>) { e.stopPropagation(); /* the card doesn't turn */ if (!reduced()) { buzz(); jump(e.currentTarget); } }
function jump(clouds: Element) {
  const go = (el: Element, to: Keyframe[], delay = 0) => el.animate?.(to, { duration: 640, delay, easing: "ease-out" });
  clouds.querySelectorAll(".cloud-trio > span").forEach((c, i) => go(c, [{ transform: "none" }, { transform: "translateY(5%) scale(1.14, .82)", offset: 0.16 }, { transform: "translateY(-26%) scale(.94, 1.1)", offset: 0.45 }, { transform: "translateY(3%) scale(1.08, .9)", offset: 0.76 }, { transform: "none" }], [80, 140, 0][i])); // Qloudy is the last one, and jumps first
  clouds.querySelectorAll(".member-puff").forEach((p, i, all) => { const a = (i / all.length) * 2 * Math.PI + 0.4; go(p, [{ transform: "scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: `translate(${Math.cos(a) * 46}px, ${Math.sin(a) * 40}px) scale(1)`, opacity: 0 }]); });
}
/** Your Premium, as a card that's alive in your hand: it leans to the mouse, or as you tip your phone, and its clouds look at you, float, and jump when poked.
    back: what's on the other side, then you can turn it, by hand with a fling or with the button. spin: each new one brings it in turning, so you see that it has two sides.
    kind null: we couldn't read which pass it is, so it doesn't say. */
export function MemberCard({ name, username, pass: { kind, line, since, mood, over }, arrive, back, spin }: { name: string; username?: string | null; pass: Pass; arrive?: boolean; back?: ReactNode; spin?: unknown }) {
  const card = useRef<HTMLDivElement>(null), side = useRef(0), grip = useRef({ x: 0, to: 0 }), [turned, setTurned] = useState(false), aim = (to: number) => setTurned(Math.round(to / 180) % 2 !== 0);
  const draw = (a: number) => {
    const c = card.current, now = Math.round(a / 180);
    if (now !== side.current) { side.current = now; buzz(); }
    if (c) { c.style.transform = `translateZ(${Math.abs(Math.sin((a * Math.PI) / 180)) * 36}px) rotateY(${a}deg)`; c.style.setProperty("--shine", `${50 + a / 1.8}%`); } // it comes nearer as it turns, so its edge clears what's behind it
  };
  const { s, go, hold } = useSpin({ stiff: 80, draw, onAim: aim, rest: (a) => Math.round(a / 180) * 180 });
  const press = (e: MouseEvent) => { const c = s.current, drag = c.dragged && e.detail && (c.to !== grip.current.to || Math.abs(e.clientX - grip.current.x) > 10); c.dragged = false; if (!drag) turn(); }; // a press that slipped a little is still a press
  const turn = () => { const to = s.current.to + 180; aim(to); go(to); };
  useEffect(() => { if (!spin) return; if (!reduced()) { s.current.a = -180; s.current.v = 0; side.current = -1; draw(-180); } setTurned(false); go(0); }, [spin]); // eslint-disable-line react-hooks/exhaustive-deps -- once each time it comes in
  const was = useRef(mood);
  useEffect(() => { // the weather clears: once around, and the clouds jump for it
    const cleared = was.current && !mood; was.current = mood;
    const clouds = card.current?.querySelector(".member-cloud");
    if (cleared && clouds && !reduced()) { go(s.current.to + 360); jump(clouds); }
  }, [mood]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the weather changes
  useEffect(() => { // a phone that tells how it's held leans the card. An iPhone asks for permission first: not worth a question
    const el = card.current?.closest<HTMLElement>(".tilt"), box = el?.closest("dialog"); let from: { b: number; g: number } | null = null;
    if (!el || reduced() || !matchMedia("(pointer: coarse)").matches) return;
    const tip = (e: DeviceOrientationEvent) => {
      if (box && !box.open) return removeEventListener("deviceorientation", tip); // put away: it stops listening
      if (e.beta === null || e.gamma === null) return;
      from ??= { b: e.beta, g: e.gamma }; from.b += (e.beta - from.b) * 0.02; from.g += (e.gamma - from.g) * 0.02; // however you hold it becomes level after a while
      const x = Math.max(-1, Math.min(1, (e.gamma - from.g) / 25)), y = Math.max(-1, Math.min(1, (e.beta - from.b) / 25));
      el.style.setProperty("--rx", `${-y * 9}deg`); el.style.setProperty("--ry", `${x * 12}deg`); el.style.setProperty("--lx", `${50 + x * 50}%`); el.style.setProperty("--ly", `${50 + y * 50}%`);
    };
    addEventListener("deviceorientation", tip); return () => removeEventListener("deviceorientation", tip);
  }, [spin]);
  const front = (
    <div className="pass-face" inert={turned}>
      <span aria-hidden className="pass-light" />
      <span className="flex items-start justify-between"><span><b className="member-brand">Qloudy Premium</b>{kind && <span className="member-line">{PASSES[kind]}</span>}</span>
        <span aria-hidden className="member-cloud" onPointerDown={(e) => e.stopPropagation()} onClick={poke}>{["#ff8b98", "#fff", "#ffc04d", "#fff", "#ff8b98", "#fff"].map((c, i) => <span key={i} className="member-puff" style={{ color: c }}><Puff /></span>)}{mood === "rain" && <span className="member-rain">{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}</span>}<CloudTrio is="together" className="size-16" /></span></span>
      <span className="block"><span className="member-name">{name}</span>{username && <span className="member-line member-user">@{username}</span>}
        <span className="member-foot"><span className="min-w-0">{line && <span className="member-line">{line}</span>}{since && <span className="member-line">{since}</span>}</span>{!over && <span className="member-seal"><Seal /> Certified member</span>}</span>
      </span>
    </div>
  );
  return (
    <>
      <Tilt className={`member-card ${kind ? `pass-${kind}` : ""} ${mood ? `is-${mood}` : ""} ${arrive ? "is-arriving" : ""}`}>
        {/* turning by hand is a shortcut for the pointer; the button under it does the same from the keyboard */}
        <div ref={card} className="pass-body" {...(back ? { ...hold, "data-turns": "", onPointerDown: (e: PointerEvent) => { grip.current = { x: e.clientX, to: s.current.to }; hold.onPointerDown(e); }, onClick: press } : {})}>
          {front}{back && <div className="pass-face pass-back" inert={!turned}>{back}</div>}
        </div>
      </Tilt>
      {back && <button type="button" className="btn btn-ghost btn-sm mx-auto mt-3 flex" onClick={turn}><RotateCw size={14} aria-hidden /> {turned ? "Back to the front" : "See what you used"}</button>}
    </>
  );
}
