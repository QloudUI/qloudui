import { create } from "zustand";
import type AnthropicClient from "@anthropic-ai/sdk";
import { answer, type Reply } from "./answer";
import { CLOCK, clockOf, dockAt, dockOf, moveDock, placeClock, setDock, type ClockAt, type DockAt } from "./preview";
import { TEMPLATES, type Theme } from "./schema/theme";
import { templateById, useDraft } from "./theme-state";
import { assetOf, BUILT_IN, setWallpaperTo, usePictures } from "./pictures";
import type { Asset } from "./schema/theme";
import type { Attachment } from "./attach";
import { askQloudy } from "./community";
import { useCommunity } from "./me";
import { partOf } from "./shell-draw";
import { nameChange } from "./change-words";
import { useCatalogue } from "./catalogue-store";
import type { Built, Call } from "./agent-build";
import { isQuick } from "./quick";
import { ORDERED, photoOf } from "./drawings";
import { add, costOf, spentOf, type Spent } from "../supabase/functions/_shared/price.ts";
import { MEMORY, SYSTEM, TOOLS } from "../supabase/functions/_shared/qloudy-prompt.ts";

/*
 * Qloudy Agent: the cloud's brain, shared by the Qloudy Agent page and the floating cloud.
 * With no key it is the built-in phrase helper (answer). With the person's own Claude key it asks Claude, which answers
 * with tool calls that change the theme being edited, through the same store as Quick edit, so every change shows in the
 * preview and can be undone. On the Premium side of the chat the same question goes to QloudUI's server instead, which asks
 * Claude with its own key (supabase/functions/qloudy). Same shape as the website's agent (server.mjs): screen state in, tool calls out.
 * The key lives only in memory: it is never written to disk, a file, a log or localStorage, and it goes only to Anthropic.
 */
export const MODELS = [
  { id: "claude-sonnet-5-5", name: "Sonnet 5.5" },
  { id: "claude-haiku-5-5", name: "Haiku 5.5" },
  { id: "claude-opus-5-5", name: "Opus 5.5" },
] as const;
export type ModelId = (typeof MODELS)[number]["id"];
export const modelName = (id: ModelId) => MODELS.find((m) => m.id === id)!.name;
const KEY_SHAPE = /^sk-ant-[\w-]{20,300}$/;
const MAX_PER_MINUTE = 8; // the key's owner pays for every message: a runaway loop of clicks can't burn through it
const MAX_TURNS = 12; // the conversation Claude sees: the last few messages, enough for "now make it darker"

/** What Claude is doing now, for the chat to show while it works: a tool's name (or read, look, repaint), its idea, and the picture once it's painted. */
export type Doing = { step: string; idea?: string; feels?: string; colours?: string[]; picture?: string };
const doing = (d: Partial<Doing>) => useAgent.setState((s) => ({ doing: { step: "read", ...s.doing, ...d } }));
const heard = (e: { doing?: string; design?: unknown; picture?: unknown }) => {
  const d = e.design as Record<string, unknown> | undefined, words = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 200) : undefined);
  if (typeof e.doing === "string" && e.doing !== "read") doing({ step: e.doing }); // "read" only says the server is there
  const p = photoOf(e.picture);
  if (p) doing({ picture: `data:${p.media_type};base64,${p.data}` });
  if (d && typeof d === "object") doing({ idea: words(d.idea), feels: words(d.feels), colours: (Array.isArray(d.colours) ? d.colours : []).filter((c): c is string => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)).slice(0, 5) });
};
type Turn = { role: "user" | "assistant"; content: string };
/** by: whose talk the history is, a key's or one Premium member's, so nobody's words go out with someone else's message. */
/** retry: the words a Premium theme was just built from, while its free second try is still there. */
type AgentState = { key: string | null; model: ModelId; history: Turn[]; by: string; hits: number[]; doing: Doing | null; retry: string | null };
export const useAgent = create<AgentState>(() => ({ key: null, model: "claude-sonnet-5-5", history: [], by: "", hits: [], doing: null, retry: null }));
/** What can be wrong with a theme, on the buttons under it, and the message each one sends. */
export const MISSES = ["Wrong idea", "Too plain", "Wrong colours"] as const;
export const againFor = (miss: (typeof MISSES)[number], words: string) => `Try again, ${miss.toLowerCase()}: ${words}`;

/** Keeps the key for this run of the app, or says why it can't. */
export function saveKey(raw: string, model: ModelId): string | null {
  const key = raw.trim();
  if (!KEY_SHAPE.test(key)) return "That doesn't look like a Claude API key. It starts with sk-ant-.";
  useAgent.setState({ key, model, history: [] });
  return null;
}
export const forgetKey = () => useAgent.setState({ key: null, history: [] });

const TPL_IDS = TEMPLATES.map((t) => t.metadata.id);
const CLOCK_AT = Object.keys(CLOCK) as ClockAt[];

/** What Claude sees about the theme, so "bigger" and "the other side" mean something. A part that isn't listed is off.
 *  File paths, web addresses and the apps you pinned are never in it. */
export function themeNow() {
  const { baseId, draft: t } = useDraft.getState(), today = new Date().toLocaleDateString("sv"), dock = dockOf(t), clock = clockOf(t), { pinned: _, ...dockProps } = dock.props;
  const props = (type: "taskbar" | "launcher" | "tray" | "notifications" | "island" | "rail" | "dashboard") => partOf(t, type)?.props;
  const start = partOf(t, "start"), wall = t.assets.find((a) => a.id === t.displays[0].wallpaper.asset)?.sha256;
  const widgets = t.components.flatMap((c) => (c.type === "widget" ? [{ ...c.props, at: c.frame.anchor }] : [])), { items, on } = useCatalogue.getState(), used = new Set(Object.values(on).flat());
  const added = Object.values(items).filter((x) => used.has(x.entry.id) || x.item.kind === "wallpaper").slice(-30).map(({ entry: e }) => ({ id: e.id, part: e.kind, name: e.name }));
  return {
    today, template: baseId, name: t.metadata.name, accent: t.designTokens.color.accent, colours: Object.fromEntries(Object.entries(t.designTokens.color).slice(0, 16)), font: Object.values(t.designTokens.typography)[0], corners: Object.values(t.designTokens.radius)[0],
    wallpaper: TEMPLATES.find((x) => x.assets.some((a) => a.sha256 === wall))?.metadata.name ?? "a picture of their own", wallpaper_fit: t.displays[0].wallpaper.fit,
    dock: { side: dockAt(dock.frame), icon_size: dock.props.iconSize, auto_hide: dock.props.autoHide, magnify: dockProps.magnify },
    clock: clock ? { at: clock.frame.anchor, ...clock.props } : "off",
    taskbar: props("taskbar"), launcher: props("launcher"), start: start && { columns: start.props.columns, showRecent: start.props.showRecent }, quick_settings: props("tray"), notifications: props("notifications"), island: props("island"),
    edge_shell: t.edge && { frame: t.edge.thickness, rail: props("rail"), dashboard: props("dashboard") }, motion: t.motion, ...(widgets.length && { widgets }), desktop_icons: t.desktop, ...(t.shortcuts && { shortcuts: t.shortcuts.slice(0, 24).map((s) => s.label) }),
    window_layout: t.layout, windows_look: t.system && { mode: t.system.appearance?.windows, accent: t.system.accent, lock_screen: !!t.system.lockScreen }, own_cursors: !!t.cursor, ...(added.length && { added }),
  };
}

/** The parts of Claude's reply the app reads, from Anthropic or from QloudUI's server. */
export type Answer = { stop_reason: string | null; content: { type: string; name?: string; input?: unknown; text?: string }[]; spent?: unknown };
/** "the taskbar", from set_taskbar: what a call that didn't work is called in the reply. */
const partName = (tool: string) => tool.replace(/^[a-z]+_/, "").replace(/_/g, " ");
/** What Claude offers to do next, for the buttons under its answer. */
const nextOf = (calls: Call[]) => {
  const list = calls.find((c) => c.name === "say")?.input.next;
  return [...new Set((Array.isArray(list) ? list : []).flatMap((x) => (typeof x === "string" && x.trim() && x.trim().length <= 60 ? [x.trim()] : [])))].slice(0, 3);
};
/** A whole new theme: every part takes the theme's colours again, so a dock painted for the last one doesn't stay behind. What this reply paints comes after. */
function followTheme(t: Theme) {
  const to: Record<string, string> = { background: "surface", text: "text", color: "text", accent: "accent" };
  if (t.edge) t.edge.color = "{color.surface}";
  for (const c of t.components) for (const k of Object.keys(c.style)) if (to[k] && t.designTokens.color[to[k]]) (c.style as Record<string, unknown>)[k] = `{color.${to[k]}}`;
}
/** The order the calls run in: a template replaces everything, so it goes first; widgets find room beside the clock and bars, and the shortcuts beside all of them. */
export const inOrder = (calls: Call[]) => {
  const turn = (c: Call) => (c.name === "apply_template" ? 0 : c.name === "design" ? 0.5 : c.name === "set_widgets" ? 2 : /^(set_desktop_icons|add_shortcuts)$/.test(c.name) ? 3 : 1);
  return [...calls].sort((a, b) => turn(a) - turn(b));
};
/** The small tools, on a theme that has a clock when they need one. The change to make, or null: another tool, or a value that isn't allowed. */
export function basic({ name, input: i }: Call): ((d: Theme) => void) | null {
  if (name === "design") return (d) => { if (i.whole_theme === true) followTheme(d); }; // the idea behind the rest; the chat showed it while Claude worked
  if (name === "move_dock" && ["bottom", "left", "right"].includes(i.side as string)) return (d) => moveDock(d, i.side as DockAt);
  if (name === "set_dock_icons" && Number.isFinite(i.size)) return (d) => setDock(dockOf(d), undefined, Math.round(Math.min(80, Math.max(32, i.size as number))));
  if (name === "set_dock_hiding" && typeof i.hide === "boolean") return (d) => { dockOf(d).props.autoHide = i.hide as boolean; };
  if (name === "place_clock" && CLOCK_AT.includes(i.where as ClockAt)) return (d) => placeClock(d, i.where as ClockAt);
  if (name === "set_clock_hours" && (i.hours === "12" || i.hours === "24")) return (d) => { clockOf(d)!.props.hour12 = i.hours === "12"; };
  if (name === "set_accent" && typeof i.color === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(i.color)) return (d) => { const c = (i.color as string).toLowerCase(); d.designTokens.color.accent = c.length === 4 ? c.replace(/[0-9a-f]/g, "$&$&") : c; };
  return null;
}
/** The tools that turn the desktop clock on when it is off. */
export const NEEDS_CLOCK = ["place_clock", "set_clock_hours", "style_clock"];
/** Runs Claude's tool calls on the draft. Every input is checked again here: a tool call is untrusted input. `build` runs the tools in agent-build.ts. */
export function runCalls(asked: Call[], walls: (Asset | undefined)[] = [], build?: (c: Call) => Built | null): { said: string; changed: boolean } {
  const store = useDraft.getState, before = store().draft, notes: string[] = [], missed: string[] = [];
  let said = "", made = false;
  const calls = inOrder(asked);
  const edit = (fn: Parameters<ReturnType<typeof store>["edit"]>[0]) => store().edit(fn);
  for (const call of calls) {
    const { name, input: i } = call, small = basic(call);
    if (name === "say" && typeof i.message === "string") said = i.message.trim().slice(0, 600);
    else if (name === "apply_template" && TPL_IDS.includes(i.template as string)) store().pick(i.template as string);
    else if (name === "set_clock" && typeof i.show === "boolean") store().setClock(i.show);
    else if (small) {
      if (NEEDS_CLOCK.includes(name) && !clockOf(store().draft)) store().setClock(true);
      edit(small);
    } else if (name === "use_picture_as_wallpaper" && Number.isInteger(i.picture) && walls[(i.picture as number) - 1]) {
      const a = walls[(i.picture as number) - 1]!;
      edit((d) => setWallpaperTo(d, a));
    } else {
      let r: Built | null | undefined;
      try { r = build?.(call); } catch { r = { ok: false }; } // one odd call mustn't take the rest down
      if (r ? !r.ok : TOOLS.some((t) => t.name === name && name !== "say")) missed.push(partName(name));
      if (r?.say) notes.push(r.say);
      made ||= !!r?.ok;
    }
  }
  const changed = store().draft !== before;
  if (missed.length) notes.unshift(`I couldn't do this part: ${[...new Set(missed)].join(", ")}.`);
  if (store().draft !== before && calls.filter((c) => c.name !== "say").length > 2) nameChange(before, store().draft, store().draft.metadata.name !== before.metadata.name ? `Built ${store().draft.metadata.name}` : "Made the changes you asked Qloudy for"); // what the undo history calls the whole reply
  const words = said || (changed || made ? `Done. You're on ${templateById(store().baseId).metadata.name}.` : missed.length ? "" : "I couldn't change anything for that.");
  return { said: [words, ...notes].filter(Boolean).join(" "), changed };
}

function trouble(e: unknown, A: typeof AnthropicClient): string {
  if (e instanceof A.AuthenticationError) return "Anthropic rejected that key. Check it, or press Forget key and paste it again.";
  if (e instanceof A.PermissionDeniedError) return "This key isn't allowed to use that model. Try another model.";
  if (e instanceof A.RateLimitError) return "Too many messages for this key right now. Wait a minute and try again.";
  if ((e as { status?: number })?.status === 529) return "Claude is busy right now. Try again in a moment.";
  if ((e as { status?: number })?.status === 400) return "Claude didn't accept that message. Try saying it another way.";
  if (e instanceof A.APIConnectionError) return "I couldn't reach Anthropic. Check the internet connection.";
  if (e instanceof A.APIError) return `Claude couldn't answer (error ${e.status ?? "unknown"}). Try again in a moment.`;
  return "Something went wrong asking Claude. Try again in a moment.";
}

/** Puts each picture in your pictures (checked like any you add there) and hands back its theme asset, or why it couldn't. */
async function keep(pics: Attachment[]): Promise<{ assets: (Asset | undefined)[]; trouble: string }> {
  const assets: (Asset | undefined)[] = [];
  let trouble = "";
  for (const p of pics) {
    const r = await usePictures.getState().add([p.file]), sha = r.added[0] ?? r.already[0];
    const mine = usePictures.getState().items.find((x) => x.sha256 === sha);
    const a = mine ? assetOf(mine) : BUILT_IN.find((b) => b.asset.sha256 === sha)?.asset;
    assets.push(a);
    if (!a) trouble ||= r.lines[0] ?? `${p.name} couldn't be added to your pictures.`;
  }
  return { assets, trouble };
}

type Block = { type: "image" | "document"; title?: string; source: { type: "base64" | "text"; media_type: string; data: string } };
const blockOf = (f: Attachment): Block => f.kind === "image" ? { type: "image", source: { type: "base64", media_type: f.mime, data: f.data } }
  : { type: "document", title: f.name, source: f.kind === "pdf" ? { type: "base64", media_type: "application/pdf", data: f.data } : { type: "text", media_type: "text/plain", data: f.data } };

/** The wallpaper's own drawing goes along, or the words it was ordered with, so a change to it is a retouch and not a new picture. Not with a message so long that the server would turn both away. */
const withDrawing = (text: string, now: string) => {
  const tag = now.startsWith(ORDERED) ? "painted" : "drawing", what = now.replace(ORDERED, "");
  return what && text.length + what.length < 115_000 ? `<${tag}>${what}</${tag}>\n${text}` : text;
};

/**
 * Reads one message. Returns the change to make, ready to run: the caller takes its undo snapshot, runs it and squashes
 * it into one undo step. With no key the answer is immediate (the built-in helper); with a key it's a promise.
 */
/** live: false once the chat that asked has closed or moved on, so a late reply adds nothing to your pictures. premium: ask through QloudUI's server. */
export function think(raw: string, files: Attachment[] = [], live: () => boolean = () => true, premium = false): (() => Reply) | Promise<() => Reply> {
  const { key, model, hits, retry, ...past } = useAgent.getState(), pics = files.filter((f) => f.kind === "image");
  const q = raw.trim();
  const again = premium && retry !== null && !files.length && MISSES.some((m) => q === againFor(m, retry)); // the one second try a build comes with: the server doesn't count it
  useAgent.setState({ doing: null, retry: /^finish the picture\W*$/i.test(q) ? retry : null }); // that one only brings what the build still owed
  const by = premium ? `premium ${useCommunity.getState().me?.id}` : "key", history = past.by === by ? past.history : [];
  const claude = premium || !!key, forgot = () => !premium && useAgent.getState().key !== key;
  if (premium && (pics.length > 1 || pics.length < files.length)) return () => ({ say: "Premium reads one picture with each message for now, and no other files.", changed: false, via: "claude" });
  if (!claude && files.length && !pics.length) return () => ({ say: "I can't read files here. Reading them with AI will come with Qloudy Premium.", changed: false, via: "helper", premium: true });
  if (!claude && pics.length) return (async () => { // the built-in helper can't see pictures, but it can make one the wallpaper
    const { assets: [a], trouble } = live() ? await keep(pics.slice(0, 1)) : { assets: [], trouble: "" };
    return () => {
      if (!a) return { say: trouble, changed: false, via: "helper" };
      useDraft.getState().edit((d) => setWallpaperTo(d, a));
      const more = q ? answer(q) : null;
      const unread = files.filter((f) => f.kind !== "image").map((f) => f.name);
      return { say: `That's your wallpaper now.${more?.changed ? ` ${more.say}` : ""}${pics.length > 1 ? " I used the first picture." : ""}${unread.length ? ` I can't read ${unread.join(", ")} here; reading files with AI will come with Qloudy Premium.` : ""}`, changed: true, via: "helper" };
    };
  })();
  if (!claude) return () => ({ ...answer(q), via: "helper" });
  const now = Date.now(), recent = hits.filter((t) => now - t < 60_000);
  if (recent.length >= MAX_PER_MINUTE && again) useAgent.setState({ retry }); // nothing was sent, so the second try is still there
  if (recent.length >= MAX_PER_MINUTE) return () => ({ say: `That's ${MAX_PER_MINUTE} messages in a minute, the most I send to Claude. Wait a moment.`, changed: false, via: "claude" });
  useAgent.setState({ hits: [...recent, now], doing: { step: "read" } });
  const listed = files.map((f) => (f.kind === "image" ? `Picture ${pics.indexOf(f) + 1}: ${f.name}` : `File: ${f.name}`)).join("; ");
  const text = `<theme>${JSON.stringify(themeNow()).replace(/</g, "\\u003c")}</theme>${listed ? `\n<attached>${listed}</attached>` : ""}\n\n${q || "(no words, only what's attached)"}`;
  const remembered = `${q.slice(0, MEMORY - (files.length ? 300 : 0))}${files.length ? ` [attached: ${files.map((f) => f.name).join(", ")}]` : ""}`.trim().slice(0, MEMORY); // later turns carry the brief, at most what the server takes back, and not the files again
  const builder = import("./agent-build").catch(() => null); // before asking: a page opened before a release can't load it any more, and Claude's answer would be paid for and thrown away
  const stale = (): Reply => ({ say: "QloudUI was updated while it was open, so I can't build until you refresh. Refresh the page, then send that again. This try used nothing.", changed: false, via: "claude" });
  type Heard = { msg: Answer; spent?: Spent };
  /** Its tool calls. One it was still writing when it ran out of room is half a call. */
  const callsOf = (msg: Answer): Call[] => (msg.stop_reason === "max_tokens" && msg.content[msg.content.length - 1]?.type === "tool_use" ? msg.content.slice(0, -1) : msg.content).flatMap((b) => (b.type === "tool_use" && b.name ? [{ name: b.name, input: (b.input ?? {}) as Record<string, unknown> }] : []));
  /** Whether its wallpaper is the quick first version: asked for in 1500 to 4000 characters, where a finished one has 7000 or more. A server from before the sketch sends finished ones. */
  const isSketch = (calls: Call[]) => calls.some((c) => c.name === "draw_wallpaper" && typeof c.input.svg === "string" && c.input.svg.length < 5000);
  /** Shows Claude the desktop it built, its wallpaper painted and every part in its place, and takes its next version: what a designer does before
   *  handing work over. The first drawing is a sketch, so the first round paints it properly. Premium gets a second round when that brought no picture or left words nobody can read. Anything that goes wrong here leaves the version before, and rough says when that is still the sketch. */
  const lookAgain = async (first: Call[], ask: (text: string, jpeg: string) => Promise<Heard | string>): Promise<{ calls: Call[]; spent?: Spent; rough?: boolean }> => {
    let calls = first, spent: Spent | undefined, sketch = isSketch(first), shows = true; // shows: its drawing can be painted at all; one that can't isn't there to be finished
    const kit = await builder;
    // the wallpaper is settled apart from these: a look can't put another picture in its place
    const fixesOf = (more: Call[]) => more.filter((c) => !["draw_wallpaper", "retouch_wallpaper", "paint_wallpaper", "set_wallpaper", "use_picture_as_wallpaper", "use_library_picture", "design", "apply_template", "say"].includes(c.name));
    const order = calls.find((c) => c.name === "paint_wallpaper"), photo = order && photoOf(order.input.picture);
    if (premium && kit && photo && calls.some((c) => ["set_widgets", "make_look", "place_clock"].includes(c.name))) { // it placed the parts before the picture existed: now it sees where the subject really is, and which colours it really has
      const parts = kit.rehearse(calls), hard = parts.filter((p) => p.hard).map((p) => p.name), bare = await kit.shown(photo), whole = bare && (await kit.shown(photo, parts));
      if (!whole || !live() || forgot()) return { calls };
      doing({ step: "look", picture: `data:image/jpeg;base64,${bare}` });
      const built = JSON.stringify(calls.filter((c) => c !== order && c.name !== "say")).slice(0, 8000);
      const r = await ask(`<look>The finished picture, made by an image model from your order, on the desktop you built: your parts are on it as plain blocks, each in its real place, size and colours. The picture stays as it is; move the parts off its subject and take their colours from it.${hard.length ? ` Hard to read, the text is too close to its background: ${hard.join(", ")}.` : ""}</look>\n<asked>${q.slice(0, 2000)}</asked>\n<built>${built}</built>`, whole).catch(() => "");
      if (typeof r === "string" || r.msg.stop_reason === "refusal") return { calls };
      const more = callsOf(r.msg), said = more.find((c) => c.name === "say");
      return { calls: [...calls.filter((c) => !said || c.name !== "say"), ...fixesOf(more), ...(said ? [said] : [])], spent: r.spent };
    }
    for (let round = 0; round < (premium ? 2 : 1); round++) try {
      const mine = calls.filter((c) => c.name === "draw_wallpaper").pop(); // the last one is the wallpaper, any before it only join the pictures
      if (!kit || typeof mine?.input.svg !== "string" || !live() || forgot()) break;
      const parts = kit.rehearse(calls), hard = parts.filter((p) => p.hard).map((p) => p.name);
      if (round && !sketch && !hard.length) break;
      const svg = kit.bare(mine.input.svg);
      const jpeg = await kit.sketch(svg);
      shows = jpeg !== null;
      if (jpeg === "" || !live() || forgot()) break; // or stopped while it was being painted
      const whole = jpeg && ((await kit.sketch(svg, parts)) || jpeg); // the person sees the bare picture meanwhile, Claude the plan of the desktop on it
      doing(jpeg ? { step: sketch ? "paint" : "look", picture: `data:image/jpeg;base64,${jpeg}` } : { step: "repaint" });
      const built = JSON.stringify(calls.filter((c) => c !== mine && c.name !== "say")).slice(0, 8000);
      const about = !jpeg ? "Your drawing couldn't be painted: it isn't valid SVG, or it has too much in it. Draw it again with draw_wallpaper, simpler."
        : `${sketch ? "Your sketch" : "The finished picture"}, painted, on the desktop you built: your parts are on it as plain blocks, each in its real place, size and colours.${hard.length ? ` Hard to read, the text is too close to its background: ${hard.join(", ")}.` : ""}`;
      const r = await ask(`<look>${about}</look>\n<asked>${q.slice(0, 2000)}</asked>\n<built>${built}</built>\n<drawing>${svg}</drawing>`, whole ?? "").catch(() => "");
      if (typeof r === "string" || r.msg.stop_reason === "refusal") break;
      spent = add([spent, r.spent]);
      const more = callsOf(r.msg), redrawn = more.find((c) => c.name === "draw_wallpaper")?.input.svg, again = redrawn ?? kit.retouch(svg, more.flatMap((c) => (c.name === "retouch_wallpaper" && Array.isArray(c.input.changes) ? c.input.changes : [])));
      const better = typeof again === "string" && (await kit.sketch(again)) !== null, fixes = fixesOf(more), said = more.find((c) => c.name === "say");
      calls = [...calls.flatMap((c) => (c === mine && better ? [{ ...c, input: { ...c.input, svg: again } }] : c.name === "say" && said ? [] : [c])), ...fixes, ...(said ? [said] : [])];
      shows ||= better;
      if (better && redrawn && jpeg) sketch = false; // a retouched sketch, or a simpler one, is still a sketch
    } catch { break; }
    return { calls, spent, rough: sketch && shows };
  };
  /** Turns Claude's answer into the change to make, the same whichever key paid for it. */
  const land = async ({ msg, spent: first }: Heard, ask: (text: string, jpeg: string) => Promise<Heard | string>): Promise<() => Reply> => {
    let spent = first;
    if (msg.stop_reason === "refusal") return () => ({ say: "Claude declined that one. Try saying it another way.", changed: false, via: "claude", spent });
    const cut = msg.stop_reason === "max_tokens";
    let calls = callsOf(msg), rough = cut && isSketch(calls);
    const reply = msg.content.flatMap((b) => (b.type === "text" && b.text ? [b.text] : [])).join(" ").trim();
    if (!calls.some((c) => c.name === "say") && reply) calls.push({ name: "say", input: { message: reply } });
    if (!cut) { const seen = await lookAgain(calls, ask).catch(() => ({ calls, spent: undefined, rough: isSketch(calls) })); calls = seen.calls; spent = add([spent, seen.spent]); rough = !!seen.rough; }
    calls = [...calls.filter((c) => c.name !== "set_widgets"), ...calls.filter((c) => c.name === "set_widgets")]; // last, so they find room beside the widgets it made
    // only a picture Claude picks joins your pictures, and only while the reply is still wanted
    const picked = [...new Set(calls.flatMap((c) => (c.name === "use_picture_as_wallpaper" && Number.isInteger(c.input.picture) && pics[(c.input.picture as number) - 1] ? [c.input.picture as number] : [])))];
    const kept = picked.length && live() && !forgot() ? await keep(picked.map((n) => pics[n - 1])) : { assets: [], trouble: "" };
    const kit = (await builder)!, ready = await kit.prepare(calls, () => live() && !forgot());
    const wanted = { assets: pics.map((_, i) => kept.assets[picked.indexOf(i + 1)]), trouble: kept.trouble };
    return () => {
      if (forgot()) return { say: "You forgot the key while I was thinking, so I left the theme as it was.", changed: false, via: "claude" };
      const made = kit.watchMade(), r = runCalls(calls, wanted.assets, (c) => kit.build(c, ready, q));
      const also = made();
      if (cut) r.said = `${r.said} That was a lot for one message, so I stopped partway. Say "go on" and I'll build the rest.`;
      if (rough) r.said = `${r.said} The wallpaper is still my sketch, because the finished picture didn't come through. Say "finish the picture" and I'll paint it.`;
      if (wanted.trouble) r.said = `${r.said} ${wanted.trouble}`;
      useAgent.setState((s) => ({ by, history: [...(s.by === by ? s.history : []), { role: "user" as const, content: remembered }, { role: "assistant" as const, content: r.said.slice(0, MEMORY) || "Done." }].slice(-MAX_TURNS) }));
      if (premium && !again && q && !files.length && calls.some((c) => c.name === "design" && c.input.whole_theme === true)) useAgent.setState({ retry: q });
      return { say: r.said, changed: r.changed || !!also, via: "claude", spent, also, next: nextOf(calls) };
    };
  };
  if (premium) return (async () => {
    const kit = await builder, quick = !files.length && !again && isQuick(q), keeps = !again || q.startsWith(againFor("Wrong colours", "")); // the one second try that is about the picture they have
    if (!kit || !live()) { if (again) useAgent.setState({ retry }); return stale; } // or stopped already: nothing to ask
    const ask = async (body: Parameters<typeof askQloudy>[0]): Promise<Heard | string> => { const r = await askQloudy(body, heard, live); return typeof r === "string" ? r : { msg: r, spent: spentOf(r.spent) }; };
    const painted = quick || !keeps ? "" : await kit.paintedNow();
    if (!live()) return stale;
    const r = await ask({ text: quick || !keeps ? text : withDrawing(text, kit.drawingNow()), history, ...(again && { again }), ...(quick && { quick }), ...(painted && { painted }), ...(pics[0] && { picture: { media_type: pics[0].mime, data: pics[0].data } }) });
    if (typeof r === "string") return () => { if (again) useAgent.setState({ retry }); return { say: r, changed: false, via: "claude" }; }; // nothing came, so the second try is still there
    return land(r, (text, data) => ask({ text, history: [], ...(data && { picture: { media_type: "image/jpeg", data } }) }));
  })();
  return (async () => {
    const kit = await builder;
    if (!kit || !live()) return stale; // or stopped already: nothing to ask
    let A: typeof AnthropicClient | undefined;
    const stopper = new AbortController(), watch = setInterval(() => { if (!live()) stopper.abort(); }, 400);
    try {
      const { default: Anthropic } = await import("@anthropic-ai/sdk"); // loaded on the first Claude message, not with the app
      A = Anthropic;
      const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 120_000 }); // a whole theme with a drawn wallpaper takes a while; a stalled connection frees the chat after two minutes // the person's own key, in their own app
      let beta = model !== "claude-haiku-5-5"; // the server-side fallback beta: if Anthropic retires it, the 400 says so and the call goes again without it
      const ask = async (messages: { role: string; content: unknown }[]): Promise<Heard> => {
        const send = () => client.beta.messages.create({
          model, max_tokens: 16000, output_config: { effort: "low" }, system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }], tools: TOOLS, tool_choice: { type: "auto" },
          messages: messages as never, // shortcut: the blocks are built and checked in attach.ts and blockOf; spelling out the SDK's union types adds nothing
          ...(beta && { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }),
        }, { signal: stopper.signal }); // Stop cancels the request, so the person's key isn't billed for an answer nobody waits for
        const msg = await send().catch((e: { status?: number; message?: string }) => { if (!beta || e?.status !== 400 || !/beta|fallback/i.test(e.message ?? "")) throw e; beta = false; return send(); });
        return { msg: msg as Answer, spent: costOf(msg) };
      };
      const full = withDrawing(text, kit.drawingNow());
      return await land(await ask([...history, { role: "user", content: files.length ? [...files.map(blockOf), { type: "text", text: full }] : full }]), (text, data) => ask([{ role: "user", content: [...(data ? [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data } }] : []), { type: "text", text }] }]));
    } catch (e) {
      const say = A ? trouble(e, A) : "I couldn't load the part that talks to Claude. Restart QloudUI and try again.";
      return () => ({ say, changed: false, via: "claude" });
    } finally { clearInterval(watch); }
  })();
}
