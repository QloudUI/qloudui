import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { encode } from "uqr";
import { Link2, RotateCcw } from "lucide-react";
import { Cloud } from "./cloud";

/*
 * Sharing a profile or a theme: the card turns over, and its back is a QR code that opens the same thing on qloudui.com.
 * Always the public website, even from the app or a copy on this computer: a phone has to be able to open it.
 */
const SITE = "https://qloudui.com/app/";
export const profileUrl = (id: string) => `${SITE}#/profile?id=${id}`;
export const themeUrl = (id: string) => `${SITE}#/market?theme=${id}`;

/**
 * A QR code as raindrops: a dot for each dark square, except the three corner eyes (drawn as rounded squares) and a gap in the
 * middle for the cloud. Level M can lose about 15% and still be read; the gap takes under 4%, and the spare that level Q adds
 * would cost more in smaller dots than it gives back. The dots touch: with gaps between them scanners miss more often.
 */
export function drops(url: string) {
  const { size, data } = encode(url, { ecc: "M", border: 0 });
  const gap = Math.floor(size / 10), mid = (size - 1) / 2;
  const eye = (x: number, y: number) => (x < 7 || x >= size - 7) && y < 7 || x < 7 && y >= size - 7;
  let d = "";
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++)
    if (data[y][x] && !eye(x, y) && !(Math.abs(x - mid) <= gap && Math.abs(y - mid) <= gap)) d += `M${x} ${y + 0.5}a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0`;
  return { size, gap: gap * 2 + 1, d };
}

function QrCode({ url, label }: { url: string; label: string }) {
  const { size, gap, d } = useMemo(() => drops(url), [url]);
  return (
    <div className="qr-tile">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="block size-full">
        <path d={d} fill="currentColor" />
        {[[0, 0], [size - 7, 0], [0, size - 7]].map(([x, y]) => (
          <g key={`${x} ${y}`}>
            <rect x={x + 0.5} y={y + 0.5} width="6" height="6" rx="1.9" fill="none" stroke="currentColor" />
            <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.95" fill="currentColor" />
          </g>
        ))}
      </svg>
      <span className="qr-cloud" style={{ width: `${((gap - 1) / (size + 8)) * 100}%` /* the tile's padding is 4 squares a side, the quiet edge a scanner needs */ }}><Cloud kind="tile" className="block! size-full" /></span>
    </div>
  );
}

/** A card with something on its back. The side facing away is inert, so neither the keyboard nor a screen reader lands on it. */
export function Flip({ className = "", front, back }: { className?: string; front: (turn: () => void) => ReactNode; back: (turn: () => void) => ReactNode }) {
  const [turned, setTurned] = useState(false), [seen, setSeen] = useState(false), box = useRef<HTMLDivElement>(null);
  const turn = () => { setSeen(true); setTurned((t) => !t); };
  // the button you pressed is on the side that left: put the keyboard on its partner
  useEffect(() => { if (seen) box.current?.querySelector<HTMLElement>(`[data-turn="${turned ? "back" : "front"}"]`)?.focus({ preventScroll: true }); }, [turned, seen]);
  return (
    <div ref={box} className={`flip ${className}`} data-turned={turned || undefined} onKeyDown={(e) => { if (turned && e.key === "Escape") { e.stopPropagation(); turn(); } }}>
      <div className="flip-card">
        <div className="flip-side" inert={turned}>{front(turn)}</div>
        <div className="flip-side flip-back" inert={!turned}>{seen && back(turn)}</div>
      </div>
    </div>
  );
}

/** The back of a card: its own picture (or sky) out of focus, the code, and a way to copy the link. Pressing the back itself turns it over again. */
export function QrBack({ url, name, wall, face, wide, turn }: { url: string; name: string; wall?: string | null; face?: string | null; wide?: boolean; turn: () => void }) {
  const [said, setSaid] = useState("");
  const copy = () => Promise.resolve().then(() => navigator.clipboard.writeText(url)).then(() => setSaid("Link copied."), () => setSaid("The link couldn't be copied."));
  return (
    <div className="qr-back" data-wide={wide || undefined} onClick={(e) => { if (!(e.target as Element).closest("button")) turn(); }}>
      {wall && <img src={wall} alt="" className="qr-wall" />}
      <QrCode url={url} label={`QR code that opens ${name}`} />
      <div className="qr-words">
        {face && <img src={face} alt="" className="qr-face" />}
        <p className="qr-name">{name}</p>
        <p role="status" className="text-[12px]">{said || (wide ? "Point a phone's camera at the code to open it on qloudui.com." : "Scan with a phone")}</p>
        <div className="qr-acts">
          <button type="button" className="qr-btn" onClick={copy}><Link2 size={14} aria-hidden /> Copy link</button>
          <button type="button" className="qr-btn" data-turn="back" aria-label={`Turn ${name} back over`} title="Turn back over" onClick={turn}><RotateCcw size={14} aria-hidden /></button>
        </div>
      </div>
    </div>
  );
}
