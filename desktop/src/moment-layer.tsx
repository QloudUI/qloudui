import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { X } from "lucide-react";
import { useCommunity } from "./me";
import { cameBack, leave, useMoments, watchConnection, welcome, type Moment } from "./moments";
import { Qloudy } from "./qloudy";
import { useTour } from "./tour-state";

/** Where Qloudy's moments show: low in the window, above the bar for undo and saving, one after the other: the page's title stays free. In the app's own file, not one fetched when needed: being offline is one of them. */
export function MomentLayer() {
  const next = useMoments((s) => s.list[0]), m = useTour((s) => s.on) ? undefined : next; // while Qloudy shows someone around they wait: there is one of him
  useEffect(() => {
    useMoments.setState({ on: true });
    const now = useCommunity.getState().me;
    if (now && cameBack()) welcome(now);
    // signed in just now: they were away at Google's or Discord's page, or the app already knew nobody was
    const offMe = useCommunity.subscribe((s, p) => { if (s.me && !p.me && (cameBack() || p.ready)) welcome(s.me); }), offNet = watchConnection();
    return () => { offMe(); offNet(); useMoments.setState({ on: false, list: [] }); };
  }, []);
  return (
    <>
      <span role="status" className="sr-only">{m && `${m.title}. ${m.words}`}</span>{/* always there, so the words are read out when they come */}
      {m && <Card key={m.key + m.title} m={m} />}
    </>
  );
}

function Card({ m }: { m: Moment }) {
  const [out, setOut] = useState(false), t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const go = () => { clearTimeout(t.current); setOut(true); t.current = setTimeout(() => leave(m.key), 220); };
  const wait = (ms: number) => { clearTimeout(t.current); t.current = setTimeout(go, ms); };
  useEffect(() => { wait(m.ms ?? 7000); return () => clearTimeout(t.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- counted from when it comes
  const hold = () => { if (!out) clearTimeout(t.current); }, let_ = () => { if (!out) wait(2500); }; // pointing at it or tabbing to it keeps it
  return (
    <div data-moment={m.key} data-out={out || undefined} className="moment" onPointerEnter={hold} onPointerLeave={let_} onFocus={hold} onBlur={let_} onKeyDown={(e) => { if (e.key === "Escape") go(); }}>
      <span className="moment-art" data-is={m.is}><Qloudy is={m.is} className="size-24" />{m.medal && <span aria-hidden className="medal moment-medal" data-tone={m.medal.tone}>{m.medal.icon}</span>}</span>
      <div className="min-w-0 flex-1 py-0.5">
        <p aria-hidden className="text-label font-semibold text-ink [overflow-wrap:anywhere]">{m.title}</p>{/* read out above, once */}
        <p aria-hidden className="mt-0.5 text-body text-pretty text-ink-2 [overflow-wrap:anywhere]">{m.words}</p>
        {m.go && <Link to={m.go[0]} onClick={go} className="mt-1.5 inline-block text-body font-semibold text-accent underline-offset-2 hover:underline">{m.go[1]}</Link>}
      </div>
      <button type="button" className="btn btn-ghost btn-icon btn-sm -mr-1 shrink-0 self-start" aria-label="Close" title="Close" onClick={go}><X size={15} aria-hidden /></button>
    </div>
  );
}
