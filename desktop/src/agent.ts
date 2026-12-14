import { create } from "zustand";
import type AnthropicClient from "@anthropic-ai/sdk";
import { answer, type Reply } from "./assistant";
import { CLOCK, clockOf, dockAt, dockOf, moveDock, setDock, type ClockAt, type DockAt } from "./preview";
import { TEMPLATES } from "./schema/theme";
import { templateById, useDraft } from "./theme-state";
import { assetOf, BUILT_IN, setWallpaperTo, usePictures } from "./pictures";
import type { Asset } from "./schema/theme";
import type { Attachment } from "./attach";
import { askQloudy } from "./community";
import { useCommunity } from "./me";
import { SYSTEM, TOOLS } from "../supabase/functions/_shared/qloudy-prompt.ts";

/*
 * Qloudy Agent: the cloud's brain, shared by the Qloudy Agent page and the floating cloud.
 * With no key it is the built-in phrase helper (answer). With the person's own Claude key it asks Claude, which answers
 * with tool calls that change the theme being edited, through the same store as Quick edit, so every change shows in the
 * preview and can be undone. On the Premium side of the chat the same question goes to QloudUI's server instead, which asks
 * Claude with its own key (supabase/functions/qloudy). Same shape as the website's agent (server.mjs): screen state in, tool calls out.
 * The key lives only in memory: it is never written to disk, a file, a log or localStorage, and it goes only to Anthropic.
 */
export const MODELS = [
  { id: "claude-sonnet-5-5", name: "Sonnet 5.5", inUsd: 2, outUsd: 10 },
  { id: "claude-haiku-5-5", name: "Haiku 5.5", inUsd: 0.1, outUsd: 0.5 },
  { id: "claude-opus-5-5", name: "Opus 5.5", inUsd: 4, outUsd: 20 },
] as const;
export type ModelId = (typeof MODELS)[number]["id"];
export const modelName = (id: ModelId) => MODELS.find((m) => m.id === id)!.name;
const KEY_SHAPE = /^sk-ant-[\w-]{20,300}$/;
const MAX_PER_MINUTE = 8; // the key's owner pays for every message: a runaway loop of clicks can't burn through it
const MAX_TURNS = 12; // the conversation Claude sees: the last few messages, enough for "now make it darker"

type Turn = { role: "user" | "assistant"; content: string };
/** by: whose talk the history is, a key's or one Premium member's, so nobody's words go out with someone else's message. */
type AgentState = { key: string | null; model: ModelId; history: Turn[]; by: string; hits: number[] };
export const useAgent = create<AgentState>(() => ({ key: null, model: "claude-sonnet-5-5", history: [], by: "", hits: [] }));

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

/** What Claude sees about the theme, so "bigger" and "the other side" mean something. */
function themeNow() {
  const { baseId, draft } = useDraft.getState(), dock = dockOf(draft), clock = clockOf(draft);
  return {
    template: baseId, accent: draft.designTokens.color.accent,
    dock: { side: dockAt(dock.frame), icon_size: dock.props.iconSize, auto_hide: dock.props.autoHide },
    clock: clock ? { at: clock.frame.anchor, hour12: clock.props.hour12 } : "off",
  };
}

/** The parts of Claude's reply the app reads, from Anthropic or from QloudUI's server. */
export type Answer = { stop_reason: string | null; content: { type: string; name?: string; input?: unknown; text?: string }[] };
type Call = { name: string; input: Record<string, unknown> };
/** Runs Claude's tool calls on the draft. Every input is checked again here: a tool call is untrusted input. */
export function runCalls(calls: Call[], walls: (Asset | undefined)[] = []): { said: string; changed: boolean } {
  const store = useDraft.getState, before = store().draft;
  let said = "";
  const edit = (fn: Parameters<ReturnType<typeof store>["edit"]>[0]) => store().edit(fn);
  for (const { name, input: i } of calls) {
    if (name === "say" && typeof i.message === "string") said = i.message.slice(0, 600);
    else if (name === "apply_template" && TPL_IDS.includes(i.template as string)) store().pick(i.template as string);
    else if (name === "move_dock" && ["bottom", "left", "right"].includes(i.side as string)) edit((d) => moveDock(d, i.side as DockAt));
    else if (name === "set_dock_icons" && Number.isFinite(i.size)) edit((d) => setDock(dockOf(d), undefined, Math.round(Math.min(80, Math.max(32, i.size as number)))));
    else if (name === "set_dock_hiding" && typeof i.hide === "boolean") edit((d) => { dockOf(d).props.autoHide = i.hide as boolean; });
    else if (name === "set_clock" && typeof i.show === "boolean") store().setClock(i.show);
    else if (name === "place_clock" && CLOCK_AT.includes(i.where as ClockAt)) {
      if (!clockOf(store().draft)) store().setClock(true);
      edit((d) => { clockOf(d)!.frame = { ...CLOCK[i.where as ClockAt].frame }; });
    } else if (name === "set_clock_hours" && (i.hours === "12" || i.hours === "24")) {
      if (!clockOf(store().draft)) store().setClock(true);
      edit((d) => { clockOf(d)!.props.hour12 = i.hours === "12"; });
    } else if (name === "use_picture_as_wallpaper" && Number.isInteger(i.picture) && walls[(i.picture as number) - 1]) {
      const a = walls[(i.picture as number) - 1]!;
      edit((d) => setWallpaperTo(d, a));
    } else if (name === "set_accent" && typeof i.color === "string" && /^#[0-9a-f]{6}$/i.test(i.color)) edit((d) => { d.designTokens.color.accent = (i.color as string).toLowerCase(); });
  }
  const changed = store().draft !== before;
  return { said: said || (changed ? `Done. You're on ${templateById(store().baseId).metadata.name}.` : "I couldn't change anything for that."), changed };
}

const money = (usd: number) => (usd < 0.01 ? "under $0.01" : `about $${usd.toFixed(2)}`);

function trouble(e: unknown, A: typeof AnthropicClient): string {
  if (e instanceof A.AuthenticationError) return "Anthropic rejected that key. Check it, or press Forget key and paste it again.";
  if (e instanceof A.PermissionDeniedError) return "This key isn't allowed to use that model. Try another model.";
  if (e instanceof A.RateLimitError) return "Too many messages for this key right now. Wait a minute and try again.";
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

/**
 * Reads one message. Returns the change to make, ready to run: the caller takes its undo snapshot, runs it and squashes
 * it into one undo step. With no key the answer is immediate (the built-in helper); with a key it's a promise.
 */
/** live: false once the chat that asked has closed or moved on, so a late reply adds nothing to your pictures. premium: ask through QloudUI's server. */
export function think(raw: string, files: Attachment[] = [], live: () => boolean = () => true, premium = false): (() => Reply) | Promise<() => Reply> {
  const { key, model, hits, ...past } = useAgent.getState(), pics = files.filter((f) => f.kind === "image");
  const q = raw.trim();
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
  if (recent.length >= MAX_PER_MINUTE) return () => ({ say: `That's ${MAX_PER_MINUTE} messages in a minute, the most I send to Claude. Wait a moment.`, changed: false, via: "claude" });
  useAgent.setState({ hits: [...recent, now] });
  const listed = files.map((f) => (f.kind === "image" ? `Picture ${pics.indexOf(f) + 1}: ${f.name}` : `File: ${f.name}`)).join("; ");
  const text = `<theme>${JSON.stringify(themeNow())}</theme>${listed ? `\n<attached>${listed}</attached>` : ""}\n\n${q || "(no words, only what's attached)"}`;
  const content = files.length ? [...files.map(blockOf), { type: "text" as const, text }] : text;
  const remembered = `${q.slice(0, files.length ? 700 : 1000)}${files.length ? ` [attached: ${files.map((f) => f.name).join(", ")}]` : ""}`.trim().slice(0, 1000); // later turns carry how it began, at most what the server takes back, and not the files again
  /** Turns Claude's answer into the change to make, the same whichever key paid for it. */
  const land = async (msg: Answer, cost?: string): Promise<() => Reply> => {
    if (msg.stop_reason === "refusal") return () => ({ say: "Claude declined that one. Try saying it another way.", changed: false, via: "claude", cost });
    const calls = msg.content.flatMap((b) => (b.type === "tool_use" && b.name ? [{ name: b.name, input: (b.input ?? {}) as Record<string, unknown> }] : []));
    const reply = msg.content.flatMap((b) => (b.type === "text" && b.text ? [b.text] : [])).join(" ").trim();
    if (!calls.some((c) => c.name === "say") && reply) calls.push({ name: "say", input: { message: reply } });
    // only a picture Claude picks joins your pictures, and only while the reply is still wanted
    const picked = [...new Set(calls.flatMap((c) => (c.name === "use_picture_as_wallpaper" && Number.isInteger(c.input.picture) && pics[(c.input.picture as number) - 1] ? [c.input.picture as number] : [])))];
    const kept = picked.length && live() && !forgot() ? await keep(picked.map((n) => pics[n - 1])) : { assets: [], trouble: "" };
    const wanted = { assets: pics.map((_, i) => kept.assets[picked.indexOf(i + 1)]), trouble: kept.trouble };
    return () => {
      if (forgot()) return { say: "You forgot the key while I was thinking, so I left the theme as it was.", changed: false, via: "claude" };
      const r = runCalls(calls, wanted.assets);
      if (wanted.trouble) r.said = `${r.said} ${wanted.trouble}`;
      useAgent.setState((s) => ({ by, history: [...(s.by === by ? s.history : []), { role: "user" as const, content: remembered }, { role: "assistant" as const, content: r.said }].slice(-MAX_TURNS) }));
      return { say: r.said, changed: r.changed, via: "claude", cost };
    };
  };
  if (premium) return (async () => {
    const r = await askQloudy({ text, history, ...(pics[0] && { picture: { media_type: pics[0].mime, data: pics[0].data } }) });
    return typeof r === "string" ? () => ({ say: r, changed: false, via: "claude" }) : land(r);
  })();
  return (async () => {
    let A: typeof AnthropicClient | undefined;
    try {
      const { default: Anthropic } = await import("@anthropic-ai/sdk"); // loaded on the first Claude message, not with the app
      A = Anthropic;
      const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 60_000 }); // a stalled connection frees the chat after a minute // the person's own key, in their own app
      const msg = await client.beta.messages.create({
        model, max_tokens: 16000, output_config: { effort: "low" }, system: SYSTEM, tools: TOOLS, tool_choice: { type: "auto" },
        messages: [...history, { role: "user", content: content as never }], // shortcut: the blocks are built and checked in attach.ts and blockOf; spelling out the SDK's union types adds nothing
        ...(model !== "claude-haiku-5-5" && { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }),
      });
      const price = MODELS.find((m) => m.id === msg.model) ?? MODELS.find((m) => m.id === model)!, u = msg.usage; // a fallback answers at its own price
      return await land(msg as Answer, money((u.input_tokens * price.inUsd + u.output_tokens * price.outUsd) / 1e6));
    } catch (e) {
      const say = A ? trouble(e, A) : "I couldn't load the part that talks to Claude. Restart QloudUI and try again.";
      return () => ({ say, changed: false, via: "claude" });
    }
  })();
}
