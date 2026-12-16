import { create } from "zustand";
import { useAgent } from "./agent";
import type { Sent } from "./chat-input";
import { useCommunity } from "./community";
import { isMade, swapItems } from "./catalogue";
import { stacksOf, useCatalogue, type State as Items, type Stored } from "./catalogue-store";
import { describe } from "./change-words";
import type { Looks } from "./dock-look";
import { Entry as ItemEntry, ItemFile, PART_KINDS, type PartItem } from "./schema/catalogue";
import { checkTheme, TEMPLATES, type Theme } from "./schema/theme";
import { spentOf, type Spent } from "../supabase/functions/_shared/price.ts";
import { oneStep, useDraft, type Also } from "./theme-state";

/*
 * Your past work with Qloudy Premium: every chat, with the theme as it was after each reply that changed it.
 * Kept in IndexedDB on this computer and nowhere else (QloudUI's server keeps no copy of what's said), each chat under the
 * account it belongs to, so two people sharing a computer don't see each other's. A Map when there is no IndexedDB, as in tests.
 * Its own database, like files.ts, and not localStorage: the draft and the library share that small space, and chats would fill it.
 * Everything read back is checked; a theme is checked when it's first shown, since checking hundreds at once would hold up the page.
 * shortcut: every chat of the account is read into memory at once, fine into the thousands; page them in if people get there.
 */
type History = ReturnType<typeof useAgent.getState>["history"];
/** The theme after a reply, and what that reply did, in words (change-words.ts). made: the widgets, looks and automations Qloudy had
 *  made by then, which live outside the theme (catalogue-store.ts). Missing on a build saved before they could be. */
export type Build = { baseId: string; theme: Theme; did: string; made?: Stored[]; /** Qloudy's idea behind it, in its own words. */ idea?: string };
export type Line = { id: string; who: "me" | "cloud"; text: string; at: number; files?: Sent[]; go?: string; build?: Build; undone?: boolean; next?: string[]; /** What Claude used for this answer. */ spent?: Spent };
/** history: what Claude remembers of this chat, so going back to it carries on where it stopped. */
export type Chat = { id: string; owner: string; title: string; started: number; at: number; lines: Line[]; history: History };

/* ---------- storage ---------- */
const mem = new Map<string, Chat>();
let opened: Promise<IDBDatabase | null> | null = null;
function db() {
  opened ??= new Promise((ok) => {
    try {
      if (typeof indexedDB === "undefined") return ok(null);
      const r = indexedDB.open("qloudui-chats", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("chats", { keyPath: "id" });
      r.onsuccess = () => ok(r.result);
      r.onerror = r.onblocked = () => { useChats.setState({ trouble: NOT_KEPT }); ok(null); };
    } catch { ok(null); }
  });
  return opened;
}
async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = (await db())!;
  return new Promise((ok, no) => {
    const tx = d.transaction("chats", mode), r = fn(tx.objectStore("chats"));
    tx.oncomplete = () => ok(r.result); // not on the request: a full disk fails at commit
    tx.onabort = tx.onerror = () => no(tx.error ?? r.error);
  });
}
const disk = {
  all: async (): Promise<unknown[]> => ((await db()) ? run("readonly", (s) => s.getAll() as IDBRequest<unknown[]>) : [...mem.values()]),
  put: async (c: Chat) => { if (await db()) await run("readwrite", (s) => s.put(c)); else mem.set(c.id, structuredClone(c)); },
  del: async (id: string) => { if (await db()) await run("readwrite", (s) => s.delete(id)); else mem.delete(id); },
};
const NOT_KEPT = "Chats can't be saved on this computer right now. They last until QloudUI closes.";
const FULL = "This chat couldn't be saved: this computer's storage for the app is full. Delete some chats or pictures to make room.";

/* ---------- reading back ---------- */
const text = (x: unknown): x is string => typeof x === "string";
const isTemplate = (id: unknown) => TEMPLATES.some((t) => t.metadata.id === id);
const files = (x: unknown): Sent[] | undefined => {
  const ok = (Array.isArray(x) ? x : []).filter((f) => text(f?.name)).map((f) => ({ name: f.name, url: text(f.url) && f.url.startsWith("data:image/") ? f.url : undefined }));
  return ok.length ? ok : undefined;
};
/** One stored chat, or null when it isn't one. A line that can't be read is dropped, not the chat. */
export function readChat(raw: unknown): Chat | null {
  const c = raw as Chat;
  if (!c || !text(c.id) || !text(c.owner) || !text(c.title) || !Number.isFinite(c.started) || !Number.isFinite(c.at) || !Array.isArray(c.lines)) return null;
  const lines = c.lines.filter((l) => !!l && text(l.id) && (l.who === "me" || l.who === "cloud") && text(l.text) && Number.isFinite(l.at)).map((l): Line => ({
    id: l.id, who: l.who, text: l.text, at: l.at, files: files(l.files), go: text(l.go) ? l.go : undefined, undone: l.undone === true || undefined, spent: spentOf(l.spent), next: Array.isArray(l.next) ? l.next.filter((x) => text(x) && !!x.trim() && x.length <= 60).slice(0, 3) : undefined,
    build: l.build && isTemplate(l.build.baseId) && l.build.theme && text(l.build.did) ? { ...l.build, idea: text(l.build.idea) ? l.build.idea.slice(0, 200) : undefined } : undefined,
  }));
  const history = (Array.isArray(c.history) ? c.history : []).filter((h) => (h?.role === "user" || h?.role === "assistant") && text(h.content)).map(({ role, content }) => ({ role, content }));
  return lines.length ? { id: c.id, owner: c.owner, title: c.title, started: c.started, at: c.at, lines, history } : null;
}
const checked = new WeakMap<Build, Theme | null>();
/** A build's theme, checked like an imported file the first time it's asked for. Null when it can't be used any more. */
export function themeOf(b: Build): Theme | null {
  let t = checked.get(b);
  if (t === undefined) { const r = checkTheme(b.theme); t = r.ok ? r.theme : null; checked.set(b, t); }
  return t;
}

/* ---------- what a build holds next to its theme ---------- */
const madeNow = () => Object.values(useCatalogue.getState().items).filter((s) => isMade(s.entry));
const readable = new WeakMap<Build, Stored[]>();
/** A build's made items, checked the first time they're asked for, as everything read back is. One that can't be read is left out. */
function madeIn(b: Build): Stored[] {
  let m = readable.get(b);
  if (!m) readable.set(b, m = (Array.isArray(b.made) ? b.made : []).flatMap((s) => {
    const entry = ItemEntry.safeParse(s?.entry), item = ItemFile.safeParse(s?.item);
    return entry.success && item.success && isMade(entry.data) && entry.data.kind === item.data.kind ? [{ entry: entry.data, item: item.data }] : [];
  }));
  return m;
}
const same = (a: Stored | undefined, b: Stored) => !!a && (a.item === b.item || JSON.stringify(a.item) === JSON.stringify(b.item));
/** Whether the made items on this computer are the build's. */
export function madeIsOn(b: Build) {
  if (!b.made) return true;
  const items = useCatalogue.getState().items, m = madeIn(b);
  return m.length === madeNow().length && m.every((s) => same(items[s.entry.id], s));
}
/** The made looks and widgets a build's picture wears: its own, and never what is installed today. */
export function looksIn(b: Build): Looks | undefined {
  if (!b.made) return undefined;
  const m = madeIn(b);
  const of = (k: string) => m.flatMap((s) => (s.item.kind === k ? [s.item as PartItem] : []));
  return { ...Object.fromEntries(PART_KINDS.filter((k) => k !== "widget").map((k) => [k, of(k).pop() ?? null])), widgets: of("widget") };
}
/** Call before a reply runs; what it hands back makes the build to save once it has. */
export function watchBuild(): (before: Theme) => Build {
  const was = useCatalogue.getState().items;
  return (before) => {
    const { draft: theme, baseId } = useDraft.getState(), now = useCatalogue.getState().items, names = (a: Items["items"], b: Items["items"]) => Object.keys(a).filter((id) => a[id] !== b[id]).map((id) => a[id].entry.name);
    const added = names(now, was), gone = names(was, now).filter((n) => !added.includes(n));
    const did = [describe(before, theme), added.length && `Added ${added.join(", ")}`, gone.length && `Removed ${gone.join(", ")}`].filter(Boolean).join(". ");
    return { baseId, theme, did: did || "Changed the theme", made: madeNow() };
  };
}
/** Swaps the items Qloudy made for these; what you installed yourself stays. Hands back how to undo it. */
function wear(made: Stored[]): Also {
  const { items, on } = useCatalogue.getState(), from: Items = { items, on }, to: Items = { items: {}, on: {} };
  for (const [id, s] of Object.entries(items)) if (!isMade(s.entry)) to.items[id] = s;
  for (const [k, ids] of Object.entries(on)) to.on[k] = (ids ?? []).filter((id) => to.items[id]);
  for (const s of made) { const id = s.entry.id; to.items[id] = same(items[id], s) ? items[id] : s; for (const k of stacksOf(s.item)) to.on[k] = [...(to.on[k] ?? []), id]; }
  swapItems(from, to);
  return { undo: () => swapItems(to, from), redo: () => swapItems(from, to) };
}
/** Takes off the widgets and looks Qloudy made, as one undo step: they were made for another theme than the one you're on. */
export function takeOffMade() { const fold = oneStep(); fold(wear([])); }
/** Puts a build back: its theme and the items made for it, as one undo step. What you installed yourself stays. False when it can't be read any more. */
export function reopen(b: Build): boolean {
  const theme = themeOf(b), fold = oneStep();
  if (!theme) return false;
  useDraft.getState().open(b.baseId, theme);
  if (madeIsOn(b)) { fold(); return true; }
  fold(wear(madeIn(b)));
  return true;
}

/* ---------- the store ---------- */
type State = { owner: string | null; ready: boolean; chats: Chat[]; /** The open chat, or null for a new one. */ current: string | null; trouble: string };
/** chats: newest first. */
export const useChats = create<State>(() => ({ owner: null, ready: true, chats: [], current: null, trouble: "" }));

const newest = (cs: Chat[]) => [...cs].sort((a, b) => b.at - a.at);
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const voice = (owner: string | null) => `premium ${owner}`; // as agent.ts names whose talk its history is

async function write(id: string) {
  const c = useChats.getState().chats.find((x) => x.id === id);
  if (!c) return;
  const light = { ...c, lines: c.lines.map((l) => (l.files ? { ...l, files: l.files.map((f) => (f.url && f.url.length > THUMB ? { name: f.name } : f)) } : l)) };
  try { await disk.put(light); if (useChats.getState().trouble === FULL) useChats.setState({ trouble: "" }); } catch { useChats.setState({ trouble: FULL }); }
}
function change(id: string, fn: (c: Chat) => Chat) {
  useChats.setState((s) => ({ chats: newest(s.chats.map((c) => (c.id === id ? fn(c) : c))) }));
  return write(id);
}

/** The signed-in account changed: the last one's chats leave the screen at once, then this one's are read. */
async function own(owner: string | null) {
  if (useChats.getState().owner === owner) return;
  useChats.setState({ owner, ready: !owner, chats: [], current: null });
  newChat(); // nor does Claude carry the last chat's words into the next one
  if (!owner) return;
  let all: Chat[] = [];
  try { all = (await disk.all()).map(readChat).filter((c): c is Chat => c?.owner === owner); } catch { useChats.setState({ trouble: NOT_KEPT }); }
  if (useChats.getState().owner !== owner) return;
  useChats.setState((s) => ({ ready: true, chats: newest([...s.chats, ...all.filter((c) => !s.chats.some((x) => x.id === c.id))]) })); // a chat begun while this was reading stays
}
useCommunity.subscribe((s) => void own(s.me?.id ?? null));
void own(useCommunity.getState().me?.id ?? null);

/** A chat's name: how its first message begins, cut at a word. */
export function titleFrom(said: string, sent?: Sent[]) {
  const t = said.replace(/\s+/g, " ").trim(), all = [...t];
  if (!t) return sent?.[0]?.name ?? "New chat";
  if (all.length <= 48) return t;
  const cut = all.slice(0, 48).join(""), word = cut.lastIndexOf(" ");
  return `${(word > 24 ? cut.slice(0, word) : cut).replace(/[\s,.;:]+$/, "")}…`;
}

const THUMB = 60_000; // characters of a data URL: what a saved chat keeps of a picture you sent
async function thumb(url: string): Promise<string | undefined> {
  try {
    const i = new Image(); i.src = url; await i.decode();
    const k = Math.min(1, 320 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k));
    c.getContext("2d")!.drawImage(i, 0, 0, c.width, c.height);
    return c.toDataURL("image/webp", 0.8);
  } catch { return undefined; } // it keeps its name
}

/** You sent something on the Premium side: it joins the open chat, or begins one. Returns the chat, for answered(). */
export function asked(said: string, sent?: Sent[]): string {
  const owner = useCommunity.getState().me?.id ?? "", s = useChats.getState(), at = Date.now();
  const line: Line = { id: uid(), who: "me", text: said, at, files: sent };
  let id = s.chats.some((c) => c.id === s.current) ? s.current! : "";
  if (id) {
    if (useAgent.getState().by !== voice(owner)) openChat(id); // a message on a Claude key came between: back to what this chat remembers
    void change(id, (c) => ({ ...c, at, lines: [...c.lines, line] }));
  }
  else {
    id = uid();
    useChats.setState({ current: id, chats: [{ id, owner, title: titleFrom(said, sent), started: at, at, lines: [line], history: [] }, ...s.chats] });
    void write(id);
  }
  if (sent?.some((f) => f.url)) void Promise.all(sent.map(async (f) => ({ name: f.name, url: f.url && (await thumb(f.url)) })))
    .then((small) => { if (small.some((f) => f.url)) return change(id, (c) => ({ ...c, lines: c.lines.map((l) => (l.id === line.id ? { ...l, files: small } : l)) })); });
  return id;
}
/** The reply to it. Returns the new line's id. */
export function answered(id: string, reply: Pick<Line, "text" | "go" | "build" | "next" | "spent">): string {
  const line: Line = { id: uid(), who: "cloud", at: Date.now(), ...reply }, { history, by } = useAgent.getState();
  void change(id, (c) => ({ ...c, at: line.at, lines: [...c.lines, line], history: by === voice(c.owner) ? history : c.history }));
  return line.id;
}
export const markUndone = (id: string, line: string) => void change(id, (c) => ({ ...c, lines: c.lines.map((l) => (l.id === line ? { ...l, undone: true } : l)) }));
/** Takes back a question that never got its answer, before it's sent again. The chat it was alone in stays, to receive it. */
export const unask = (id: string, line: string) => void change(id, (c) => ({ ...c, lines: c.lines.filter((l) => l.id !== line) }));

export function openChat(id: string) {
  const c = useChats.getState().chats.find((x) => x.id === id);
  if (!c) return;
  useChats.setState({ current: id });
  useAgent.setState({ history: c.history, by: voice(c.owner) });
}
export function newChat() {
  useChats.setState({ current: null });
  if (useAgent.getState().by !== "key") useAgent.setState({ history: [] });
}
export function renameChat(id: string, name: string) {
  const title = [...name.replace(/\s+/g, " ").trim()].slice(0, 80).join("");
  if (title) void change(id, (c) => ({ ...c, title }));
}
/** Deletes a chat and its builds. Returns it, for putBack. */
export async function removeChat(id: string): Promise<Chat | null> {
  const c = useChats.getState().chats.find((x) => x.id === id);
  if (!c) return null;
  try { await disk.del(id); } catch { return null; }
  if (useChats.getState().current === id) newChat();
  useChats.setState((s) => ({ chats: s.chats.filter((x) => x.id !== id) }));
  return c;
}
export async function putBack(...cs: Chat[]): Promise<boolean> {
  try { for (const c of cs) await disk.put(c); } catch { return false; }
  useChats.setState((s) => ({ chats: newest([...s.chats, ...cs.filter((c) => c.owner === s.owner && !s.chats.some((x) => x.id === c.id))]) }));
  return true;
}
/** Deletes every chat on this computer, or one account's when it's being deleted. Returns them, or null when it couldn't. */
export async function wipeChats(owner?: string): Promise<Chat[] | null> {
  try {
    const all = (await disk.all() as Chat[]).filter((c) => text(c?.id) && (!owner || c.owner === owner)); // even one that can't be read any more
    for (const c of all) await disk.del(c.id);
    const ids = new Set(all.map((c) => c.id)), s = useChats.getState();
    if (s.current && ids.has(s.current)) newChat();
    useChats.setState({ chats: s.chats.filter((c) => !ids.has(c.id)) });
    return all.map(readChat).filter((c): c is Chat => !!c);
  } catch { return null; }
}

/* ---------- past work, as the page lists it ---------- */
type Built = Line & { build: Build };
type Entry = { chat: Chat; line: Built };
const builds = (c: Chat): Entry[] => c.lines.filter((l): l is Built => !!l.build && !l.undone).map((line) => ({ chat: c, line }));
/** Every change that still stands, newest first. */
export const changesIn = (cs: Chat[]) => cs.flatMap(builds).sort((a, b) => b.line.at - a.line.at);
/** What each chat built: its theme as the last change left it, and how many changes that took. */
export const buildsIn = (cs: Chat[]) => cs.flatMap((c) => { const all = builds(c), last = all[all.length - 1]; return last ? [{ ...last, steps: all.length }] : []; }).sort((a, b) => b.line.at - a.line.at);

/** The heading a date falls under in a list: Today, Yesterday, Last 7 days, then the month. */
export function dayGroup(at: number, now = Date.now()) {
  const day = (t: number) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
  const ago = Math.round((day(now) - day(at)) / 86_400_000); // rounded: a day can have 23 or 25 hours
  return ago <= 0 ? "Today" : ago === 1 ? "Yesterday" : ago < 8 ? "Last 7 days" : new Date(at).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}
