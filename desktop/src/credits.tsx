import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Credit, LICENCES, type Asset, type Theme } from "./schema/theme";
import { useDraft } from "./theme-state";
import { ownAssets } from "./bundle";
import { usePictures } from "./pictures";
import { nameChange } from "./change-words";

/*
 * Credits (theme format 8): who made a theme's files, under which licence and where they came from. It's what the theme's maker wrote;
 * the app never checks it and never fetches the source. The list shows wherever a theme's details do; the editor is on the Files page.
 */
export const LICENCE: Record<(typeof LICENCES)[number], string> = {
  "own-work": "Own work", cc0: "CC0", "public-domain": "Public domain", "cc-by-4.0": "CC BY 4.0", "cc-by-sa-4.0": "CC BY-SA 4.0", "cc-by-nc-4.0": "CC BY-NC 4.0",
  "site-licence": "The site's own licence", permission: "Used with permission", unknown: "Licence not known",
};
const words = (c: Credit) => [c.creator && `By ${c.creator}`, c.licence && LICENCE[c.licence]].filter(Boolean).join(", ");
/** A credit as one line of text, its source included. */
export const creditText = (c: Credit) => [words(c), c.source].filter(Boolean).join(", ");

// in the desktop app a link goes to the browser, as on the Profile page: its window must never leave the app
export const outside = (e: MouseEvent<HTMLAnchorElement>) => { if (isTauri()) { e.preventDefault(); void invoke("open_link", { url: e.currentTarget.href }).catch(() => {}); } };

export const hasCredits = (t: Theme) => !!t.metadata.remixOf || t.assets.some((a) => a.credit);
/** The credits a theme carries, read only. Files with the same credit share a line, as a set of 13 cursors does. */
export function CreditList({ t }: { t: Theme }) {
  const by = new Map<string, Asset[]>();
  for (const a of t.assets) if (a.credit) { const k = creditText(a.credit); by.set(k, [...(by.get(k) ?? []), a]); }
  return (
    <ul className="space-y-1 text-body text-ink-2 [overflow-wrap:anywhere]">
      {t.metadata.remixOf && <li>A remix of {t.metadata.remixOf.name}</li>}
      {[...by].map(([k, files]) => {
        const c = files[0].credit!, w = words(c);
        return (
          <li key={k}>{files.map((a) => a.file).join(", ")}: {w}{w && c.source && ", "}
            {/* the whole address is shown, so where it goes is clear before the click */}
            {c.source && <a href={c.source} target="_blank" rel="noreferrer noopener" onClick={outside} onAuxClick={(e) => { if (e.button === 1) outside(e); }} className="text-accent underline underline-offset-2">{c.source}</a>}
          </li>
        );
      })}
    </ul>
  );
}

const WRONG: Record<string, string> = {
  creator: "A name is 1 to 40 characters, with no hidden ones.",
  source: "The source needs a full web address that starts with https://, up to 300 characters, with no sign-in details in it.",
};
const field = "mt-1 block w-full rounded-md border border-control bg-bg px-2 py-1 text-body text-ink outline-none focus:border-accent";

function CreditForm({ a, name, onDone }: { a: Asset; name: string; onDone: () => void }) {
  const edit = useDraft((s) => s.edit), [wrong, setWrong] = useState(""), form = useRef<HTMLFormElement>(null), id = `credit-${a.id}`;
  useEffect(() => { form.current?.querySelector("input")?.focus(); }, []);
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const got = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()]).filter(([, v]) => v));
    if (got.source) try { got.source = new URL(got.source).href; } catch { /* not an address: the check below says so */ }
    const c = Object.keys(got).length ? Credit.safeParse(got) : null;
    if (c && !c.success) { const at = String(c.error.issues[0].path[0]); setWrong(at); form.current?.querySelector<HTMLElement>(`[name="${at}"]`)?.focus(); return; }
    edit((d) => {
      const before = structuredClone(d), x = d.assets.find((y) => y.id === a.id);
      if (!x) return;
      if (c) x.credit = c.data; else delete x.credit;
      nameChange(before, d, c ? "Picture credit saved" : "Picture credit taken out");
    });
    onDone();
  };
  const bad = (k: string) => (wrong === k ? { "aria-invalid": true, "aria-describedby": `${id}-wrong` } : {});
  return (
    <form ref={form} onSubmit={save} noValidate aria-label={`Credit for ${name}`} className="mt-3 space-y-3 border-t border-line pt-3">
      <div className="grid gap-3 @xl:grid-cols-3">
        <label className="text-caption text-ink-2">Made by<input name="creator" defaultValue={a.credit?.creator} maxLength={40} autoComplete="off" {...bad("creator")} className={field} /></label>
        <label className="text-caption text-ink-2">Licence
          <select name="licence" defaultValue={a.credit?.licence ?? ""} className={field}><option value="">Not given</option>{LICENCES.map((l) => <option key={l} value={l}>{LICENCE[l]}</option>)}</select>
        </label>
        <label className="text-caption text-ink-2">Source<input name="source" type="text" inputMode="url" defaultValue={a.credit?.source} placeholder="https://" autoComplete="off" {...bad("source")} className={field} /></label>
      </div>
      {wrong && <p id={`${id}-wrong`} role="alert" className="text-caption text-warn">{WRONG[wrong] ?? "This credit can't be saved as it is."}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-primary btn-sm">Save credit</button>
        <button type="button" onClick={onDone} className="btn btn-ghost btn-sm">Cancel</button>
        {a.credit && <span className="text-caption text-ink-3">Empty all three to take the credit out.</span>}
      </div>
    </form>
  );
}

function CreditRow({ a, name }: { a: Asset; name: string }) {
  const [open, setOpen] = useState(false), button = useRef<HTMLButtonElement>(null);
  return (
    <li className="px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className="truncate text-body font-medium text-ink" title={name}>{name}</p><p className="text-caption text-ink-3 [overflow-wrap:anywhere]">{a.credit ? creditText(a.credit) : "No credit yet"}</p></div>
        <button ref={button} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${a.credit ? "Edit credit" : "Add credit"} for ${name}`} className="shrink-0 btn btn-secondary btn-sm">{a.credit ? "Edit credit" : "Add credit"}</button>
      </div>
      {open && <CreditForm a={a} name={name} onDone={() => { setOpen(false); button.current?.focus(); }} />}
    </li>
  );
}

/** Credits for the pictures of the theme you're working on. The app's own pictures need none. */
export function CreditEditor() {
  const t = useDraft((s) => s.draft), mine = usePictures((s) => s.items), pics = ownAssets(t).filter((a) => a.kind === "image");
  return (
    <section aria-labelledby="credits" className="space-y-3">
      <h2 id="credits" className="text-title font-semibold text-ink [overflow-wrap:anywhere]">Credits in {t.metadata.name}</h2>
      {pics.length ? <>
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface shadow-[var(--edge)]">{pics.map((a) => <CreditRow key={a.id} a={a} name={mine.find((p) => p.sha256 === a.sha256)?.name ?? a.file} />)}</ul>
        <p className="text-caption text-ink-3">Credits go along when you export or publish the theme. Versions of QloudUI older than this one can't open a theme with credits.</p>
      </> : <p className="text-body text-ink-2">This theme uses only pictures that come with the app. Use one of your own and you can say here who made it.</p>}
    </section>
  );
}
