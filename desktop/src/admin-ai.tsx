import { Fragment, useState } from "react";
import { Link } from "react-router";
import { fullDay, italianDay, num, type Numbers } from "./admin-data";
import { adminTakeDown } from "./community";
import type { Takedown } from "../supabase/functions/_shared/admin.ts";

/*
 * What Qloudy Premium cost (an estimate from token counts, not Anthropic's invoice), and what people reported: the themes still on the
 * Marketplace, which can be taken down here, and the profiles, reviews and answers. A review is hidden in the SQL editor (supabase/README.md).
 */
const panel = "rounded-xl border border-line bg-surface shadow-[var(--edge)]";
const h2 = "font-display text-[17px] font-semibold tracking-[-0.01em] text-ink";
const usd = (n: number) => `$${n.toFixed(2)}`;
const REASON: Record<string, string> = { harmful: "harmful", copied: "copies someone's work", sexual: "sexual", hateful: "hateful", misleading: "misleading", other: "other" };

export function AiCost({ n }: { n: Numbers }) {
  const a = n.ai;
  return (
    <section aria-labelledby="ai-h" className={`${panel} overflow-hidden`}>
      <h2 id="ai-h" className={`${h2} px-5 pt-5 pb-3 max-sm:px-4`}>Premium chat cost</h2>
      {a ? <>
        <p className="px-5 pb-3 text-body text-ink-2 max-sm:px-4">
          {usd(a.today)} today of the {usd(a.cap.day)} cap, {num(a.messages_today)} {a.messages_today === 1 ? "answer" : "answers"}. {usd(a.month)} in the last 31 days. {a.today >= a.cap.day ? "Premium is resting for today." : ""}
        </p>
        {a.top.length > 0 && <table className="admin-table">
          <thead><tr><th scope="col">Most this month</th><th scope="col" className="text-right">Answers</th><th scope="col" className="text-right">Cost</th></tr></thead>
          <tbody>{a.top.map((t, i) => <tr key={i}><th scope="row" className="max-w-0 truncate text-ink" title={t.name}>{t.name}</th><td className="text-right">{num(t.messages)}</td><td className="text-right text-ink">{usd(t.usd)}</td></tr>)}</tbody>
        </table>}
        <p className="border-t border-line px-5 py-3 text-caption text-ink-3 max-sm:px-4">An estimate from token counts, so check it against the Anthropic Console. Each member can send {a.cap.memberDay} messages in 24 hours and about {usd(a.cap.memberMonth)} in 31 days. An email comes when half of a day's cap is spent.</p>
        <p className="border-t border-line px-5 py-3 text-body text-ink-2 max-sm:px-4"><b className="text-ink">To do for whoever owns the AI key:</b> set a monthly limit in that Claude account too. It stops the bill even if our own cap fails. {usd(a.cap.day * 5)}, five full days of the cap, is a good start. <a href="https://platform.claude.com/spending/spend-limits" target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">Set or check the limit</a></p>
      </> : <p className="px-5 pb-5 text-body text-ink-2 max-sm:px-4">Not counted yet: run the Premium ledger migration (supabase/README.md) and deploy the qloudy and admin functions.</p>}
    </section>
  );
}

type Run = (what: Takedown) => Promise<void>;
/** One take down at a time: what the server said about the last one stands under the panel's title. */
function useTakeDown(again: () => void): [run: Run, busy: boolean, said: string] {
  const [busy, setBusy] = useState(false), [said, setSaid] = useState("");
  return [async (what) => { if (busy) return; setBusy(true); setSaid(""); setSaid(await adminTakeDown(what)); setBusy(false); again(); }, busy, said];
}

export function OpenReports({ n, again }: { n: Numbers; again: () => void }) {
  const list = n.reports, [run, busy, said] = useTakeDown(again), [at, setAt] = useState(""), [why, setWhy] = useState("");
  return (
    <section aria-labelledby="rep-h" className={`${panel} overflow-hidden`}>
      <h2 id="rep-h" className={`${h2} px-5 pt-5 pb-3 max-sm:px-4`}>Open reports</h2>
      <p role="status" className={said ? "px-5 pb-3 text-body text-ink max-sm:px-4" : "sr-only"}>{said}</p>
      {!list ? <p className="px-5 pb-5 text-body text-ink-2 max-sm:px-4">Not shown yet: run the ledger migration and deploy the admin function.</p>
        : list.length ? <table className="admin-table">
          <thead><tr><th scope="col">Theme</th><th scope="col">Why</th><th scope="col" className="text-right">Reports</th><th scope="col" className="text-right max-sm:hidden">Last</th><th scope="col"><span className="sr-only">Take down</span></th></tr></thead>
          <tbody>{list.map((r) => (<Fragment key={r.theme}>
            <tr>
              <th scope="row" className="min-w-28 whitespace-normal text-ink [overflow-wrap:anywhere]"><Link to={`/market/theme/${r.theme}`} className="underline-offset-2 hover:underline">{r.name}</Link></th>
              <td title={r.note ?? undefined}>{r.reasons.map((x) => REASON[x] ?? x).join(", ")}</td>
              <td className="text-right text-ink">{num(r.reports)}</td>
              <td className="text-right max-sm:hidden">{fullDay(italianDay(r.last))}</td>
              <td className="text-right"><button type="button" className="btn btn-ghost btn-sm" aria-label={`Take down ${r.name}`} aria-expanded={at === r.theme} onClick={() => { setAt(at === r.theme ? "" : r.theme); setWhy(""); }}>Take down</button></td>
            </tr>
            {at === r.theme && <tr><td colSpan={5}>
              <form className="flex flex-wrap items-end gap-2 whitespace-normal" onSubmit={(e) => { e.preventDefault(); void run({ takeDown: { theme: r.theme, why: why.trim() } }).then(() => setAt("")); }}>
                <div className="min-w-[200px] flex-1 text-caption text-ink-2"><label htmlFor="why-down">Why, in words its maker reads</label>
                  <input id="why-down" required autoFocus maxLength={300} value={why} onChange={(e) => setWhy(e.target.value)} className="mt-1 block h-9 w-full rounded-md border border-control bg-bg px-2.5 text-body text-ink outline-none focus:border-accent" /></div>
                <button type="submit" className="btn btn-secondary btn-sm" aria-disabled={busy || !why.trim()}>{busy ? "Taking it down…" : "Take it down"}</button>
              </form></td></tr>}
          </Fragment>))}</tbody>
        </table> : <p className="px-5 pb-5 text-body text-ink-2 max-sm:px-4">No open reports. A theme that was reported and taken down is not listed.</p>}
    </section>
  );
}

const KIND = { person: "Profile", answer: "Qloudy's answer", review: "Review" } as const;
/** Reported profiles, reviews and answers, newest first. A report goes by itself after 90 days (migrations/20261230000000_flags.sql); a review's stays while the review does. */
export function OtherReports({ n, again }: { n: Numbers; again: () => void }) {
  const [run, busy, said] = useTakeDown(again);
  const clear = (who: string, name: string, part: "avatar" | "cover") => { if (confirm(`Remove ${name}'s ${part === "avatar" ? "photo" : "cover picture"}? They can put up another one.`)) void run({ clearPicture: { who, part } }); };
  return (
    <section aria-labelledby="flags-h" className={panel}>
      <h2 id="flags-h" className={`${h2} px-5 pt-5 pb-3 max-sm:px-4`}>Reported people, reviews and answers</h2>
      <p role="status" className={said ? "px-5 pb-3 text-body text-ink max-sm:px-4" : "sr-only"}>{said}</p>
      {!n.flags ? <p className="px-5 pb-5 text-body text-ink-2 max-sm:px-4">Not shown yet: run the flags migration and deploy the admin function.</p>
        : n.flags.length ? <ul>{n.flags.map((f) => (
          <li key={f.kind + f.id} className="space-y-1.5 border-t border-line px-5 py-3 text-body text-ink-2 [overflow-wrap:anywhere] max-sm:px-4">
            <p className="flex flex-wrap items-baseline gap-x-3"><span className="font-medium text-ink">{KIND[f.kind]}{f.kind !== "answer" && f.title && <>: <Link to={f.kind === "person" ? `/profile?id=${f.at}` : `/market/theme/${f.at}`} className="underline underline-offset-2">{f.title}</Link></>}</span>
              <span className="text-caption text-ink-3">{[f.reasons.map((x) => REASON[x] ?? x).join(", "), f.reports > 1 && `${num(f.reports)} reports`, fullDay(italianDay(f.last))].filter(Boolean).join(" · ")}</span></p>
            {f.kind === "answer" && f.title && <p>Asked: {f.title}</p>}
            {f.text && <p tabIndex={0} role="group" aria-label="What was reported" className="max-h-48 overflow-y-auto whitespace-pre-line">{f.text}</p>}
            {f.note && <p className="text-ink">Note: {f.note}</p>}
            {f.kind === "person" && <p className="flex flex-wrap gap-2"><button type="button" className="btn btn-secondary btn-sm" aria-label={`Remove photo of ${f.title}`} aria-disabled={busy} onClick={() => clear(f.id, f.title ?? "this person", "avatar")}>Remove photo</button><button type="button" className="btn btn-secondary btn-sm" aria-label={`Remove cover of ${f.title}`} aria-disabled={busy} onClick={() => clear(f.id, f.title ?? "this person", "cover")}>Remove cover</button></p>}
          </li>))}</ul>
        : <p className="px-5 pb-5 text-body text-ink-2 max-sm:px-4">Nothing here.</p>}
    </section>
  );
}
