import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PartLook, SAMPLE, SampleCtx, inks, plateStyle, type Colours } from "./dock-look";
import { fetchItem, looksOf, type Source } from "./catalogue";
import { whenCalm } from "./calm";
import { SampleIcon } from "./sample-apps";
import { sceneCss } from "./wallpapers";
import { THEME_PARTS, type Entry, type Item, type PartItem, type PartKind } from "./schema/catalogue";

/*
 * A card's picture: the item drawn by the same engine that draws it on the desktop, on a plain stand-in for the part it is for
 * (a row of example apps for a dock, a clock for a taskbar, and so on). Nothing is fetched, parsed or drawn until the card scrolls into
 * view, and a card that is out of view holds no timer. The item is data; the stand-ins are plain shapes and our own example apps, never a real app's name or icon.
 */
const COLOURS: Colours = { accent: "#5cd2ff", text: "#ffffff", surface: "#1c2230" };
const tile = (c: Colours, on: boolean, size: string): CSSProperties => ({ flex: "none", width: size, aspectRatio: "1", borderRadius: "28%", background: on ? c.accent : `${c.text}33` });

/** A part's surface with its look inside, and the stand-in content on top. */
function Piece({ look, base, style, children }: { look: PartItem; base: Colours; style: CSSProperties; children: ReactNode }) {
  const c = inks(look, base); // a card reads nothing from this PC: sample numbers, no timers
  return (
    <SampleCtx.Provider value={true}>
    <div style={{ position: "relative", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: "4%", color: c.text, background: `${c.surface}cc`, border: `1px solid ${c.text}22`, ...style, ...plateStyle(look, base) }}>
      <PartLook item={look} colours={base} readings={SAMPLE} />
      {children}
    </div>
    </SampleCtx.Provider>
  );
}

/** Example apps in a row: on the accent tile a dock puts behind each one, or bare as a taskbar shows them. */
const Apps = ({ c, n, size, dock }: { c: Colours; n: number; size: string; dock?: boolean }) => <>{Array.from({ length: n }, (_, i) => <span key={i} style={{ ...tile(c, true, size), display: "grid", placeItems: "center", ...(!dock && { background: "none" }) }}><SampleIcon i={i} style={dock ? { width: "72%", height: "72%" } : undefined} /></span>)}</>;
const Tiles = ({ c, n, size, on = 3 }: { c: Colours; n: number; size: string; on?: number }) => <>{Array.from({ length: n }, (_, i) => <span key={i} style={tile(c, i < on, size)} />)}</>;

/** A taskbar that stands up on the left: its app tiles in a column, the stacked time at the foot. */
function Rail({ look, c, k, scene }: { look: PartItem; c: Colours; k: Colours; scene?: boolean }) {
  return (
    <Piece look={look} base={c} style={{ position: "absolute", left: scene ? "2.5%" : "5%", bottom: scene ? "6%" : "8%", height: scene ? "88%" : "84%", width: scene ? "7.5%" : "11%", flexDirection: "column", justifyContent: "flex-start", padding: "6% 0", gap: "4%" }}>
      <Apps c={k} n={4} size="58%" />
      <span data-rail-clock style={{ marginTop: "auto", display: "flex", flexDirection: "column", alignItems: "center", fontSize: "7px", lineHeight: 1.1, fontVariantNumeric: "tabular-nums", opacity: 0.85 }}><span>10</span><span>24</span></span>
    </Piece>
  );
}

const TASKS = ["Read chapter 4", "Water the plants", "Call home"];
/** The working part of a timer, a to-do list or a photo frame, standing still: the same sizes as on the desktop (catalogue-widgets.tsx). */
function AppFace({ look, c }: { look: PartItem; c: Colours }) {
  const box: CSSProperties = { position: "absolute", inset: 0, padding: "9.5%", boxSizing: "border-box", display: "flex", flexDirection: "column", containerType: "size", color: c.text }, O = "#ff9500";
  const round = (bg: string, fg: string): CSSProperties => ({ width: "24cqh", height: "24cqh", borderRadius: 99, background: bg, color: fg, display: "grid", placeItems: "center" });
  if (look.app === "timer") return (
    <div style={{ ...box, justifyContent: "space-between" }}>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "8.5cqh", fontWeight: 600 }}>
        <svg viewBox="0 0 36 36" style={{ width: "17cqh", height: "17cqh" }}><circle cx="18" cy="18" r="15" fill="none" stroke={c.text} strokeOpacity={0.16} strokeWidth="4.5" /><circle cx="18" cy="18" r="15" fill="none" stroke={O} strokeWidth="4.5" /></svg>
        <span style={{ color: O }}>Focus</span>
      </span>
      <span style={{ fontSize: "30cqh", fontWeight: 300, lineHeight: 0.9, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{look.minutes?.[0] ?? 25}:00</span>
      <span style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={round(`${c.text}26`, c.text)}><svg viewBox="0 0 24 24" width="46%" height="46%" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M7 7l10 10M17 7 7 17" /></svg></span>
        <span style={round(`${O}40`, O)}><svg viewBox="0 0 24 24" width="46%" height="46%" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
      </span>
    </div>
  );
  if (look.app === "todo") return (
    <div style={{ ...box, gap: "5%" }}>
      <span style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ fontSize: "10cqh", fontWeight: 600, color: O }}>To do</span><span style={{ fontSize: "13cqh", fontWeight: 700 }}>2</span></span>
      {TASKS.map((x, i) => (
        <span key={x} style={{ display: "flex", alignItems: "center", gap: "6%", fontSize: "9cqh", whiteSpace: "nowrap" }}>
          <span style={{ flex: "none", display: "grid", placeItems: "center", width: "12cqh", height: "12cqh", borderRadius: 99, boxSizing: "border-box", border: `1.5px solid ${i ? `${c.text}59` : O}` }}>{!i && <span style={{ width: "62%", height: "62%", borderRadius: 99, background: O }} />}</span>
          <span style={{ opacity: i ? 1 : 0.5 }}>{x}</span>
        </span>
      ))}
    </div>
  );
  if (look.app === "clock") return (
    <div style={{ ...box, padding: "7%", alignItems: "center", justifyContent: "center" }}>
      <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
        <circle cx="50" cy="50" r="50" fill="#fff" />
        {Array.from({ length: 12 }, (_, k) => { const a = ((k + 1) * 30 * Math.PI) / 180; return <text key={k} x={50 + 37 * Math.sin(a)} y={50 - 37 * Math.cos(a)} fontSize="11" fontWeight="500" textAnchor="middle" dominantBaseline="central" fontFamily="system-ui, sans-serif">{k + 1}</text>; })}
        <line x1="50" y1="50" x2="50" y2="28" stroke="#000" strokeWidth="3.6" strokeLinecap="round" transform="rotate(304.5 50 50)" /><line x1="50" y1="50" x2="50" y2="16" stroke="#000" strokeWidth="2.4" strokeLinecap="round" transform="rotate(54 50 50)" />
        <line x1="50" y1="58" x2="50" y2="9" stroke={O} strokeWidth="1.1" strokeLinecap="round" transform="rotate(216 50 50)" /><circle cx="50" cy="50" r="2.4" /><circle cx="50" cy="50" r="1.1" fill={O} />
      </svg>
    </div>
  );
  // Photos, as Apple shows it: a picture edge to edge with its caption on it (a drawn landscape here, as the real pictures are on the person's own PC)
  return (
    <div style={{ ...box, padding: 0, overflow: "hidden", borderRadius: "inherit", background: "linear-gradient(180deg, #f6b26b, #f9d9a6 55%, #a9c6e3)" }}>
      <svg aria-hidden viewBox="0 0 364 170" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <circle cx="250" cy="92" r="22" fill="#fff4d6" />
        <path d="M0 118 C60 92 110 100 170 116 S290 96 364 112 V170 H0Z" fill="#5b7fa6" /><path d="M0 140 C80 120 150 128 220 142 S320 130 364 138 V170 H0Z" fill="#2f4c6e" />
      </svg>
      <span style={{ position: "absolute", left: "7%", bottom: "9%", color: "#fff", fontSize: "9cqh", fontWeight: 600, textShadow: "0 1px 6px rgba(0,0,0,.35)" }}>Your pictures</span>
    </div>
  );
}

/** `scene`: part of a theme's small desktop. At most one panel, never over the dock or the bar. */
function Mock({ kind, look, c, scene }: { kind: PartKind; look: PartItem; c: Colours; scene?: boolean }) {
  const k = inks(look, c), { w, h } = look.look.box;
  if (scene && kind === "dock") return <Piece look={look} base={c} style={{ position: "absolute", left: "24%", width: "52%", bottom: "17%", height: "14%", padding: "0 3%" }}><Apps c={k} n={5} size="14%" dock /></Piece>;
  if (kind === "taskbar" && look.look.box.place === "left") return <Rail look={look} c={c} k={k} scene={scene} />;
  if (scene && kind === "taskbar") return <Piece look={look} base={c} style={{ position: "absolute", left: "3%", right: "3%", bottom: "3.5%", height: "10%", padding: "0 3%", justifyContent: "flex-start" }}><Apps c={k} n={4} size="5.5%" /><span style={{ marginLeft: "auto", fontSize: "7px", opacity: 0.85 }}>10:24</span></Piece>;
  if (scene && kind === "island") return <Piece look={look} base={c} style={{ position: "absolute", top: "5%", left: "50%", translate: "-50% 0", width: "28%", aspectRatio: "5", padding: "0 5%" }}><Tiles c={k} n={2} size="12%" on={1} /></Piece>;
  if (scene && kind === "start") return <Piece look={look} base={c} style={{ position: "absolute", left: "31%", top: "17%", width: "38%", height: "44%", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", padding: "4% 5%", gap: "4%" }}><span style={{ height: "10%", borderRadius: 99, background: `${k.text}1f` }} /><span style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8%", alignContent: "start" }}><Apps c={k} n={8} size="100%" /></span></Piece>;
  if (scene && kind === "launcher") return <Piece look={look} base={c} style={{ position: "absolute", left: "27%", top: "20%", width: "46%", height: "34%", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", padding: "4% 5%", gap: "7%" }}><span style={{ height: "24%", borderRadius: 99, background: `${k.text}1f` }} />{[0, 1].map((i) => <span key={i} style={{ height: "14%", width: `${60 - i * 14}%`, borderRadius: 99, background: `${k.text}${i ? "44" : "88"}` }} />)}</Piece>;
  if (kind === "dock") return <Piece look={look} base={c} style={{ position: "absolute", left: "19%", width: "62%", bottom: "14%", height: "28%", padding: "0 3%" }}><Apps c={k} n={5} size="15%" dock /></Piece>;
  if (kind === "taskbar") return (
    <Piece look={look} base={c} style={{ position: "absolute", left: "4%", right: "4%", bottom: "10%", height: "17%", padding: "0 3%", justifyContent: "flex-start" }}>
      <Apps c={k} n={4} size="6.5%" /><span style={{ marginLeft: "auto", fontSize: "9px", fontVariantNumeric: "tabular-nums", opacity: 0.85 }}>12:30</span>
    </Piece>
  );
  if (kind === "island") return (
    <Piece look={look} base={c} style={{ position: "absolute", top: "12%", left: "50%", translate: "-50% 0", width: "46%", aspectRatio: `${Math.max(2.2, Math.min(w / h, 6))}`, padding: "0 6%" }}>
      <Tiles c={k} n={2} size="9%" on={1} /><span style={{ width: "30%", height: "9%", borderRadius: 99, background: `${k.text}55` }} />
    </Piece>
  );
  if (kind === "start") return (
    <Piece look={look} base={c} style={{ position: "absolute", left: "26%", top: "8%", width: "48%", height: "84%", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", padding: "6% 7%", gap: "5%" }}>
      <span style={{ height: "9%", borderRadius: 99, background: `${k.text}1f` }} />
      <span style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "9%", alignContent: "start" }}><Apps c={k} n={12} size="100%" /></span>
    </Piece>
  );
  if (kind === "launcher") return (
    <Piece look={look} base={c} style={{ position: "absolute", left: "17%", top: "18%", width: "66%", height: "64%", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", padding: "5% 6%", gap: "6%" }}>
      <span style={{ height: "20%", borderRadius: 99, background: `${k.text}1f` }} />
      {[0, 1, 2].map((i) => <span key={i} style={{ display: "flex", alignItems: "center", gap: "5%", height: "14%" }}><SampleIcon i={i} style={{ width: "auto", height: "100%", aspectRatio: "1" }} /><span style={{ height: "30%", width: `${55 - i * 12}%`, borderRadius: 99, background: `${k.text}${i === 0 ? "88" : "44"}` }} /></span>)}
    </Piece>
  );
  // a widget stands alone, as large as its own shape lets it be
  const wide = w / h > 16 / 10 * 0.8;
  const apple = { ...c, surface: "#1c1c1e", text: "#ffffff" }; // Apple's dark widget card, as catalogue-widgets.tsx draws it on a dark theme
  return <Piece look={look} base={apple} style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", border: 0, ...(wide ? { width: "64%", aspectRatio: `${w} / ${h}` } : { height: "70%", aspectRatio: `${w} / ${h}` }) }}>{look.app && <AppFace look={look} c={inks(look, apple)} />}</Piece>;
}

const stand = (c: Colours): CSSProperties => ({ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 20% 15%, ${c.accent}55, transparent 55%), radial-gradient(ellipse at 85% 80%, ${c.accent}33, transparent 50%), linear-gradient(150deg, ${c.surface}, #0d1018)` });

/** Fetches and checks an item once its card is near the screen; before that, nothing. `url`: a ready-made picture needs no fetch. */
export function useSeenItem(entry: Entry, src: Source) {
  const ref = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false), [item, setItem] = useState<Item | "failed" | null>(null), url = src.previewUrl(entry);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return setSeen(true); // no observer to ask: draw it now
    let back = () => {};
    const io = new IntersectionObserver((hits) => { back(); if (hits[hits.length - 1].isIntersecting) back = whenCalm(() => { io.disconnect(); setSeen(true); }); }, { rootMargin: "300px", scrollMargin: "300px" });
    io.observe(ref.current!);
    return () => { back(); io.disconnect(); };
  }, []);
  useEffect(() => {
    if (!seen || url) return;
    let here = true;
    void fetchItem(src, entry).then((v) => { if (here) setItem(v.ok ? v.item : "failed"); });
    return () => { here = false; };
  }, [seen, url, src, entry]);
  return { ref, seen, url, item };
}

/** A card's picture. A theme shows its parts together on one small desktop. */
export function Thumb({ entry, state }: { entry: Entry; state: ReturnType<typeof useSeenItem> }) {
  const { ref, url, item } = state;
  const parts = useMemo(() => (item && item !== "failed" ? looksOf(item) : {}), [item]), kinds = Object.keys(parts) as PartKind[];
  const c = item && item !== "failed" && item.kind === "theme" ? item.palette : COLOURS;
  return (
    <div ref={ref} data-thumb={entry.id} className="theme-pic" style={{ overflow: "hidden", cursor: "default" }}>
      {url ? <img src={url} alt="" loading="lazy" className="size-full object-cover" /> : item && item !== "failed" && item.kind === "wallpaper" ? (
        <div aria-hidden style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 2 }}>
          {item.scenes.slice(0, 4).map((s, i) => <span key={i} style={{ background: sceneCss(s) }} />)}
        </div>
      ) : kinds.length ? (
        <div aria-hidden style={item && item !== "failed" && item.kind === "theme" && item.scenes ? { position: "absolute", inset: 0, background: sceneCss(item.scenes[1]) } : stand(c)}>
          {item && item !== "failed" && item.kind === "theme"
            ? // a small desktop: the island on top, one panel (Start, else the launcher) in the middle, then the dock and the bar
              (["island", parts.start ? "start" : "launcher", "dock", "taskbar"] as PartKind[]).filter((k) => parts[k]).map((k) => <Mock key={k} kind={k} look={parts[k]!} c={c} scene />)
            : (THEME_PARTS as readonly PartKind[]).concat("widget").filter((k) => parts[k]).map((k) => <Mock key={k} kind={k} look={parts[k]!} c={c} />)}
        </div>
      ) : item === "failed" ? <span className="text-caption text-ink-3">Couldn't load</span> : null}
    </div>
  );
}
