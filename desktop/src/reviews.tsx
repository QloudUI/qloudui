import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Flag, Star } from "lucide-react";
import { Loading, LoadFailed } from "./pages";
import { average, many } from "./market-facts";
import { removeReview, reportReview, reviewsOf, saveReview, useCommunity, WORDS_MAX, type Listed, type Review } from "./community";

const DAY = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); // the server sends a day, not a moment

/** Stars as one picture: a screen reader hears the number once. */
export const Stars = ({ n, size = 14 }: { n: number; size?: number }) => (
  <span role="img" aria-label={`${n} out of 5 stars`} className="inline-flex gap-0.5 align-[-2px] text-accent">
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} aria-hidden fill={i <= Math.round(n) ? "currentColor" : "none"} />)}
  </span>
);

/** Your own review: five radios drawn as stars, and a few words. */
function Form({ t, mine, done }: { t: Listed; mine?: Review; done: (say: string, saved: boolean) => void }) {
  const [stars, setStars] = useState(mine?.stars ?? 0), [words, setWords] = useState(mine?.words ?? ""), [busy, setBusy] = useState(false);
  const run = async (job: Promise<string>, good: string) => { setBusy(true); const no = await job; setBusy(false); done(no || good, !no); };
  return (
    <form className="mt-4 space-y-3 rounded-xl border border-line bg-surface p-4" onSubmit={(e) => { e.preventDefault(); if (stars && !busy) void run(saveReview(t.id, stars, words), mine ? "Your review is changed." : "Your review is up."); }}>
      <fieldset>
        <legend className="text-caption text-ink-2">{mine ? "Change your review" : "Your review"}</legend>
        <div className="mt-1 flex">
          {[1, 2, 3, 4, 5].map((i) => (
            <label key={i} className="cursor-pointer rounded-md p-1 text-accent has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent">
              <input type="radio" name="stars" required value={i} checked={stars === i} onChange={() => setStars(i)} className="sr-only" aria-label={`${i} ${i === 1 ? "star" : "stars"}`} />
              <Star size={24} aria-hidden fill={i <= stars ? "currentColor" : "none"} />
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-caption text-ink-2">What should others know? You can leave this empty
        <textarea value={words} onChange={(e) => setWords(e.target.value)} maxLength={WORDS_MAX} rows={3} className="mt-1 block w-full resize-y rounded-md border border-control bg-bg px-2.5 py-1.5 text-body text-ink outline-none focus:border-accent" />
      </label>
      <p className="text-caption text-ink-3">Everyone can read it. Your name is on it unless your profile is hidden.</p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-primary btn-sm" aria-disabled={busy}>{busy ? "Saving…" : mine ? "Save changes" : "Post review"}</button>
        {mine && <button type="button" className="btn btn-secondary btn-sm" aria-disabled={busy} onClick={() => { if (!busy) void run(removeReview(t.id), "Your review is removed."); }}>Remove</button>}
      </div>
    </form>
  );
}

/** What people who installed a theme say about it. Nothing at all on a server without reviews. */
export function Reviews({ t, installed }: { t: Listed; installed: boolean }) {
  const me = useCommunity((s) => s.me), [list, setList] = useState<Review[] | null | string | undefined>(undefined), [said, setSaid] = useState({ text: "", n: 0 }), told = useRef<HTMLParagraphElement>(null);
  const load = useCallback(() => reviewsOf(t.id).then(setList), [t.id]);
  useEffect(() => { void load(); }, [load, me?.id]); // yours is marked as yours once you're signed in
  if (list === null) return null;
  const say = (text: string) => setSaid((x) => ({ text, n: x.n + 1 }));
  const all = Array.isArray(list) ? list : [], mine = all.find((r) => r.yours), on = all.filter((r) => !r.hidden);
  const sum = all.length < 50 ? { reviews: on.length, stars: on.reduce((n, r) => n + r.stars, 0) } : t; // the whole list is here: it's fresher than the number on the theme
  return (
    <section aria-labelledby="reviews-h" className="lg:col-span-2">
      <h3 id="reviews-h" className="text-title font-semibold text-ink">Reviews</h3>
      {list === undefined ? <Loading what="the reviews" /> : typeof list === "string" ? <LoadFailed retry={() => { setList(undefined); void load(); }}>{list}</LoadFailed> : (
        <>
          <p className="mt-1 text-body text-ink-2">{sum.reviews ? <><Stars n={+average(sum)} /> {average(sum)} out of 5, from {many(sum.reviews, "review")}</> : "No one has reviewed it yet."}</p>
          {me?.id === t.owner ? null
            : mine?.hidden ? <p className="mt-3 rounded-lg border border-line bg-surface p-3 text-body text-ink [overflow-wrap:anywhere]">QloudUI took your review off, so only you see it: {mine.hidden}</p>
            : installed && me ? <Form key={mine?.id ?? "new"} t={t} mine={mine} done={(text, saved) => { say(text); if (saved) void load(); /* else what you wrote stays, also when the list can't be read */ told.current?.focus(); }} />
            : <p className="mt-2 text-body text-ink-2">{me ? "Install it to write a review." : <>To write a review, <Link to="/profile" className="text-accent underline">sign in on your Profile</Link> and install it.</>}</p>}
          <p ref={told} tabIndex={-1} role="status" className={`text-body text-ink outline-none ${said.text ? "mt-3" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
          {all.length > 0 && (
            <ul className="mt-4 divide-y divide-line">
              {all.map((r) => {
                const who = r.by ? r.by.username ? `@${r.by.username}` : r.by.name : "Someone with a hidden profile";
                return (
                  <li key={r.id} className="py-4 first:pt-0">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-ink-3">
                      <Stars n={r.stars} />
                      {r.by ? <Link to={`/profile?id=${r.by.id}`} className="text-ink-2 underline-offset-2 hover:underline [overflow-wrap:anywhere]">{who}</Link> : <span>{who}</span>}
                      <span>{DAY.format(new Date(r.at))}</span>
                      {me && !r.yours && <button type="button" className="btn btn-ghost btn-sm ml-auto" aria-label={`Report the review by ${who}`} onClick={() => void reportReview(r.id).then(say)}><Flag size={13} aria-hidden /> Report</button>}
                    </p>
                    {r.words && <p className="mt-1.5 max-w-[68ch] whitespace-pre-line text-body text-ink [overflow-wrap:anywhere]">{r.words}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

/** How a maker's own themes are doing, on their Profile. */
export function MyNumbers({ list }: { list: Listed[] }) {
  const of = list.filter((t) => t.release !== undefined), sum = (k: "installs" | "saves" | "reviews" | "stars") => of.reduce((n, t) => n + (t[k] ?? 0), 0);
  if (!of.length) return null;
  const all = { reviews: sum("reviews"), stars: sum("stars") }, num = "py-2 pl-4 text-right tabular-nums";
  const rating = (t: { reviews?: number; stars?: number }) => (t.reviews ? `${average(t)} (${t.reviews})` : "None yet");
  return (
    <section aria-labelledby="numbers-h" className="min-w-0">
      <h2 id="numbers-h" className="text-title font-semibold text-ink">How your themes are doing</h2>
      <p className="mt-1 text-body text-ink-2">Each account counts once. People who install without signing in aren't counted, so there may be more of them.</p>
      <div className="mt-3 overflow-x-auto" tabIndex={0} role="group" aria-labelledby="numbers-h">
        <table className="w-full min-w-[30rem] text-body text-ink">
          <thead><tr className="border-b border-line text-left text-caption text-ink-3"><th scope="col" className="py-2 font-medium">Theme</th>{["Installs", "Saves", "Rating", "Updates"].map((h) => <th key={h} scope="col" className={`${num} font-medium`}>{h}</th>)}</tr></thead>
          <tbody>
            {of.map((t) => <tr key={t.id} className="border-b border-line"><th scope="row" className="max-w-56 truncate py-2 text-left font-medium"><Link to={`/market/theme/${t.id}`} className="underline-offset-2 hover:underline">{t.name}</Link></th><td className={num}>{t.installs}</td><td className={num}>{t.saves}</td><td className={num}>{rating(t)}</td><td className={num}>{t.release! - 1}</td></tr>)}
          </tbody>
          {of.length > 1 && <tfoot><tr className="font-semibold"><th scope="row" className="py-2 text-left">All of them</th><td className={num}>{sum("installs")}</td><td className={num}>{sum("saves")}</td><td className={num}>{rating(all)}</td><td className={num}>{of.reduce((n, t) => n + t.release! - 1, 0)}</td></tr></tfoot>}
        </table>
      </div>
    </section>
  );
}
