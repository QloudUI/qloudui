import { download } from "./bundle";
import { removeAside, useUnopened } from "./unopened";

/*
 * Saved themes this version can't open (unopened.ts). They are kept, not deleted: the person can export each one as a file or remove it.
 */
export function UnopenedNote() {
  const items = useUnopened((s) => s.items), n = items.length;
  if (!n) return null;
  return (
    <section aria-labelledby="unopened-h" className="rounded-xl border border-line bg-surface p-4 shadow-[var(--edge)]">
      <h2 id="unopened-h" className="text-body font-semibold text-ink">{n === 1 ? "1 saved theme couldn't be opened" : `${n} saved themes couldn't be opened`}</h2>
      <p className="mt-1 text-body text-ink-2">This version of QloudUI can't read {n === 1 ? "it" : "them"}, but nothing was deleted. Export {n === 1 ? "it" : "each one"} as a file to keep {n === 1 ? "it" : "them"}, or remove {n === 1 ? "it" : "them"}.</p>
      <ul className="mt-2 divide-y divide-line">
        {items.map((x) => (
          <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-body">
            <span className="min-w-0 text-ink [overflow-wrap:anywhere]">{x.name || "A theme"} <span className="text-ink-3">from {x.from}</span></span>
            <span className="flex gap-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => download(new Blob([x.raw], { type: "application/json" }), `${(x.name || "theme").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "theme"}-unopened.json`)}>Export the file</button>
              <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${x.name || "this theme"} for good`} onClick={() => removeAside(x.id)}>Remove</button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
