import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PartLook, SAMPLE, SampleCtx, inks, plateStyle, type Colours } from "./dock-look";
import { fetchItem, looksOf, type Source } from "./catalogue";
import { sceneCss } from "./wallpapers";
import { Image } from "lucide-react";
import { THEME_PARTS, type Entry, type Item, type PartItem, type PartKind } from "./schema/catalogue";

/*
 * A card's picture: the item drawn by the same engine that draws it on the desktop, on a plain stand-in for the part it is for
 * (a row of app tiles for a dock, a clock for a taskbar, and so on). Nothing is fetched, parsed or drawn until the card scrolls into
 * view, and a card that is out of view holds no timer. The item is data; the stand-ins are plain shapes, never real app names.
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

const Tiles = ({ c, n, size, on = 3 }: { c: Colours; n: number; size: string; on?: number }) => <>{Array.from({ length: n }, (_, i) => <span key={i} style={tile(c, i < on, size)} />)}</>;

/** A taskbar that stands up on the left: its app tiles in a column, the stacked time at the foot. */
function Rail({ look, c, k, scene }: { look: PartItem; c: Colours; k: Colours; scene?: boolean }) {
  return (
    <Piece look={look} base={c} style={{ position: "absolute", left: scene ? "2.5%" : "5%", bottom: scene ? "6%" : "8%", height: scene ? "88%" : "84%", width: scene ? "7.5%" : "11%", flexDirection: "column", justifyContent: "flex-start", padding: "6% 0", gap: "4%" }}>
      <Tiles c={k} n={4} size="52%" on={1} />
      <span data-rail-clock style={{ marginTop: "auto", display: "flex", flexDirection: "column", alignItems: "center", fontSize: "7px", lineHeight: 1.1, fontVariantNumeric: "tabular-nums", opacity: 0.85 }}><span>10</span><span>24</span></span>
    </Piece>
  );
}

const TASKS = ["Read chapter 4", "Water the plants", "Call home"];
/** The working part of a timer, a to-do list or a photo frame, standing still: the same sizes as on the desktop (catalogue-widgets.tsx). */
function AppFace({ look, c }: { look: PartItem; c: Colours }) {
  const box: CSSProperties = { position: "absolute", inset: 0, boxSizing: "border-box", display: "flex", flexDirection: "column", containerType: "size", color: c.text };
  const pill: CSSProperties = { border: `1px solid ${c.text}40`, borderRadius: 99, padding: "0 0.9em", display: "flex", alignItems: "center", fontWeight: 600 };
  const label = (word: string) => <span style={{ display: "flex", alignItems: "center", gap: "0.5em", color: c.accent, fontWeight: 600 }}><span style={{ width: "0.55em", height: "0.55em", borderRadius: 99, background: c.accent }} />{word}</span>;
  if (look.app === "timer") return (
    <div style={{ ...box, padding: "9% 9% 8%", justifyContent: "space-between" }}>
      <span style={{ display: "flex", justifyContent: "space-between", fontSize: "9cqh" }}>{label("Focus")}<span style={{ opacity: 0.55 }}>{look.minutes?.[0] ?? 25} min</span></span>
      <span style={{ fontSize: "38cqh", fontWeight: 600, lineHeight: 0.9, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{look.minutes?.[0] ?? 25}:00</span>
      <span style={{ display: "flex", alignItems: "center", gap: "4%", height: "17cqh", fontSize: "8.5cqh" }}>
        <span style={{ flex: 1, height: "3.5cqh", borderRadius: 99, background: `${c.text}24` }} />
        <span style={{ ...pill, height: "100%", boxSizing: "border-box", background: c.accent, color: c.surface, borderColor: c.accent }}>Start</span><span style={{ ...pill, height: "100%", boxSizing: "border-box" }}>Reset</span>
      </span>
    </div>
  );
  if (look.app === "todo") return (
    <div style={{ ...box, padding: "7% 8%", gap: "3%" }}>
      <span style={{ fontSize: "8.5cqh", display: "flex", justifyContent: "space-between" }}>{label("To do")}<span style={{ opacity: 0.55 }}>2 left</span></span>
      {TASKS.map((x, i) => (
        <span key={x} style={{ display: "flex", alignItems: "center", gap: "5%", fontSize: "9.5cqh", whiteSpace: "nowrap", paddingTop: "3%", borderTop: i ? `1px solid ${c.text}1a` : 0, opacity: i ? 1 : 0.5, textDecoration: i ? "none" : "line-through" }}>
          <span style={{ flex: "none", display: "grid", placeItems: "center", width: "11cqh", height: "11cqh", borderRadius: 99, boxSizing: "border-box", border: i ? `1.5px solid ${c.text}80` : 0, background: i ? "transparent" : c.accent, color: c.surface }}>
            {!i && <svg viewBox="0 0 24 24" width="70%" height="70%" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>}
          </span>{x}
        </span>
      ))}
    </div>
  );
  return <div style={{ ...box, alignItems: "center", justifyContent: "center", gap: "6cqh" }}><Image style={{ width: "18cqh", height: "18cqh", color: c.accent }} strokeWidth={1.6} /><span style={{ fontSize: "8cqh", opacity: 0.7 }}>Your pictures</span></div>;
}

/** `scene`: part of a theme's small desktop. At most one panel, never over the dock or the bar. */
function Mock({ kind, look, c, scene }: { kind: PartKind; look: PartItem; c: Colours; scene?: boolean }) {
  const k = inks(look, c), { w, h } = look.look.box;
  if (scene && kind === "dock") return <Piece look={look} base={c} style={{ position: "absolute", left: "24%", width: "52%", bottom: "17%", height: "14%", padding: "0 3%" }}><Tiles c={k} n={5} size="14%" /></Piece>;
  if (kind === "taskbar" && look.look.box.place === "left") return <Rail look={look} c={c} k={k} scene={scene} />;
  if (scene && kind === "taskbar") return <Piece look={look} base={c} style={{ position: "absolute", left: "3%", right: "3%", bottom: "3.5%", height: "10%", padding: "0 3%", justifyContent: "flex-start" }}><Tiles c={k} n={4} size="5%" on={1} /><span style={{ marginLeft: "auto", fontSize: "7px", opacity: 0.85 }}>10:24</span></Piece>;
  if (scene && kind === "island") return <Piece look={look} base={c} style={{ position: "absolute", top: "5%", left: "50%", translate: "-50% 0", width: "28%", aspectRatio: "5", padding: "0 5%" }}><Tiles c={k} n={2} size="12%" on={1} /></Piece>;
  if (scene && kind === "start") return <Piece look={look} base={c} style={{ position: "absolute", left: "31%", top: "17%", width: "38%", height: "44%", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", padding: "4% 5%", gap: "4%" }}><span style={{ height: "10%", borderRadius: 99, background: `${k.text}1f` }} /><span style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8%", alignContent: "start" }}>{Array.from({ length: 8 }, (_, i) => <span key={i} style={tile(k, i < 2, "100%")} />)}</span></Piece>;
  if (scene && kind === "launcher") return <Piece look={look} base={c} style={{ position: "absolute", left: "27%", top: "20%", width: "46%", height: "34%", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", padding: "4% 5%", gap: "7%" }}><span style={{ height: "24%", borderRadius: 99, background: `${k.text}1f` }} />{[0, 1].map((i) => <span key={i} style={{ height: "14%", width: `${60 - i * 14}%`, borderRadius: 99, background: `${k.text}${i ? "44" : "88"}` }} />)}</Piece>;
  if (kind === "dock") return <Piece look={look} base={c} style={{ position: "absolute", left: "19%", width: "62%", bottom: "14%", height: "28%", padding: "0 3%" }}><Tiles c={k} n={5} size="15%" /></Piece>;
  if (kind === "taskbar") return (
    <Piece look={look} base={c} style={{ position: "absolute", left: "4%", right: "4%", bottom: "10%", height: "17%", padding: "0 3%", justifyContent: "flex-start" }}>
      <Tiles c={k} n={4} size="6%" on={1} /><span style={{ marginLeft: "auto", fontSize: "9px", fontVariantNumeric: "tabular-nums", opacity: 0.85 }}>12:30</span>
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
      <span style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "9%", alignContent: "start" }}>{Array.from({ length: 12 }, (_, i) => <span key={i} style={tile(k, i < 2, "100%")} />)}</span>
    </Piece>
  );
  if (kind === "launcher") return (
    <Piece look={look} base={c} style={{ position: "absolute", left: "17%", top: "18%", width: "66%", height: "64%", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", padding: "5% 6%", gap: "6%" }}>
      <span style={{ height: "20%", borderRadius: 99, background: `${k.text}1f` }} />
      {[0, 1, 2].map((i) => <span key={i} style={{ display: "flex", alignItems: "center", gap: "5%", height: "14%" }}><span style={{ ...tile(k, i === 0, "auto"), height: "100%" }} /><span style={{ height: "30%", width: `${55 - i * 12}%`, borderRadius: 99, background: `${k.text}${i === 0 ? "88" : "44"}` }} /></span>)}
    </Piece>
  );
  // a widget stands alone, as large as its own shape lets it be
  const wide = w / h > 16 / 10 * 0.8;
  return <Piece look={look} base={c} style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", ...(wide ? { width: "64%", aspectRatio: `${w} / ${h}` } : { height: "70%", aspectRatio: `${w} / ${h}` }) }}>{look.app && <AppFace look={look} c={k} />}</Piece>;
}

const stand = (c: Colours): CSSProperties => ({ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 20% 15%, ${c.accent}55, transparent 55%), radial-gradient(ellipse at 85% 80%, ${c.accent}33, transparent 50%), linear-gradient(150deg, ${c.surface}, #0d1018)` });

/** Fetches and checks an item once its card is near the screen; before that, nothing. `url`: a ready-made picture needs no fetch. */
export function useSeenItem(entry: Entry, src: Source) {
  const ref = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false), [item, setItem] = useState<Item | "failed" | null>(null), url = src.previewUrl(entry);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return setSeen(true); // no observer to ask: draw it now
    const io = new IntersectionObserver((hits) => { if (hits.some((h) => h.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "120px" });
    io.observe(ref.current!);
    return () => io.disconnect();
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
