import { Fragment, useEffect, useId, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { encode } from "uqr";
import { Cloud as CloudIcon, Image as Photo, Link2, QrCode as QrIcon, RotateCcw } from "lucide-react";
import { Cloud } from "./cloud";
import { reduced } from "./motion";
import { deep, dots, facing, other, rest, stage } from "./sculpture";
import { useSpin } from "./spin";

/*
 * Sharing a profile or a theme: the card turns over, and its back is a QR code that opens the same thing on qloudui.com.
 * Always the public website, even from the app or a copy on this computer: a phone has to be able to open it.
 */
const SITE = "https://qloudui.com/app/";
export const profileUrl = (id: string) => `${SITE}#/profile?id=${id}`;
/** The theme's own page. */
const detailUrl = (id: string) => `${SITE}#/market/theme/${id}`;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** The link people share. A community theme's goes through netlify/functions/theme.mts, so a chat or a post shows its name and picture. (Codes made before that point at #/market?theme=, which still works.) */
export const shareUrl = (id: string) => (UUID.test(id) ? `https://qloudui.com/t/${id}` : detailUrl(id));

/**
 * A QR code as raindrops: a dot for each dark square, except the three corner eyes (drawn as rounded squares) and a gap in the
 * middle for the cloud. Level M can lose about 15% and still be read; the gap takes under 4%, and the spare that level Q adds
 * would cost more in smaller dots than it gives back. The dots touch: with gaps between them scanners miss more often.
 */
export function drops(url: string) {
  const { size, data } = encode(url, { ecc: "M", border: 0 });
  const gap = Math.floor((size - 4) / 10), mid = (size - 1) / 2;
  const eye = (x: number, y: number) => (x < 7 || x >= size - 7) && y < 7 || x < 7 && y >= size - 7;
  const dark = data.map((row, y) => row.map((on, x) => on && !(Math.abs(x - mid) <= gap && Math.abs(y - mid) <= gap)));
  const d = dark.flatMap((row, y) => row.map((on, x) => (on && !eye(x, y) ? `M${x} ${y + 0.5}a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0` : ""))).join("");
  return { size, gap: gap * 2 + 1, d, dark };
}

function QrCode({ url, label }: { url: string; label: string }) {
  const { size, gap, d } = useMemo(() => drops(url), [url]);
  return (
    <div className="qr-tile">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="block size-full">
        <path d={d} fill="currentColor" className="qr-dots" />
        <g className="qr-eyes">{[[0, 0], [size - 7, 0], [0, size - 7]].map(([x, y]) => (
          <g key={`${x} ${y}`}>
            <rect x={x + 0.5} y={y + 0.5} width="6" height="6" rx="1.9" fill="none" stroke="currentColor" />
            <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.95" fill="currentColor" />
          </g>
        ))}</g>
      </svg>
      <span className="qr-cloud" style={{ width: `${((gap - 1) / (size + 8)) * 100}%` /* the tile's padding is 4 squares a side, the quiet edge a scanner needs */ }}><Cloud kind="tile" className="block! size-full" /></span>
    </div>
  );
}

type Side = "code" | "photo";
type Back = "photo" | "cloud"; // what the side shows: your photo, or Qloudy without one
const ICON = `${import.meta.env.BASE_URL}favicon.png`; // whoever has no photo gets Qloudy on the other side
/**
 * The QR code as a sculpture of glass drops in a cloud (sculpture.ts). It arrives showing the photo, then turns and falls in line
 * as the code. Drag it to turn it. The flat code lies underneath the whole time: for screen readers, and for a computer that
 * can't draw in 3D.
 */
function Sculpture({ url, label, face, wall, side, onSide, onReady }: { url: string; label: string; face?: string | null; wall?: string | null; side: Side; onSide: (s: Side) => void; onReady: (back: Back | null) => void }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof stage>>(null), light = useRef<[number, number]>([-0.5, 0.6]), ring = useRef(0), arrive = useRef(0), [live, setLive] = useState(false);
  const cloud = useId().replace(/:/g, "");
  const paint = (a: number, wave: number | null = null) => {
    scene.current?.draw(a, light.current, wave);
    const near = `${facing(a)}`; // the rings and the cloud in the middle belong to the code; set only when it changes, since each set restyles the whole card
    if (box.current && box.current.style.getPropertyValue("--near") !== near) box.current.style.setProperty("--near", near);
  };
  const sideAt = (a: number): Side => (a % 360 === 0 ? "code" : "photo");
  const { s, go, hold } = useSpin({
    from: 90, stiff: 30, damp: 8, rest, draw: (a) => { cancelAnimationFrame(ring.current); paint(a); }, onAim: (to) => onSide(sideAt(to)),
    onRest: () => { // the code clicks into place: one ring of light runs out through the drops
      if (reduced() || sideAt(s.current.a) !== "code") return;
      const began = performance.now(), step = (now: number) => { const t = Math.min((now - began) / 900, 1); paint(s.current.a, t < 1 ? t : null); if (t < 1) ring.current = requestAnimationFrame(step); };
      ring.current = requestAnimationFrame(step);
    },
  });
  useEffect(() => {
    let gone = false; const el = canvas.current!, began = performance.now(), still = () => paint(s.current.a);
    const lost = () => { setLive(false); onReady(null); }, see = typeof ResizeObserver === "function" ? new ResizeObserver(still) : null;
    void (async () => {
      const { size, dark } = drops(url), sky = (/[\da-f]{6}/i.exec(getComputedStyle(box.current!).getPropertyValue("--sky"))?.[0] ?? "2d6bf3").match(/../g)!.map((h) => parseInt(h, 16));
      let back: Back = face ? "photo" : "cloud";
      const [photo, cover] = await Promise.all([dots(face || ICON, size).catch(() => { back = "cloud"; return dots(ICON, size); }), wall ? dots(wall, size).catch(() => null) : null]);
      // the ink is the theme's colour, tinted by the cover picture; without one it deepens towards the bottom
      const ink = Array.from({ length: size * size * 4 }, (_, i) => (cover ? cover[i] * 0.3 + sky[i % 4] * 0.7 : sky[i % 4] * (1 - i / (size * size * 8))));
      if (gone) return;
      if (!(scene.current = stage(el, dark, ink, photo))) return onReady(null);
      box.current!.style.color = `rgb(${deep(sky.map((v) => v / 255)).map((v) => Math.round(v * 255)).join(" ")})`;
      const late = reduced() || performance.now() - began > 900; // the flat code has been up for a while: don't take it away from someone scanning it
      if (late) { s.current.a = s.current.to = 0; onSide("code"); }
      still(); setLive(true); onReady(back); see?.observe(el); el.addEventListener("webglcontextlost", lost);
      if (!late) arrive.current = window.setTimeout(() => { s.current.to = Math.round(s.current.to / 360) * 360; onSide("code"); if (!s.current.trail.length) go(); /* in your hand, it goes when you let go */ }, 900 - (performance.now() - began)); // long enough for the card to turn over and the photo to be seen
    })().catch(() => { if (!gone) onReady(null); }); // no pictures, no WebGL: the flat code is already there
    return () => { gone = true; clearTimeout(arrive.current); cancelAnimationFrame(ring.current); see?.disconnect(); el.removeEventListener("webglcontextlost", lost); scene.current?.free(); scene.current = null; };
  }, [url, face, wall]); // eslint-disable-line react-hooks/exhaustive-deps -- a new sculpture only for a new link or picture
  useEffect(() => { // you picked a side, by hand or with the button: that also calls off the arrival
    clearTimeout(arrive.current);
    if (live && !s.current.trail.length && sideAt(s.current.to) !== side) go(other(s.current.to));
  }, [side]); // eslint-disable-line react-hooks/exhaustive-deps
  const shine = (e: PointerEvent) => { // the light comes from your pointer
    if (e.pointerType !== "mouse" || reduced()) return;
    const r = box.current!.getBoundingClientRect();
    const x = e.clientX - r.x - r.width / 2, y = r.y + r.height / 2 - e.clientY, far = Math.hypot(x, y) || 1;
    light.current = [(x / far) * 0.8, (y / far) * 0.8]; // always from a side: a highlight in the middle of a drop is where a scanner looks for ink
    if (!s.current.raf || s.current.a === s.current.to) paint(s.current.a);
  };
  return (
    <div ref={box} className="qr-stage" data-live={live || undefined} {...(live && hold)} onPointerMove={(e) => { hold.onPointerMove(e); shine(e); }}
      onMouseDown={(e) => { if (live) e.preventDefault(); } /* the keyboard stays where it was, so Escape still works */} onClick={(e) => { if (live) e.stopPropagation(); }}>
      <svg aria-hidden viewBox="0 0 100 100" className="qr-bank">
        <defs>
          <radialGradient id={`${cloud}g`} cx=".42" cy=".36" r=".64"><stop offset=".5" stopColor="#fff" /><stop offset="1" stopColor="#bdd4ff" /></radialGradient>
          {[[0.022, 34, 3.2], [0.03, 17, 0.9]].map(([rough, push, soft], i) => (
            <filter key={i} id={`${cloud}${i}`} x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency={rough} numOctaves="4" seed={4 + i} /><feDisplacementMap in="SourceGraphic" scale={push} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation={soft} /></filter>
          ))}
          <g id={`${cloud}p`}><circle cx="8" cy="-4" r="27" /><circle cx="52" cy="-13" r="33" /><circle cx="106" cy="18" r="30" /><circle cx="-12" cy="46" r="27" /><circle cx="110" cy="66" r="29" /><circle cx="-2" cy="96" r="29" /><circle cx="92" cy="104" r="27" /><circle cx="44" cy="112" r="28" /></g>
        </defs>
        <g filter={`url(#${cloud}0)`} fill="#cfe0ff" opacity=".5"><use href={`#${cloud}p`} transform="translate(-17 -7) scale(1.16)" /></g>
        <g filter={`url(#${cloud}1)`}><use href={`#${cloud}p`} fill={`url(#${cloud}g)`} /><rect x="-13" y="-13" width="126" height="126" rx="24" fill="#fff" /></g>
      </svg>
      <QrCode url={url} label={label} />
      <canvas ref={canvas} aria-hidden className="qr-drops" />
    </div>
  );
}

/** A card with something on its back. The side facing away is inert, so neither the keyboard nor a screen reader lands on it. */
export function Flip({ className = "", front, back }: { className?: string; front: (turn: () => void) => ReactNode; back: (turn: () => void) => ReactNode }) {
  const [turned, setTurned] = useState(false), [seen, setSeen] = useState(0), box = useRef<HTMLDivElement>(null);
  const turn = () => { if (!turned) setSeen((n) => n + 1); setTurned(!turned); }; // a fresh back each time, so it arrives each time
  // the button you pressed is on the side that left: put the keyboard on its partner
  useEffect(() => { if (seen) box.current?.querySelector<HTMLElement>(`[data-turn="${turned ? "back" : "front"}"]`)?.focus({ preventScroll: true }); }, [turned, seen]);
  return (
    <div ref={box} className={`flip ${className}`} data-turned={turned || undefined} onKeyDown={(e) => { if (turned && e.key === "Escape") { e.stopPropagation(); turn(); } }}>
      <div className="flip-card">
        <div className="flip-side" inert={turned}>{front(turn)}</div>
        <div className="flip-side flip-back" inert={!turned}>{seen > 0 && <Fragment key={seen}>{back(turn)}</Fragment>}</div>
      </div>
    </div>
  );
}

/** The back of a card: its own picture (or sky) out of focus, the code, and a way to copy the link. Pressing the back itself turns it over again. */
export function QrBack({ url, name, wall, face, wide, turn }: { url: string; name: string; wall?: string | null; face?: string | null; wide?: boolean; turn: () => void }) {
  const [said, setSaid] = useState(""), [side, setSide] = useState<Side>("code");
  const [back, setBack] = useState<Back | null>(), pressed = useRef(false); // undefined: the sculpture is still on its way, and its button keeps its place
  const show = (s: Side) => { setSide(s); if (s !== side) setSaid(""); };
  const copy = () => Promise.resolve().then(() => navigator.clipboard.writeText(url)).then(() => setSaid("Link copied."), () => setSaid("The link couldn't be copied."));
  return (
    <div className="qr-back" data-wide={wide || undefined} onPointerDown={(e) => { pressed.current = !!(e.target as Element).closest(".qr-stage[data-live]"); } /* a drag that ends out here isn't a press */} onClick={(e) => { if (!pressed.current && !(e.target as Element).closest("button")) turn(); }}>
      {wall && <img src={wall} alt="" className="qr-wall" />}
      {wide ? <Sculpture key={`${url} ${face} ${wall}` /* a canvas draws one sculpture: a new photo gets a new one */} url={url} label={`QR code that opens ${name}`} face={face} wall={wall} side={side} onSide={show} onReady={(b) => { setBack(b); if (!b) setSide("code"); }} /> : <QrCode url={url} label={`QR code that opens ${name}`} />}
      <div className="qr-words">
        {face && <img src={face} alt="" className="qr-face" />}
        <p className="qr-name">{name}</p>
        <p role="status" className="text-caption">{said || (!wide ? "Scan with a phone" : side === "code" ? "Scan with a phone to open it on qloudui.com." : "These are the same drops, seen from the side.")}</p>
        {wide && back !== null && <p aria-hidden className="qr-hint" style={{ visibility: back ? undefined : "hidden" }}>Drag the drops to turn them.</p>}
        <div className="qr-acts">
          {wide && back !== null && <button type="button" className="qr-btn" style={{ visibility: back ? undefined : "hidden" }} onClick={() => show(side === "code" ? "photo" : "code")}>{side === "photo" ? <QrIcon size={14} aria-hidden /> : back === "photo" ? <Photo size={14} aria-hidden /> : <CloudIcon size={14} aria-hidden />} Show the {side === "photo" ? "code" : back ?? (face ? "photo" : "cloud")}</button>}
          <button type="button" className="qr-btn" onClick={copy}><Link2 size={14} aria-hidden /> Copy link</button>
          <button type="button" className="qr-btn" data-turn="back" aria-label={`Turn ${name} back over`} title="Turn back over" onClick={turn}><RotateCcw size={14} aria-hidden /></button>
        </div>
      </div>
    </div>
  );
}
