import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { Gift } from "lucide-react";
import { myEarlyBird, useCommunity, type EarlyBird } from "./community";
import { fixtureSource } from "./catalogue";
import { loadOwned } from "./owned";
import { PREMIUM_TEMPLATES } from "./schema/theme";
import { official, use, type Thing } from "./things";
import { ThemeStill } from "./premium-stage";
import { wearPremium } from "./premium-themes";
import { CursorFace } from "./cursor-face";
import { pageOf } from "./thing-card";
import type { PackId } from "./cursor-packs";

/* The two presents of someone who signed up on the New Year countdown (opening/early.js): a Premium cursor and a Premium theme. The server
 * hands them over at midnight where they were (supabase/migrations/20270102000000_early_birds.sql); before that they lie under a cloud. */
const SEEN = "qd-presents-open";
const seen = (id: string) => { try { return localStorage.getItem(SEEN) === id; } catch { return true; } };
const at = (iso: string) => new Date(iso).toLocaleString(undefined, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export function Presents() {
  const id = useCommunity((s) => s.me?.id), [bird, setBird] = useState<EarlyBird | null>(null), [cursor, setCursor] = useState<Thing | null>(null), [open, setOpen] = useState<"seen" | "now" | false>(false), [said, say] = useState("");
  useEffect(() => {
    let here = true;
    setBird(null);
    if (id) void myEarlyBird().then((b) => { if (!here || !b) return; setBird(b); setOpen(seen(id) && "seen"); if (b.given_at) void loadOwned(); }); // asking may just have handed them over
    return () => { here = false; };
  }, [id]);
  const pack = bird?.cursor;
  useEffect(() => { if (pack) void fixtureSource.list().then((l) => { const e = l.find((x) => x.id === pack); setCursor(e ? official(e) : null); }, () => {}); }, [pack]);
  const theme = PREMIUM_TEMPLATES.find((t) => t.metadata.id === bird?.theme);
  if (!id || !bird || !theme || !cursor) return null;
  const mine = !!bird.given_at, shown = mine && open;
  const cloud = (n: number) => shown !== "seen" && <div aria-hidden className="present-cloud" data-gone={shown === "now" || undefined} style={{ "--wait": `${n * 160}ms`, "--off": n ? "40px" : "-40px" } as CSSProperties}><Gift size={30} /></div>;
  return (
    <section aria-labelledby="presents-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="presents-h" className="text-title font-semibold text-ink">Your two presents</h2>
          <p className="mt-0.5 text-body text-ink-2">{mine ? `You were number ${bird.number} to sign up before QloudUI opened. They're yours for good.` : `You're number ${bird.number}. They open on ${at(bird.opens_at)}.`}</p>
        </div>
        {mine && !open && <button type="button" className="btn btn-primary" onClick={() => { setOpen("now"); try { localStorage.setItem(SEEN, id); } catch { /* it asks again next time */ } }}>Open them</button>}
      </div>
      <ul className="grid gap-4 @xl:grid-cols-2">
        {[[theme.metadata.name, "Premium theme", <ThemeStill key="t" t={theme} />, <button key="b" type="button" className="btn btn-primary btn-sm" aria-label={`Use this: ${theme.metadata.name}`} onClick={() => { wearPremium(theme); say(`${theme.metadata.name} is your theme now. Undo brings the last one back.`); }}>Use this</button>] as const,
          [cursor.name, "Premium cursor", <div key="t" className="relative aspect-video overflow-hidden rounded-[10px] border border-line"><CursorFace pack={bird.cursor.replace("cursor-", "") as PackId} /></div>, <button key="b" type="button" className="btn btn-primary btn-sm" aria-label={`Use this: ${cursor.name}`} onClick={() => void use(cursor).then((r) => say(r.say || `${cursor.name} is your cursor now.`))}>Use this</button>] as const].map(([name, what, picture, button], n) => (
          <li key={what}>
            <div aria-hidden className="relative">{picture}{cloud(n)}</div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <div className="min-w-0"><h3 className="truncate text-label font-semibold text-ink">{!shown ? what : n ? <Link to={pageOf(cursor)} className="underline underline-offset-2">{name}</Link> : name}</h3><p className="text-caption text-ink-3">{shown ? what : mine ? "Press Open them" : "Under its cloud until midnight"}</p></div>
              {shown && button}
            </div>
          </li>
        ))}
      </ul>
      <p role="status" className={said ? "mt-3 text-caption text-ink-2" : "sr-only"}>{said}</p>
    </section>
  );
}
