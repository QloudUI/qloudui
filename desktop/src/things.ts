import { create } from "zustand";
import { getItem, installItem, isMade, removeItem, removedWords, source, stopItem, looksOf, type Source } from "./catalogue";
import { isOn, useCatalogue, type Maker, type Stored } from "./catalogue-store";
import { countInstall, install, publishedFile, useCommunity, type Listed } from "./community";
import { first } from "./moments";
import { lookKey, mayTake, postKey } from "./owned";
import { useLibrary, type Saved } from "./library";
import { Entry, isPremiumCursor, type Item } from "./schema/catalogue";
import { useDraft } from "./theme-state";
import { useWallPacks } from "./wallpapers";

/*
 * One thing on the Marketplace, whoever made it, and what you can do with it: Get saves it on this computer, Use puts it on your desktop,
 * Stop using takes it off and keeps it, Remove takes it off this computer. QloudUI's own come from the Catalogue and the community's
 * from the server; a look, a widget or a plugin lands in the catalogue store, and a full theme in your themes (library.ts).
 */
export type Kind = Entry["kind"];
export type Thing = { id: string; kind: Kind; name: string; line: string; tags: string[]; by: Maker | null; /** a look, a widget, a plugin or a pack */ entry: Entry | null; src: Source; /** published by someone */ listed: Listed | null; /** a full theme of yours, downloaded */ saved?: Saved };

export const handle = (t: Listed) => (t.profiles?.username ? `@${t.profiles.username}` : t.profiles?.name ?? "someone");
const ours = new WeakMap<Entry, Thing>(), theirs = new WeakMap<Listed, Thing>(); // the same thing each time, so a card doesn't fetch again
export const official = (e: Entry, src: Source = source): Thing => {
  const had = ours.get(e);
  if (had?.src === src) return had;
  const t: Thing = { id: e.id, kind: e.kind, name: e.name, line: e.line, tags: e.tags, by: null, entry: e, src, listed: null };
  ours.set(e, t);
  return t;
};
/** Something from the community. Its file takes an account to download, so it brings its own Source; its size and fingerprint are the server's. */
export function shared(t: Listed): Thing {
  const had = theirs.get(t);
  if (had) return had;
  const kind = t.kind ?? "theme", by = { id: t.owner, name: handle(t) };
  let entry: Entry | null = null;
  if (kind !== "theme") {
    const row = { id: t.id, kind, name: t.name.slice(0, 40), tags: [], preview: null, file: `${kind}/${t.id}/1.0.0/item.json`, bytes: t.bytes, sha256: t.sha256, version: "1.0.0", min_app: "0.1.0", systems: ["windows"], popular: 0, added: t.published_at.slice(0, 10), disabled: false };
    entry = Entry.safeParse({ ...row, line: t.about.slice(0, 120) }).data ?? Entry.safeParse({ ...row, line: `Made by ${by.name}.` }).data ?? null;
  }
  const src: Source = { list: async () => [], previewUrl: () => null, file: async () => {
    if (t.paid && useCommunity.getState().me?.id !== t.owner) { const no = await mayTake(t.name, postKey(t.id), true); if (no) throw new Error(no); } // a Premium post: Premium takes it, or it waits for its price. Its poster always has it
    const b = await publishedFile(t, t.bytes);
    if (!b) throw new Error("no file, or not the one on the list");
    return b;
  } };
  const thing: Thing = { id: t.id, kind, name: t.name, line: t.about, tags: [], by, entry, src, listed: t };
  theirs.set(t, thing);
  return thing;
}

/* ---------- what you have ---------- */
export type Have = { mine: boolean; on: boolean };
const savedOf = (items: Saved[], id: string) => items.find((s) => s.from?.id === id);
export function useHave(t: Thing): Have {
  const lib = useLibrary((s) => savedOf(s.items, t.id)), draft = useDraft((s) => s.draft.metadata.id);
  const mine = useCatalogue((s) => !!s.items[t.id]), on = useCatalogue((s) => isOn(s, t)), pack = useWallPacks((s) => !!s.packs[t.id]);
  if (!t.entry) return { mine: !!lib, on: !!lib && lib.id === draft };
  return { mine, on: t.kind === "wallpaper" ? mine && pack : on };
}
const ownThing = (s: Stored): Thing => ({ ...official(s.entry), by: s.by ?? null });
const libThing = (s: Saved): Thing => ({ id: s.from!.id, kind: "theme", name: s.theme.metadata.name, line: s.theme.metadata.description ?? "", tags: [], by: { id: s.from!.owner, name: s.from!.by }, entry: null, src: source, listed: null, saved: s });
/** Everything you downloaded, and what Qloudy made for you, oldest first. */
export const downloads = (items: Record<string, Stored>, themes: Saved[]): Thing[] => [...themes.filter((s) => s.from).map(libThing), ...Object.values(items).map(ownThing)];
export const useDownloadCount = () => { const n = useCatalogue((s) => Object.keys(s.items).length), m = useLibrary((s) => s.items.filter((x) => x.from).length); return n + m; };
const NOUNS: Partial<Record<Kind, string>> = { start: "Start panel", wallpaper: "wallpaper pack", cursor: "cursor pack" };
export const noun = (k: Kind) => NOUNS[k] ?? k;
/** How many of this kind are on this computer: "4 docks". */
export function owned(kind: Kind): string {
  const n = Object.values(useCatalogue.getState().items).filter((s) => s.entry.kind === kind).length + (kind === "theme" ? useLibrary.getState().items.filter((s) => s.from).length : 0);
  return `${n} ${noun(kind)}${n === 1 ? "" : "s"}`;
}

/* ---------- Get, Use, Stop using, Remove ---------- */
export type Done = { ok: boolean; say: string };
/** The bar at the bottom (market-bar.tsx): what just happened, wherever on the page you pressed. With `thing`, a download that came: its picture and Use now. */
type Note = { title: string; text: string; thing: Thing | null; n: number };
export const useNote = create<Note>(() => ({ title: "", text: "", thing: null, n: 0 }));
export const note = (title: string, text = "", thing: Thing | null = null) => useNote.setState((s) => ({ title, text, thing, n: s.n + 1 }));

export const haveIt = (t: Thing) => (t.entry ? !!useCatalogue.getState().items[t.id] : !!savedOf(useLibrary.getState().items, t.id)); // on this computer: it never asks again
export async function get(t: Thing): Promise<Done> {
  let done: Done;
  const had = haveIt(t), no = had ? "" : await mayTake(t.name, t.listed ? null : lookKey(t.id), isPremiumCursor(t.id)); // looking is for everyone, downloading takes a free account
  if (no) return { ok: false, say: no };
  if (t.entry) { done = await getItem(t.entry, t.src, t.by ?? undefined); if (done.ok && t.listed) void countInstall(t.listed); }
  else if (!t.listed || t.kind !== "theme") done = { ok: false, say: "This version of QloudUI can't open it. Update QloudUI, then try again." };
  else if (savedOf(useLibrary.getState().items, t.id)) done = { ok: true, say: "" };
  else done = await install(t.listed);
  if (done.ok && !had) first("download");
  return done;
}
/** Put something on the desktop, downloading it first when you don't have it. Says what it did to your theme. */
export async function use(t: Thing): Promise<Done> {
  if (!t.entry) {
    if (!savedOf(useLibrary.getState().items, t.id)) { const r = await get(t); if (!r.ok) return r; }
    const s = savedOf(useLibrary.getState().items, t.id);
    if (!s) return { ok: false, say: "It isn't on this computer any more. Get it again." };
    useDraft.getState().open(s.baseId, s.theme);
    return { ok: true, say: `Now working on ${s.theme.metadata.name}. Undo brings back what you had.` };
  }
  const had = haveIt(t), no = had ? "" : await mayTake(t.name, t.listed ? null : lookKey(t.id), isPremiumCursor(t.id), "use");
  if (no) return { ok: false, say: no };
  const text = await installItem(t.entry, t.src), item = useCatalogue.getState().items[t.id]?.item, ok = t.kind === "wallpaper" ? !!useWallPacks.getState().packs[t.id] : isOn(useCatalogue.getState(), t);
  if (!item || !ok) return { ok: false, say: text };
  if (t.listed && !had) void countInstall(t.listed);
  if (!had) first("download");
  if (t.by) useCatalogue.setState((s) => ({ items: { ...s.items, [t.id]: { ...s.items[t.id], by: t.by! } } }));
  // a theme is a whole setup: it switches on the parts it dresses (Undo turns them off again); a single part only waits for its own
  const try_ = await import("./catalogue-try"), { edit, draft } = useDraft.getState();
  const on = item.kind === "theme" ? try_.switchOn(edit, draft, item) : [], none = item.kind !== "theme" ? try_.missingParts(draft, item) : [];
  return { ok: true, say: on.length ? `${text} It switched on your ${on.join(", ")}; Undo turns them off again.` : none.length ? `${text} Your theme has no ${none.join(" or ")} yet, so it shows once you turn one on.` : text };
}
export const stop = (t: Thing): string => stopItem(t.entry!);
/** Off this computer. Null: you said no. */
export function remove(t: Thing): string | null {
  if (t.entry) { const made = isMade(t.entry); if (made && !confirm(`Delete ${t.name}? Qloudy made it for you and it's only on this computer, so you can't download it again.`)) return null; removeItem(t.entry); return made ? `${t.name} is deleted. Ask Qloudy if you want it made again.` : removedWords(t.entry); }
  const s = savedOf(useLibrary.getState().items, t.id);
  if (!s || !confirm(`Remove ${s.theme.metadata.name} from this computer?${s.versions.length ? " The changes you saved to it go too." : ""} You can download it again.`)) return null;
  return useLibrary.getState().remove(s.id) ? `${s.theme.metadata.name} is removed from your themes.` : "It couldn't be removed. Try again.";
}

/** What an item asks of the computer: glass (a live blur behind it) or parts that keep moving. A wallpaper pack or a plugin asks for neither. */
export const weightOf = (item: Item) => {
  const looks = Object.values(looksOf(item)).map((x) => x.look);
  return { glass: looks.some((l) => l.box.plate === "glass"), moving: looks.some((l) => l.blocks.some((b) => b.motion)) };
};
/** Search: the name, the line, the tags and the maker, word by word, in any order. */
export const found = (t: Thing, q: string) => { const all = `${t.name} ${t.line} ${t.tags.join(" ")} ${t.by?.name ?? "QloudUI"}`.toLowerCase(); return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => all.includes(w)); };
