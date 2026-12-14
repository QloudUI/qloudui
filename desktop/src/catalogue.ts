import { catalogueUrl, CATALOGUE_HOST, CATALOGUE_KEY } from "./community";
import { checkItemBytes, Entry, EntryList, MAX_FILE_BYTES, type Item } from "./schema/catalogue";
import { APP_VERSION, newer } from "./schema/theme";
import { drop, keep } from "./catalogue-store";

/*
 * The Catalogue client (docs/catalogue-plan.md). It asks a Source for the list and the files, and checks every file the way a
 * stranger's file is checked: its size and SHA-256 against the entry first, then the same raw and shape checks (schema/catalogue.ts),
 * then that it is the kind the entry says. The Source is the only part that knows where things live, so going live is the line at
 * the bottom of this file.
 */
export type Source = {
  list(): Promise<Entry[]>;
  file(e: Entry): Promise<Uint8Array>;
  /** A picture to show before the item is fetched, or null: the shelf then draws the item itself once it is in view. */
  previewUrl(e: Entry): string | null;
};

/** The kinds this version of the app can draw for real. The rest of the table stays closed in the shelf (plan, section 5). */
export const INSTALLABLE: readonly string[] = ["dock"];

/* ---------- the committed fixture: the same rows and files the live table will hold ---------- */
const files = import.meta.glob<string>("../resources/catalogue/*/*/*/item.json", { query: "?raw", import: "default" });
export const fixtureSource: Source = {
  list: async () => EntryList.parse((await import("../resources/catalogue/index.json")).default),
  file: async (e) => {
    const load = files[`../resources/catalogue/${e.file}`];
    if (!load) throw new Error("no such file");
    return new TextEncoder().encode(await load());
  },
  previewUrl: () => null,
};

/* ---------- the live table and bucket ---------- */
const COLUMNS = "id,kind,name,line,tags,preview,file,bytes,sha256,version,min_app,systems,popular,added,disabled";
export const hostSource: Source = {
  list: async () => {
    const key = CATALOGUE_KEY() ?? "";
    const r = await fetch(`${CATALOGUE_HOST()}/rest/v1/catalogue?select=${COLUMNS}&disabled=eq.false&order=added.desc&limit=500`, { headers: { apikey: key, authorization: `Bearer ${key}` } });
    if (!r.ok) throw new Error(`the list answered ${r.status}`);
    return EntryList.parse(await r.json());
  },
  file: async (e) => {
    const r = await fetch(catalogueUrl(e.file));
    if (!r.ok) throw new Error(`the file answered ${r.status}`);
    const len = Number(r.headers.get("content-length") ?? 0);
    if (len > MAX_FILE_BYTES) throw new Error("too big");
    return new Uint8Array(await r.arrayBuffer());
  },
  previewUrl: (e) => (e.preview ? catalogueUrl(e.preview) : null),
};

export const source: Source = fixtureSource; // going live: `= hostSource`, once the table and bucket exist (docs/catalogue-plan.md, section 8)

/* ---------- checking ---------- */
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export type Verified = { ok: true; item: Item } | { ok: false; say: string };

/** Fetch an entry's file and check it. Never throws, never keeps anything: a failed check says why in one sentence. */
export async function fetchItem(src: Source, e: Entry): Promise<Verified> {
  if (!INSTALLABLE.includes(e.kind)) return { ok: false, say: "This kind isn't open yet." };
  if (newer(e.min_app, APP_VERSION)) return { ok: false, say: `It needs QloudUI ${e.min_app} or newer. Update QloudUI to use it.` };
  let bytes: Uint8Array;
  try { bytes = await src.file(e); } catch { return { ok: false, say: "The file couldn't be loaded. Check your connection and try again." }; }
  if (bytes.length !== e.bytes) return { ok: false, say: "The file isn't the size the list says, so it wasn't used." };
  if (hex(await crypto.subtle.digest("SHA-256", bytes as Uint8Array<ArrayBuffer>)) !== e.sha256) return { ok: false, say: "The file doesn't match its fingerprint, so it wasn't used." };
  const c = checkItemBytes(bytes);
  if (!c.ok) return { ok: false, say: "The file has settings this app can't read, so it wasn't used. Nothing in it was run." };
  if (c.item.kind !== e.kind) return { ok: false, say: "The file isn't the kind the list says, so it wasn't used." };
  return { ok: true, item: c.item };
}

/** The list the shelf shows: what is switched on and made for this system. A string says why it couldn't be loaded. */
export async function listItems(src: Source = source, kind = "dock"): Promise<Entry[] | string> {
  try { return (await src.list()).filter((e) => e.kind === kind && !e.disabled && e.systems.includes("windows")); }
  catch { return "The Catalogue couldn't be loaded. Check your connection and try again."; }
}

/** Install: check the file, then replace only the dock. The dock it replaces is remembered for Remove. */
export async function installItem(e: Entry, src: Source = source): Promise<string> {
  const v = await fetchItem(src, e);
  if (!v.ok) return v.say;
  keep(e, v.item);
  return `${e.name} is your dock now. Your theme is as it was.`;
}
/** Remove: the previous dock comes back. */
export function removeItem(e: Entry): string { drop(e.id); return `${e.name} is removed. Your previous dock is back.`; }

/** Search words: the name, the line and the tags, any order. */
export const matches = (e: Entry, q: string) => q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => `${e.name} ${e.line} ${e.tags.join(" ")}`.toLowerCase().includes(w));
export const sorted = (list: Entry[], by: "popular" | "new") => [...list].sort((a, b) => (by === "popular" ? b.popular - a.popular : b.added.localeCompare(a.added)) || a.name.localeCompare(b.name));
