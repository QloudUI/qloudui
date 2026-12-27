import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { Bird, Cloud, CloudRain, Crown, Droplet, Gift, Sunrise, Tag, X } from "lucide-react";
import type { Badge } from "./badges";
import { Qloudy } from "./qloudy";
import { useSpin } from "./spin";

/*
 * Badges as the sun's path over one day. The ones you have stand along it in the order you earned them, the sun rests on the newest,
 * and the rest of the day is still to come. Pressing one brings it up close: a medal you can spin, with your username on its back.
 */
const SHORT = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
export const day = (iso: string, f = SHORT) => { const d = new Date(iso); return Number.isNaN(+d) ? "" : f.format(d); };
const still = () => typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Discord's own mark, for the Discord parts only. */
export const DiscordMark = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="currentColor"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.11 13.11 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" /></svg>
);
const ICON: Record<string, ReactNode> = {
  "first-light": <Sunrise size={26} />, "name-tag": <Tag size={24} />, "first-drop": <Droplet size={26} />, downpour: <CloudRain size={26} />,
  "early-cloud": <Cloud size={26} />, "linked-up": <DiscordMark size={26} />, "silver-lining": <Crown size={26} />, "early-bird": <Bird size={26} />,
};
export const icon = (b: Badge) => ICON[b.id] ?? <Gift size={26} />;
const when = (b: Badge, own: boolean) => (b.on ? day(b.on) : own ? "Yours now" : "");

/** Where badge i of n stands, as parts of the arc's box: x along it, y down from its top. The arc is the same curve as the SVG's. */
const high = (x: number) => 1 - 4 * x * (1 - x);
const spot = (i: number, n: number) => { const x = n < 2 ? 0.5 : 0.07 + (0.86 * i) / (n - 1); return { x, y: high(x) }; };
const move = (x: number) => `translate(${x * 100}%, ${high(x) * 100}%)`;
const ARC = "M0 100 Q500 -100 1000 100"; // in a 1000 by 100 box, stretched to fit
const MANY = 9; // more than this and the arc is too crowded: they stand in rows instead

/** What to do for a badge you don't have yet. Premium has none: it's there if you want it, not a step you are missing. */
const STEP: Record<string, { say: string; label: string; to?: string; press?: string }> = {
  "name-tag": { say: "Tell people who you are.", label: "Write a bio", press: "[data-edit-profile]" },
  "first-drop": { say: "Show the world a desktop you made.", label: "Publish a theme", to: "/market/publish" },
  "linked-up": { say: "Come and meet the others.", label: "Say hello on Discord", press: "[data-discord-card] :is(button, a)" },
  downpour: { say: "People like what you make. Keep going.", label: "Publish another", to: "/market/publish" },
};
function Step({ b, then }: { b: Badge; then?: () => void }) {
  const s = STEP[b.id];
  if (!s) return null;
  if (s.to) return <Link to={s.to} className="btn btn-secondary btn-sm">{s.label}</Link>;
  return <button type="button" className="btn btn-secondary btn-sm" onClick={() => { then?.(); const el = document.querySelector<HTMLElement>(s.press!); el?.scrollIntoView({ block: "center" }); if (b.id === "name-tag") el?.click(); else el?.focus({ preventScroll: true }); }}>{s.label}</button>;
}

export function Badges({ list, own, engraved }: { list: Badge[]; own: boolean; engraved: string }) {
  const first = list.find((b) => b.earned)?.on ?? "", at = (b: Badge) => b.on ?? `${first}~`; // one without a date stands after First light, so the sun is on the newest that has one
  const got = list.filter((b) => b.earned).sort((a, b) => (at(a) < at(b) ? -1 : 1)), all = [...got, ...list.filter((b) => !b.earned)], n = all.length;
  const next = own ? list.find((b) => !b.earned && STEP[b.id]) : undefined;
  const arc = n >= 3 && n <= MANY, sun = spot(Math.max(got.length - 1, 0), n).x;
  const box = useRef<HTMLDivElement>(null), id = useId().replace(/:/g, ""), [near, setNear] = useState<{ b: Badge; from: DOMRect; n: number } | null>(null);

  // once, when it first comes into view: the sun crosses the sky and each badge lights up as it passes
  useLayoutEffect(() => {
    const el = box.current;
    if (!el?.animate || typeof IntersectionObserver !== "function" || still()) return;
    const t: KeyframeAnimationOptions = { duration: 1700, easing: "cubic-bezier(0.45, 0.05, 0.25, 1)", fill: "backwards" }; // one clock for all of it, so nothing drifts apart
    const q = (s: string) => [...el.querySelectorAll<HTMLElement>(s)];
    const runs = [
      ...q(".path-lit").map((e) => e.animate([{ clipPath: "inset(-20px 100% -20px 0)" }, { clipPath: `inset(-20px ${100 - sun * 100}% -20px 0)` }], t)),
      ...q(".path-sun").map((e) => e.animate(Array.from({ length: 17 }, (_, k) => ({ transform: move((sun * k) / 16) })), t)),
      ...q(".badge[data-earned] .medal").map((e, i, of) => {
        const at = 0.8 * (of.length < 2 ? 1 : spot(i, n).x / sun), off = { opacity: 0, transform: "scale(0.6)" };
        return e.animate([{ ...off, offset: 0 }, { ...off, offset: at }, { opacity: 1, transform: "scale(1.1)", offset: at + 0.12 }, { opacity: 1, transform: "scale(1)", offset: at + 0.2 }], t);
      }),
    ];
    runs.forEach((r) => r.pause());
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); runs.forEach((r) => r.play()); } }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    return () => { io.disconnect(); runs.forEach((r) => r.cancel()); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- a badge earned while you watch just appears

  return (
    <section aria-labelledby="badges-h" className="sky-path">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 id="badges-h" className="text-title font-semibold text-ink">Badges</h2>
        <span className="text-body text-ink-2">{own ? `${got.length} of ${n} earned` : `${got.length} earned`}</span>
      </div>
      {next && <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2"><Qloudy is="none" className="size-11" /><p className="min-w-0 text-body text-ink"><span className="font-semibold">Next: {next.title}.</span> {STEP[next.id].say}{next.progress && ` You have ${next.progress[0]} of ${next.progress[1]}.`}</p><Step b={next} /></div>}
      <div ref={box} className="path-box" data-arc={arc || undefined} style={{ "--n": n - 1 } as CSSProperties}>
        {arc && <div aria-hidden className="path-sky">
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path d={ARC} className="path-ahead" /></svg>
          {got.length > 0 && <>
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="path-lit" style={{ clipPath: `inset(-20px ${100 - sun * 100}% -20px 0)` }}>
              <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="1000" y1="0" y2="0"><stop offset="0" stopColor="#f0728f" /><stop offset=".28" stopColor="#ffb65c" /><stop offset=".62" stopColor="#ffd87a" /><stop offset="1" stopColor="#6fb1ff" /></linearGradient>
              <path d={ARC} stroke={`url(#${id})`} />
            </svg>
            <div className="path-sun" style={{ transform: move(sun) }}><span /></div>
          </>}
        </div>}
        <ul className="badge-shelf">
          {all.map((b, i) => { const at = spot(i, n); return (
            <li key={b.id} style={{ "--x": `${at.x * 100}%`, "--y": `${at.y * 100}%` } as CSSProperties}>
              <button type="button" className="badge" data-earned={b.earned || undefined} aria-haspopup="dialog" onClick={(e) => setNear({ b, from: e.currentTarget.querySelector(".medal")!.getBoundingClientRect(), n: (near?.n ?? 0) + 1 })}>
                <span aria-hidden className="medal" data-tone={b.tone}>{icon(b)}</span>
                <span className="badge-title">{!b.earned && <span className="sr-only">Not earned yet: </span>}{b.title}</span>
                <span className="text-caption leading-snug text-ink-2">{b.earned ? when(b, own) : <>{b.hint}{b.progress && <>
                  <span className="mini-meter" aria-hidden><span style={{ width: `${(b.progress[0] / b.progress[1]) * 100}%` }} /></span>
                  <span className="sr-only">, </span>{b.progress[0]} of {b.progress[1]}
                </>}</>}</span>
              </button>
            </li>
          ); })}
        </ul>
      </div>
      <Near near={near} own={own} engraved={engraved} />
    </section>
  );
}

/** A press beside an open dialog closes it: one that starts and ends there, so a drag that leaves the dialog doesn't. */
let pressed: EventTarget | null = null;
export const beside = {
  onPointerDown: (e: PointerEvent<HTMLDialogElement>) => { pressed = e.target; },
  onClick: (e: MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget && pressed === e.target) e.currentTarget.close(); },
};

/** Opens a dialog, with the thing it's about growing out of the small one you pressed. */
export function openFrom(d: HTMLDialogElement, g: HTMLElement | null, from: DOMRect) {
  if (!d.open) d.showModal?.();
  if (!g?.animate || still()) return;
  const to = g.getBoundingClientRect();
  g.animate([{ transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${from.width / to.width})` }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
}

/** One badge up close. It grows out of the one you pressed; Escape, the X or a press beside it closes it, and the keyboard goes back to where it was. */
function Near({ near, own, engraved }: { near: { b: Badge; from: DOMRect; n: number } | null; own: boolean; engraved: string }) {
  const box = useRef<HTMLDialogElement>(null), grow = useRef<HTMLDivElement>(null);
  useEffect(() => { if (near && box.current) openFrom(box.current, grow.current, near.from); }, [near]);
  const b = near?.b, close = () => box.current?.close();
  return (
    <dialog ref={box} aria-labelledby="near-h" className="near" {...beside}>{/* a medal flung past the edge isn't a press beside it */}
      {b && <div className="near-in" data-tone={b.tone} data-earned={b.earned || undefined}>
        <button type="button" className="btn btn-ghost btn-icon near-x" aria-label="Close" title="Close" onClick={close}><X size={18} aria-hidden /></button>
        <div ref={grow} className="near-medal">{b.earned ? <Coin key={near.n} b={b} engraved={engraved} date={when(b, own)} /> : <span aria-hidden className="badge badge-soon"><span className="medal" data-tone={b.tone}>{icon(b)}</span><span className="medal medal-soon" data-tone={b.tone}>{icon(b)}</span></span>}</div>
        <h3 id="near-h" className="near-title">{b.title}</h3>
        <p className="mt-1 text-label text-ink-2 [overflow-wrap:anywhere]">{b.earned ? b.about : b.hint}.</p>
        {b.earned ? b.on && <p className="mt-3 text-body text-ink">Earned on {day(b.on)}</p>
          : b.progress && <p className="mt-3 text-body text-ink">{b.progress[0]} of {b.progress[1]} so far</p>}
        {b.earned ? <p aria-hidden className="mt-1 text-caption text-ink-3">Drag the medal to spin it</p>
          : own && <><p aria-hidden className="mt-1 text-caption text-ink-3">Press the medal to see it in colour</p><div className="mt-4 empty:hidden"><Step b={b} then={close} /></div></>}
      </div>}
    </dialog>
  );
}

/** A medal with two sides. Drag it and it follows you, let go and it spins on and settles on a side; a press turns it over. */
function Coin({ b, engraved, date }: { b: Badge; engraved: string; date: string }) {
  const disc = useRef<HTMLSpanElement>(null);
  const draw = (a: number) => { const d = disc.current; if (d) { d.style.transform = `rotateY(${a}deg)`; d.style.setProperty("--shine", `${50 + a / 1.8}%`); } };
  const { s, go, hold } = useSpin({ draw, rest: (a) => Math.round(a / 180) * 180 }); // its own width is half a turn
  useEffect(() => { if (!still()) { s.current.a = -360; draw(-360); go(0); } }, []); // eslint-disable-line react-hooks/exhaustive-deps -- one turn as it arrives
  return (
    <button type="button" className="coin-hold" aria-label="Turn the medal over" {...hold}
      onClick={(e) => { const c = s.current; if (c.dragged && e.detail) { c.dragged = false; return; } go(c.to + 180); }}>
      <span ref={disc} aria-hidden className="coin" data-tone={b.tone}>
        {[-4, -2, 0, 2, 4].map((z) => <span key={z} className="coin-edge" style={{ transform: `translateZ(${z}px)` }} />)}
        <span className="medal coin-side">{icon(b)}</span>
        <span className="medal coin-side coin-back"><span className="coin-words"><span>Earned by</span><b>{engraved}</b><span>{date}</span></span></span>
      </span>
    </button>
  );
}
