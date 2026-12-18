import { download, list } from "./bundle";
import { useLibrary } from "./library";
import { checkTheme, settleVersion, type Theme } from "./schema/theme";
import { useDraft } from "./theme-state";
import { ownAssets } from "./open-bundle";

/*
 * A backup of the whole library as one file: every saved theme (its newest version) and the theme you are editing, each a plain theme
 * file inside. Importing hands each one to the same import and checks a single theme file gets (library.ts importBytes).
 * shortcut: older versions and pictures of your own stay out; a theme with its own files is still exported on its own (bundle.ts).
 */
const FORMAT = "qloudui.library-backup", MAX_FILE = 60_000_000, MAX_THEMES = 120;
const enc = new TextEncoder();
// the same theme under another id still counts as the same: importing makes a new id when a template has the one it was saved with
const sig = (t: Theme) => JSON.stringify({ ...t, metadata: { ...t.metadata, id: "" } });

export function exportLibrary(): string {
  const items = useLibrary.getState().items, draft = useDraft.getState().draft;
  const all = [...items.map((s) => s.theme), ...(items.some((s) => s.theme.metadata.id === draft.metadata.id) ? [] : [draft])];
  const themes: Theme[] = [], skipped: Theme[] = [];
  for (const t of all) { const c = settleVersion(structuredClone(t)); (checkTheme(c).ok ? themes : skipped).push(c); } // what is written is checked too
  if (!themes.length) return "There is nothing to back up yet.";
  const withFiles = themes.filter((t) => ownAssets(t).length).length;
  download(new Blob([JSON.stringify({ format: FORMAT, themes }, null, 1)], { type: "application/json" }), "qloudui-library-backup.json");
  return `Backed up ${themes.length} theme${themes.length === 1 ? "" : "s"} to qloudui-library-backup.json.`
    + (withFiles ? ` ${withFiles} use${withFiles === 1 ? "s" : ""} pictures or files of your own, which stay out. Export ${withFiles === 1 ? "it" : "those"} on ${withFiles === 1 ? "its" : "their"} own to keep them.` : "")
    + (skipped.length ? ` ${list(skipped.map((t) => t.metadata.name))} couldn't be written safely and ${skipped.length === 1 ? "was" : "were"} left out.` : "");
}

export function importLibrary(bytes: Uint8Array, fileName: string): string {
  let doc: { format?: unknown; themes?: unknown };
  try { if (bytes.length > MAX_FILE) throw 0; doc = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)); } catch { return `${fileName} isn't a QloudUI library backup, so nothing was added.`; }
  if (doc?.format !== FORMAT || !Array.isArray(doc.themes)) return `${fileName} isn't a QloudUI library backup, so nothing was added.`;
  const lib = useLibrary.getState(), had = new Set(lib.items.map((s) => sig(s.theme))), problems: string[] = [];
  let added = 0, same = 0;
  for (const t of (doc.themes as unknown[]).slice(0, MAX_THEMES)) {
    if (t && typeof t === "object" && (t as Theme).metadata && had.has(sig(t as Theme))) { same++; continue; } // already in the library, unchanged
    const r = useLibrary.getState().importBytes(enc.encode(JSON.stringify(t)), fileName);
    if (r.ok) added++; else problems.push(r.say);
  }
  return `Added ${added} theme${added === 1 ? "" : "s"} from ${fileName}.` + (same ? ` ${same} ${same === 1 ? "was" : "were"} already here.` : "") + (problems.length ? ` ${problems.length} couldn't be added. ${problems[0]}` : "");
}
