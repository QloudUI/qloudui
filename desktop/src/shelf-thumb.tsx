import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PartLook, inks, plateStyle, useDockReadings, type Colours } from "./dock-look";
import { fetchItem, looksOf, type Source } from "./catalogue";
import { sceneCss } from "./wallpapers";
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
  const now = useMemo(() => new Date(), []), readings = useDockReadings(look, now), c = inks(look, base);
  return (
    <div style={{ position: "relative", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: "4%", color: c.text, background: `${c.surface}cc`, border: `1px solid ${c.text}22`, ...style, ...plateStyle(look, base) }}>
      <PartLook item={look} colours={base} readings={readings} />
      {children}
    </div>
  );
}

const Tiles = ({ c, n, size, on = 3 }: { c: Colours; n: number; size: string; on?: number }) => <>{Array.from({ length: n }, (_, i) => <span key={i} style={tile(c, i < on, size)} />)}</>;

function Mock({ kind, look, c }: { kind: PartKind; look: PartItem; c: Colours }) {
  const k = inks(look, c), { w, h } = look.look.box;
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
  return <Piece look={look} base={c} style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", ...(wide ? { width: "64%", aspectRatio: `${w} / ${h}` } : { height: "70%", aspectRatio: `${w} / ${h}` }) }}>{null}</Piece>;
}

const stand = (c: Colours): CSSProperties => ({ position: "absolute", inset: 0, background: `linear-gradient(150deg, ${c.accent}33, ${c.surface} 55%, #0d1018)` });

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
  const { ref, seen, url, item } = state;
  const parts = useMemo(() => (item && item !== "failed" ? looksOf(item) : {}), [item]), kinds = Object.keys(parts) as PartKind[];
  const c = item && item !== "failed" && item.kind === "theme" ? item.palette : COLOURS;
  return (
    <div ref={ref} data-thumb={entry.id} className="theme-pic" style={{ overflow: "hidden", cursor: "default" }}>
      {seen && url ? <img src={url} alt="" loading="lazy" className="size-full object-cover" /> : item && item !== "failed" && item.kind === "wallpaper" ? (
        <div aria-hidden style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 2 }}>
          {item.scenes.slice(0, 4).map((s, i) => <span key={i} style={{ background: sceneCss(s) }} />)}
        </div>
      ) : kinds.length ? (
        <div aria-hidden style={stand(c)}>
          {(THEME_PARTS as readonly PartKind[]).concat("widget").filter((k) => parts[k]).map((k) => <Mock key={k} kind={k} look={parts[k]!} c={c} />)}
        </div>
      ) : item === "failed" ? <span className="text-[12px] text-ink-3">Couldn't load</span> : null}
    </div>
  );
}
