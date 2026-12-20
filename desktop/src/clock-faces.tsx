import { px } from "./frame";
import type { ClockComponent } from "./schema/theme";

/* The clock's faces (format 6). Every one is sized from `size`, the height of the digital time in screen px, so it scales with the
 * clock the way the digital one does. Colour is currentColor and the font is the clock's own, both set by the clock's box.
 * The preview draws the date line under all of them. Nothing animates: the picture changes only when the minute does. */
export const FACES = [
  { v: "digital", label: "Digital" },
  { v: "stacked", label: "Stacked" },
  { v: "analog", label: "Analog" },
  { v: "ring", label: "Ring" },
  { v: "lcd", label: "LCD" },
] as const;
export type Face = NonNullable<ClockComponent["props"]["face"]>;

/** The hour and minute as the clock shows them, and "AM" or "PM" when it is a 12-hour clock. */
function parts(now: Date, hour12: boolean) {
  const p = Object.fromEntries(new Intl.DateTimeFormat([], { hour: "2-digit", minute: "2-digit", hour12 }).formatToParts(now).map((x) => [x.type, x.value]));
  return { hh: p.hour ?? "", mm: p.minute ?? "", period: hour12 ? (p.dayPeriod ?? "") : "" };
}

/** The four digits an LCD shows, hour then minute. */
export const lcdDigits = (hh: string, mm: string) => [...hh.padStart(2, "0").slice(-2), ...mm.padStart(2, "0").slice(-2)];
/** Which of a digit's seven bars are lit: top, top right, bottom right, bottom, bottom left, top left, middle. */
const LIT: Record<string, string> = { 0: "abcdef", 1: "bc", 2: "abdeg", 3: "abcdg", 4: "bcfg", 5: "acdfg", 6: "acdefg", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
/** Each bar as a line inside a 20 by 36 box. */
const BAR: Record<string, [number, number, number, number]> = { a: [5, 2, 15, 2], b: [18, 5, 18, 15], c: [18, 21, 18, 31], d: [5, 34, 15, 34], e: [2, 21, 2, 31], f: [2, 5, 2, 15], g: [5, 18, 15, 18] };

export function ClockFace({ face, now, hour12, size }: { face: Face | undefined; now: Date; hour12: boolean; size: number }) {
  const { hh, mm, period } = parts(now, hour12);
  if (face === "stacked") return (
    <div data-face="stacked" className="font-semibold tracking-tight" style={{ fontSize: px(size), lineHeight: 0.86 }}>
      <div>{hh}</div>
      <div>{mm}{period && <span style={{ fontSize: "0.3em", marginLeft: "0.2em", fontWeight: 500, opacity: 0.85 }}>{period}</span>}</div>
    </div>
  );
  if (face === "analog") {
    const h = ((now.getHours() % 12) + now.getMinutes() / 60) * 30, m = now.getMinutes() * 6;
    return (
      <div style={{ lineHeight: 0 }}>
        <svg data-face="analog" viewBox="0 0 100 100" style={{ display: "inline-block", width: px(size * 1.9), height: px(size * 1.9), overflow: "visible" }}>
          <circle cx="50" cy="50" r="48" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.4" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="50" y1="6" x2="50" y2={i % 3 ? 10 : 13} stroke="currentColor" strokeWidth={i % 3 ? 1.6 : 2.6} strokeLinecap="round" transform={`rotate(${i * 30} 50 50)`} />
          ))}
          <line data-hand="hour" x1="50" y1="50" x2="50" y2="27" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" transform={`rotate(${h} 50 50)`} />
          <line data-hand="minute" x1="50" y1="50" x2="50" y2="14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" transform={`rotate(${m} 50 50)`} />
          <circle cx="50" cy="50" r="3.4" fill="currentColor" />
        </svg>
      </div>
    );
  }
  if (face === "ring") {
    const d = size * 2.2;
    return (
      <div data-face="ring" style={{ position: "relative", display: "inline-block", width: px(d), height: px(d) }}>
        <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="3.2" />
          {/* pathLength 100 makes the dash length the share of the hour that has passed; it starts at the top */}
          <circle data-arc cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" pathLength="100"
            strokeDasharray={`${(now.getMinutes() / 60) * 100} 100`} transform="rotate(-90 50 50)" />
        </svg>
        <div className="font-semibold tracking-tight" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 1, fontSize: px(size * 0.56) }}>
          <div>{hh}:{mm}</div>
          {period && <div style={{ fontSize: "0.4em", fontWeight: 500, opacity: 0.85, marginTop: "0.15em" }}>{period}</div>}
        </div>
      </div>
    );
  }
  if (face === "lcd") {
    // a small glass panel with a frame, the unlit bars showing faintly behind the lit ones, as on a real LCD
    const x = [8, 32, 64, 88], w = 116 + (period ? 22 : 0);
    return (
      <div style={{ lineHeight: 0 }}>
        <svg data-face="lcd" viewBox={`0 0 ${w} 52`} style={{ display: "inline-block", height: px(size * 1.3), width: px(size * 1.3 * (w / 52)), overflow: "visible" }}>
          <rect x="1.5" y="1.5" width={w - 3} height="49" rx="9" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="3" />
          {lcdDigits(String(hour12 ? now.getHours() % 12 || 12 : now.getHours()), String(now.getMinutes())).map((d, i) => (
            <g key={i} data-digit={d} transform={`translate(${x[i]} 8)`}>
              {Object.entries(BAR).map(([k, [x1, y1, x2, y2]]) => { const on = (LIT[d] ?? "").includes(k); return <line key={k} data-seg={k} data-on={on ? "1" : "0"} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity={on ? 1 : 0.13} strokeWidth="3.6" strokeLinecap="round" />; })}
            </g>
          ))}
          <circle cx="58" cy="20" r="2.2" fill="currentColor" /><circle cx="58" cy="32" r="2.2" fill="currentColor" />
          {period && <text x={w - 9} y="42" textAnchor="end" fontSize="9" fontWeight="700" fill="currentColor">{period}</text>}
        </svg>
      </div>
    );
  }
  return <div className="font-semibold leading-none tracking-tight" style={{ fontSize: px(size) }}>{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12 })}</div>;
}

/** The "Clock face" row's drop-down, shared by Quick edit and the Studio's clock inspector. */
export function FaceSelect({ face, disabled, onChange }: { face: Face | undefined; disabled?: boolean; onChange: (f: Face) => void }) {
  return (
    <select aria-label="Clock face" value={face ?? "digital"} disabled={disabled} onChange={(e) => onChange(e.target.value as Face)}
      className="rounded-md border border-control bg-bg px-2 py-1 text-body text-ink disabled:opacity-50">
      {FACES.map((f) => <option key={f.v} value={f.v}>{f.label}</option>)}
    </select>
  );
}

/** Set the face in a theme being edited. "digital" deletes the key, so a theme that uses nothing else new stays at its older format. */
export function setFace(c: ClockComponent, f: Face) { if (f === "digital") delete c.props.face; else c.props.face = f; }
