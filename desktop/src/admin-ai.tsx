import { Link } from "react-router";
import { fullDay, italianDay, num, type Numbers } from "./admin-data";

/*
 * Two read-only panels on the admin page: what Qloudy Premium cost (an estimate from token counts, not Anthropic's invoice) and the themes
 * that were reported and are still on the Marketplace. Taking one down is not here: it's done on the server, by whatever the admin RPC allows.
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
        <p className="border-t border-line px-5 py-3 text-caption text-ink-3 max-sm:px-4">An estimate from token counts, so check it against the Anthropic Console. Each member can send {a.cap.memberDay} messages in 24 hours and about {usd(a.cap.memberMonth)} in 31 days. Nothing is sent when a cap is reached: this page is where you see it.</p>
      </> : <p className="px-5 pb-5 text-body text-ink-2 max-sm:px-4">Not counted yet: run the Premium ledger migration (supabase/README.md) and deploy the qloudy and admin functions.</p>}
    </section>
  );
}

export function OpenReports({ n }: { n: Numbers }) {
  const list = n.reports;
  return (
    <section aria-labelledby="rep-h" className={`${panel} overflow-hidden`}>
      <h2 id="rep-h" className={`${h2} px-5 pt-5 pb-3 max-sm:px-4`}>Open reports</h2>
      {!list ? <p className="px-5 pb-5 text-body text-ink-2 max-sm:px-4">Not shown yet: run the ledger migration and deploy the admin function.</p>
        : list.length ? <table className="admin-table">
          <thead><tr><th scope="col">Theme</th><th scope="col">Why</th><th scope="col" className="text-right">Reports</th><th scope="col" className="text-right">Last</th></tr></thead>
          <tbody>{list.map((r) => (
            <tr key={r.theme}>
              <th scope="row" className="max-w-0 truncate text-ink"><Link to={`/market/theme/${r.theme}`} className="underline-offset-2 hover:underline">{r.name}</Link></th>
              <td title={r.note ?? undefined}>{r.reasons.map((x) => REASON[x] ?? x).join(", ")}</td>
              <td className="text-right text-ink">{num(r.reports)}</td>
              <td className="text-right">{fullDay(italianDay(r.last))}</td>
            </tr>
          ))}</tbody>
        </table> : <p className="px-5 pb-5 text-body text-ink-2 max-sm:px-4">No open reports. A theme that was reported and taken down is not listed.</p>}
    </section>
  );
}
