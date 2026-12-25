import { useRef, useState } from "react";
import { Link } from "react-router";
import { Flag } from "lucide-react";
import { connected, reportAnswer, reportProfile, REASONS, useCommunity, type Reason, type Told } from "./community";

/*
 * Telling QloudUI that something is wrong: with what someone published (market-detail.tsx), with a person's profile, or with an answer
 * Qloudy gave. One button that opens one short form, where the thing is.
 */
type Why = Partial<Record<Reason, string>>;
const ABOUT_PERSON: Why = { misleading: "They pretend to be someone else", harmful: "They trick or harm people", sexual: REASONS.sexual, hateful: REASONS.hateful, copied: "They use someone else's picture or work", other: REASONS.other };
const ABOUT_ANSWER: Why = { harmful: "It's harmful or dangerous", sexual: REASONS.sexual, hateful: REASONS.hateful, misleading: "It's wrong or misleading", copied: REASONS.copied, other: REASONS.other };

/** named: a report from an account without a name isn't taken. small: under a chat reply. */
export function ReportForm({ label, title, why, hint, fine, named, small, send }: { label: string; /** The button's full name for a screen reader, when the page has several. */ title?: string; why: Why; hint: string; fine: string; named?: boolean; small?: boolean; send: (reason: Reason, note: string) => Promise<Told> }) {
  const me = useCommunity((s) => s.me), [open, setOpen] = useState(false), [reason, setReason] = useState<Reason | "">(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [sent, setSent] = useState(false), [said, setSaid] = useState({ text: "", n: 0 }), told = useRef<HTMLParagraphElement>(null);
  const submit = async () => {
    if (!reason || busy) return;
    setBusy(true); const r = await send(reason, note); setBusy(false);
    setSent(r.ok); setSaid((x) => ({ text: r.say, n: x.n + 1 }));
    if (r.ok) told.current?.focus(); // the form goes: the keyboard stays here, not back at the top
  };
  const field = "mt-1 block w-full rounded-md border border-control bg-bg px-2.5 text-body text-ink outline-none focus:border-accent";
  return (
    <div className={small ? "mt-1" : ""}>
      {!sent && <button type="button" aria-label={title} aria-expanded={open} onClick={() => setOpen(!open)} className={small ? "-mx-1.5 inline-flex min-h-6 items-center gap-1 rounded-md px-1.5 text-caption text-ink-3 hover:text-ink" : "btn btn-ghost btn-sm -ml-2"}><Flag size={small ? 12 : 14} aria-hidden /> {label}</button>}
      {open && !sent && (!(named ? me?.name : me)
        ? <p className="mt-1 text-body text-ink-2">To report it, first <Link to="/profile" className="text-accent underline">{me ? "pick a name on your Profile" : "sign in on your Profile"}</Link>. {fine}</p>
        : <form className="mt-2 space-y-3 rounded-xl border border-line bg-surface p-4" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
            <label className="block text-caption text-ink-2">What's wrong with it?
              <select required value={reason} onChange={(e) => setReason(e.target.value as Reason)} className={`${field} h-10`}>
                <option value="" disabled>Choose one</option>
                {Object.entries(why).map(([k, say]) => <option key={k} value={k}>{say}</option>)}
              </select>
            </label>
            <label className="block text-caption text-ink-2">{hint}
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={3} className={`${field} resize-y py-1.5`} />
            </label>
            <p className="text-caption text-ink-3">{fine}</p>
            <button type="submit" className="btn btn-secondary btn-sm" aria-disabled={busy}>{busy ? "Sending…" : "Send report"}</button>
          </form>)}
      <p ref={told} tabIndex={-1} role="status" className={`text-body text-ink outline-none ${said.text ? "mt-2" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
    </div>
  );
}

export const ReportPerson = ({ id, name }: { id: string; name: string }) => (
  <ReportForm label="Report this profile" why={ABOUT_PERSON} hint="Anything that helps us check" fine={`${name} isn't told who reported them.`} named send={(reason, note) => reportProfile(id, reason, note)} />
);

/** Under an answer Claude gave. The built-in helper only ever says what QloudUI wrote. */
export const ReportAnswer = ({ asked, answer }: { asked?: string; answer: string }) => (connected()
  ? <ReportForm small label="Report" title="Report this answer" why={ABOUT_ANSWER} hint="Anything that helps us check, such as what the picture shows" fine="This sends QloudUI the answer and your message before it, to read. They're deleted after 90 days." send={(reason, note) => reportAnswer(answer, asked, reason, note)} />
  : null);
