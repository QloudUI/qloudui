import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { History, X } from "lucide-react";
import { ChatInput, SentFiles, sentOf, type Sent } from "./chat-input";
import type { Attachment } from "./attach";
import { answered, asked, markUndone, newChat, openChat, useChats, watchBuild } from "./chats";
import { Cloud } from "./cloud";
import { lite } from "./prefs";
import { CLOCK, dockOf, clockOf, moveDock, setDock, type DockAt } from "./preview";
import { TEMPLATES, UiFont } from "./schema/theme";
import { oneStep, templateById, useDraft, type Also } from "./theme-state";
import { matchNow, useMatchWall } from "./match-wall";
import { modelName, think, useAgent } from "./agent";
import { isTauri } from "@tauri-apps/api/core";
import { MODULES } from "./modules";
import { partOf } from "./shell-draw";
import { premiumAnswer, useStanding, wantsMaking } from "./premium";
import { PremiumSheet, ReplyActions } from "./cloudy-premium";
import type { Spent } from "../supabase/functions/_shared/price.ts";
import { ChatSides, ChatSky, CloudSays, Ideas, keepSide, PREMIUM_NOTE, snapNow, takeBack, UndoReply, Used, UsedSoFar, type ChatSide, type Snap } from "./chat-parts";

/*
 * Qloudy Agent, floating on every page. Without a key it is the built-in helper below (answer): a handful of phrases that
 * change the theme being edited through the same store as Quick edit, so every change shows in the preview and can be undone.
 * With a Claude key (Developer tools, for testing) it asks Claude instead, through agent.ts.
 */
type State = ReturnType<typeof useDraft.getState>;
/** go: a page id to offer as a button. premium: offer the way to Qloudy Premium. */
export type Reply = { say: string; changed: boolean; via?: "helper" | "claude"; /** What Claude used for it. */ spent?: Spent; go?: string; premium?: boolean; also?: Also; /** What Claude offers to do next. */ next?: string[] };

const COLOURS: Record<string, string> = {
  pink: "#ff5fa2", rose: "#ff5fa2", red: "#f05252", orange: "#fb923c", amber: "#fbbf24", gold: "#fbbf24", yellow: "#facc15",
  lime: "#a3e635", green: "#4ade80", mint: "#5fe3cf", teal: "#2dd4bf", cyan: "#22d3ee", sky: "#5fc8ff", blue: "#3b82f6",
  indigo: "#818cf8", purple: "#a78bfa", violet: "#a78bfa", lavender: "#c4b5fd",
};
// template names only (plus a few unmistakable moods), so ordinary words like "minimal" or "focus" never swap the template
const TPL_WORDS: [RegExp, string][] = [
  [/\barena\b|\bgaming\b/, "arena"], [/\bcloud ?(nine|9)\b|\bpastel\b/, "cloud-nine"], [/\bcumulus\b/, "cumulus"], [/\bink\b/, "ink-paper"],
  [/\blo-?fi\b|\bcozy\b|\bcosy\b/, "lofi-room"], [/\bmidnight\b|\bneon\b/, "midnight-city"], [/\bstudy\b|\baurora\b/, "study-os"], [/\bcatppuccin\b|\bmocha\b/, "catppuccin-mocha"],
];
const HELP = "I can switch templates, move the dock, clock or taskbar, change the accent, font, corners and light or dark, and open any page of the app. Try “Arena”, “dock on the left”, “rounder corners” or “open the cursor page”.";
const ANSWERS: [RegExp, string][] = [
  [/\b(help|what can you|how do(es)? (this|it|you) work)\b/, HELP],
  [/\b(are you|is (this|it|the cloud))\b.*\b(real|ai|gpt|claude|bot)\b|^(ai|gpt|claude)\b/, "I'm the built-in helper: I know phrases and run on this computer without any AI service, so nothing you type leaves it. Making new pictures, icons and themes with AI is Qloudy Premium."],
  [/\b(apply|install)\b/, isTauri() ? "Open Apply to my PC. It shows your screen after the change, one button puts the theme on your desktop, and Put my old look back undoes it." : "Press Apply to my PC. It downloads the QloudUI desktop app for Windows or Mac, and your design with it, so the app opens with the same look."],
  [/\b(save|saved|data|stored|privacy|upload)\b/, "Your theme is saved on this computer as you edit, and it's still here after a restart. This free chat doesn't send anything anywhere; only Qloudy Premium does."],
];

/** Words I know, and the phrase to suggest for each, for a message I can't read. */
const NEAR: [string, string][] = [
  ["arena", "Arena"], ["gaming", "Arena"], ["cloud", "Cloud Nine"], ["pastel", "Cloud Nine"], ["ink", "Ink"], ["paper", "Ink"],
  ["lofi", "Lo-fi"], ["cozy", "Lo-fi"], ["cosy", "Lo-fi"], ["midnight", "Midnight"], ["neon", "Midnight"], ["study", "Study"], ["aurora", "Study"],
  ["dock", "dock on the left"], ["clock", "clock on the right"], ["bigger", "bigger icons"], ["smaller", "smaller icons"], ["random", "surprise me"],
  ["taskbar", "taskbar on top"], ["corner", "rounder corners"], ["font", "serif font"], ["dark", "dark mode"], ["light", "light mode"],
];
/** Other words people use for a page, on top of its name. */
const PAGE_WORDS: Record<string, string> = {
  cursor: "pointer|mouse", sounds: "sound|click sound", widgets: "widget|weather|calendar|countdown", typography: "fonts?|text size",
  market: "market|community|publish|post|share (my|a|the) theme|other people'?s themes", profile: "account|sign ?in|log ?in|register|sign ?up",
  assets: "pictures|my files|uploads", themes: "saved themes|my themes|versions", settings: "preferences|shortcuts? keys|hotkeys",
  apply: "apply|put it on (windows|my (pc|mac))", system: "lock ?screen|windows (look|accent)", launcher: "search box|app search",
  tray: "quick settings|toggles", island: "pill|dynamic island", layouts: "snap|split screen|side by side", windows: "window (borders?|style|corners|frames?)",
  guide: "how to use|tutorial|guide", devtools: "dev ?tools|theme file|json",
  start: "start (panel|menu)", desktop: "desktop icons|icon grid", studio: "quick edit|customi[sz]e|mix and match",
};
/** Pages whose name is an everyday word ("Desktop", "Files"): only their own phrases above count, never the bare name. */
const PHRASE_ONLY = new Set(["desktop", "assets", "windows", "start", "system", "apply"]);
const PAGES = MODULES.filter((m) => m.id !== "ai")
  .map((m) => ({ id: m.id, name: m.name, re: new RegExp(`\\b(${[!PHRASE_ONLY.has(m.id) && m.name.toLowerCase(), PAGE_WORDS[m.id]].filter(Boolean).join("|")})\\b`) }));
/** The page a message is about, if it names one: the one named first ("sounds for the dock" is about Sounds). */
export function pageIn(text: string) {
  let best: (typeof PAGES)[number] | undefined, at = Infinity;
  for (const p of PAGES) { const i = text.search(p.re); if (i >= 0 && i < at) { best = p; at = i; } }
  return best;
}

/** Edits to turn a into b, a swap of two letters counting as one ("arnea" is one from "arena"). */
function apart(a: string, b: string) {
  const d = [...Array(a.length + 1)].map((_, i) => [...Array(b.length + 1)].map((_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
/** The phrase closest to something I didn't understand: "studying" is near "Study", "arnea" near "Arena". */
export function nearest(text: string): string | undefined {
  const words = text.toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 3);
  for (const [key, phrase] of NEAR) for (const w of words)
    if ((key.length >= 4 && w.length >= 4 && (w.startsWith(key) || key.startsWith(w))) // "studying" for study, but "inkjet" isn't ink
      || (w.length >= 5 && key.length >= 5 && apart(w, key) <= (key.length >= 8 ? 2 : 1))) return phrase; // typos in longer words only: "lock", "area" and "noon" are words of their own
}

/**
 * Reads one message and changes the draft. The message is split into clauses ("arena, dock on the left and pink"),
 * and each clause only touches the thing it names, so "move the clock to the right" never moves the dock.
 * Questions are answered only when nothing was changed.
 */
export function answer(raw: string): Reply {
  const store = useDraft.getState, before = store().draft;
  const text = raw.toLowerCase().replace(/^\s*(hi|hey|hello|ciao|yo)\b[\s,!.]*(cloud\b)?[\s,!.]*/, "").trim(); // a greeting in front still counts
  if (!text) return { say: `Hi. ${HELP}`, changed: false };
  const making = wantsMaking(text);
  if (making === "sure" || /\b(premium|subscribe|subscription|upgrade)\b/.test(text)) return { say: premiumAnswer(), changed: false, premium: true };
  const said: string[] = [];
  let go: string | undefined;

  if (/\bmatch(es|ing)?\b.*\b(wallpaper|background)\b|\b(colou?rs?|accent) (from|of) (the |my )?(wallpaper|background)\b/.test(text)) {
    const on = !/\b(don'?t|do not|stop|no longer)\b/.test(text);
    useMatchWall.getState().set(on);
    if (!on) return { say: "The accent stays as it is now when the wallpaper changes.", changed: false };
    void matchNow(false); // it lands a moment later, as its own undo step
    return { say: "The accent now follows the wallpaper. Picking a colour yourself turns this off.", changed: false };
  }
  if (/^(please )?(undo|take (it|that) back)( (it|that|this|the last (change|one|step)))?(,? please)?[.!]?$/.test(text)) {
    if (!store().past.length) return { say: "There's nothing left to undo.", changed: false };
    store().back();
    return { say: "Undone.", changed: false }; // not a change of its own: an Undo button under it would redo
  }
  if (/^(please )?(reset|start over)( it| everything| the theme| all)?[.!]?$/.test(text)) {
    store().pick(store().baseId);
    return { say: `Back to the plain ${templateById(store().baseId).metadata.name} template.`, changed: store().draft !== before };
  }

  // a template first, so "arena with the dock on the left" lands the dock on Arena
  const tpl = /\b(random|surprise me)\b/.test(text)
    ? TEMPLATES.filter((t) => t.metadata.id !== store().baseId)[Math.floor(Math.random() * (TEMPLATES.length - 1))].metadata.id
    : TPL_WORDS.find(([re]) => re.test(text))?.[1];
  if (tpl) { store().pick(tpl); said.push(`Switched to ${templateById(tpl).metadata.name}.`); }

  const edit = (fn: Parameters<ReturnType<typeof store>["edit"]>[0]) => store().edit(fn);
  for (const c of text.split(/,|;|\.|\band\b|\bthen\b|\bwith\b/)) {
    const no = /\b(don'?t|do not|never|no longer|stop)\b/.test(c); // "don't hide the dock" means show it
    const isClock = /\b(clock|time)\b|\b(12|24)[ -]?(h|hour)/.test(c), isDock = /\b(dock|icons?|apps?)\b/.test(c) && !isClock;

    if (isClock) {
      let want = /\b(no|hide|remove|off|without)\b/.test(c) ? false : /\b(show|add|on)\b/.test(c) ? true : undefined;
      if (want !== undefined && no) want = !want;
      if (want === false) { if (clockOf(store().draft)) { store().setClock(false); said.push("Clock off."); } else said.push("The clock is already off."); continue; }
      const h = c.match(/\b(12|24)[ -]?(h|hour)/)?.[1];
      const v = c.match(/\b(top|bottom)\b/)?.[1], side = c.match(/\b(left|right)\b/)?.[1], mid = /\b(cent(er|re)|middle)\b/.test(c);
      if (want && !clockOf(store().draft)) { store().setClock(true); said.push("Clock on."); }
      else if (want && !(h || v || side || mid)) said.push("The clock is already on.");
      if ((h || v || side || mid) && !clockOf(store().draft)) store().setClock(true);
      if (h) { edit((d) => { clockOf(d)!.props.hour12 = h === "12"; }); said.push(`${h}-hour time.`); }
      if (v || side || mid) {
        const cur = clockOf(store().draft)!.frame.anchor;
        const at = (mid ? "center" : `${v ?? (cur.startsWith("bottom") ? "bottom" : "top")}-${side ?? (cur.endsWith("right") ? "right" : "left")}`) as keyof typeof CLOCK;
        edit((d) => { clockOf(d)!.frame = { ...CLOCK[at].frame }; });
        said.push(`The clock is ${CLOCK[at].label.toLowerCase()} now.`);
      }
      continue;
    }
    if (isDock) {
      const where = c.match(/\b(left|right|bottom)\b/)?.[1] as DockAt | undefined;
      if (where) {
        const clock = () => clockOf(useDraft.getState().draft)?.frame.anchor;
        const was = clock();
        edit((d) => moveDock(d, where));
        said.push(`The dock is on the ${where} now${clock() !== was ? ", and the clock moved to the left to make room" : ""}.`);
      }
      const grow = /\b(bigger|larger|huge|grow)\b/.test(c) ? 8 : /\b(smaller|tiny|shrink)\b/.test(c) ? -8 : 0;
      if (grow) {
        const size = Math.min(80, Math.max(32, dockOf(store().draft).props.iconSize + grow));
        if (size === dockOf(store().draft).props.iconSize) said.push(`Dock icons are already ${size} px, the ${grow > 0 ? "biggest" : "smallest"} they go.`);
        else { edit((d) => setDock(dockOf(d), undefined, size)); said.push(`Dock icons are ${size} px.`); }
      }
      if (/\bmagnif|\bzoom/.test(c)) {
        edit((d) => { dockOf(d).props.magnify = no || /\b(off|no|without)\b/.test(c) ? undefined : 150; });
        said.push(dockOf(store().draft).props.magnify ? "Dock icons grow under the pointer." : "Dock icons stay still under the pointer.");
        continue;
      }
      const hide = /\b(auto-?hide|hide)\b/.test(c), show = /\b(show|keep|visible)\b/.test(c);
      if (hide || show) {
        const want = hide !== no; // hide, or "don't show"
        edit((d) => { dockOf(d).props.autoHide = want; });
        said.push(want ? "The dock hides until you point at it." : "The dock stays visible.");
      }
    }
    if (/\btaskbar\b/.test(c) && /\b(top|bottom)\b/.test(c)) {
      const at = c.match(/\b(top|bottom)\b/)![1] as "top" | "bottom";
      if (!partOf(store().draft, "taskbar")) { said.push("This theme has no taskbar. You can add one on the Taskbar page."); go = "taskbar"; continue; }
      edit((d) => { partOf(d, "taskbar")!.props.position = at; });
      said.push(`The taskbar is at the ${at} now.`);
      continue;
    }
    if (/\bcorners?\b/.test(c)) {
      // "less round" first, or the "round" inside it would make them rounder
      const step = /\b(square|no round)/.test(c) ? -48 : /\b(sharp|sharper|less round|not (so )?round)/.test(c) ? -6 : /\b(round|rounder|rounded|soft|softer)\b/.test(c) ? 6 : 0;
      if (step && !no) {
        const was = store().draft.designTokens.radius;
        edit((d) => { for (const k in d.designTokens.radius) d.designTokens.radius[k] = Math.min(48, Math.max(0, d.designTokens.radius[k] + step)); });
        const same = Object.entries(store().draft.designTokens.radius).every(([k, v]) => v === was[k]);
        said.push(same ? `The corners are already as ${step > 0 ? "round" : "square"} as they go.` : step === -48 ? "Square corners." : step > 0 ? "Rounder corners." : "Sharper corners.");
        continue;
      }
    }
    const font = /\b(font|fonts|typeface|text|letters)\b/.test(c) && UiFont.options.find((f) => new RegExp(`\\b${f}\\b`).test(c));
    if (font && no) { said.push("The font stays as it is. Name the one you want, like “rounded font”."); continue; }
    if (font) {
      edit((d) => { for (const k in d.designTokens.typography) d.designTokens.typography[k] = font; });
      said.push(`The font is ${font} now.`);
      continue;
    }
    const mode = c.match(/\b(dark|light) (mode|theme|look)\b|\bgo (dark|light)\b/);
    if (mode) {
      const named = (mode[1] ?? mode[3]) as "dark" | "light";
      const m = no || new RegExp(`\\bno ${named}\\b`).test(c) ? (named === "dark" ? "light" : "dark") : named; // "no dark mode" means light
      edit((d) => { d.system = { ...d.system, appearance: { windows: m, apps: m } }; });
      said.push(`${m === "dark" ? "Dark" : "Light"} for Windows and apps. You'll see it once you apply the theme.`);
      continue;
    }
    const hexIn = c.match(/#[0-9a-f]{6}\b/)?.[0];
    const word = Object.keys(COLOURS).find((w) => new RegExp(`\\b${w}\\b`).test(c));
    if ((hexIn || word) && /\bwallpaper|background\b/.test(c)) { said.push("I can only change the accent colour. Wallpapers are in the Studio."); continue; }
    if (hexIn || word) {
      const colour = hexIn ?? COLOURS[word!];
      edit((d) => { d.designTokens.color.accent = colour; });
      said.push(`Accent set to ${hexIn ?? word}.`);
    }
  }

  const changed = store().draft !== before;
  if (said.length) return { say: said.join(" "), changed, go };
  if (making) return { say: premiumAnswer(), changed: false, premium: true }; // "make a wallpaper": nothing to edit in it, so it asks for a new one
  const page = pageIn(text), known =ANSWERS.find(([re]) => re.test(text))?.[1]; // the rest of the app: a button to the page that does it
  if (known) return { say: known, changed: false, go: page?.id };
  if (page) {
    if (page.id === "market" && /\b(post|publish|share|join)\b/.test(text)) return { say: "Anyone can browse the Marketplace. Posting a theme or joining the community needs a free account, made on your Profile.", changed: false, go: "market" };
    return { say: `That's on the ${page.name} page.`, changed: false, go: page.id };
  }
  const near = nearest(text); // nothing changes on a guess: it names the phrase and you say it
  return { say: ANSWERS.find(([re]) => re.test(text))?.[1] ?? (near ? `I don't know that one yet. The closest I know is “${near}”. Say that and I'll do it.` : `I don't know that one yet. ${HELP}`), changed: false };
}

type Msg = { id: number; who: "me" | "cloud"; text: string; files?: Sent[]; undo?: Snap; after?: State["draft"]; undone?: boolean; go?: string; premium?: boolean; next?: string[]; spent?: Spent; kept?: [chat: string, line: string] };
const CHIPS = ["Try Arena", "Dock on the left", "Rounder corners", "What can you do?"];
const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
let nextId = 1;

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [side, setSide] = useState<ChatSide>("chat"), fromReply = useRef(false);
  const member = useStanding() === "premium", asks = side === "premium" && member, premium = side === "premium" && !member; // premium: the way to get it takes the place of the messages; asks: you have it, and Claude answers here
  const button = useRef<HTMLButtonElement>(null), body = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLTextAreaElement>(null), log = useRef<HTMLOListElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };
  const asking = useRef(0); // bumped to drop a Claude reply still on its way
  const hush = () => { timers.current.forEach(clearTimeout); timers.current = []; asking.current++; setTyping(false); if (!member) setSide("chat"); }; // closing, or taking its seat on its page, also leaves the way to Premium
  useEffect(() => useChats.subscribe((s, was) => { if (was.owner && s.owner !== was.owner) { timers.current.forEach(clearTimeout); timers.current = []; asking.current++; setTyping(false); setMsgs([]); } }), []); // someone signed out: no late reply, and their words leave the screen
  useEffect(() => () => { timers.current.forEach(clearTimeout); asking.current++; }, []); // closing the app mid-reply must not change the theme behind your back
  const replies = msgs.filter((m) => m.who === "cloud").length; // the greeting is the first
  const current = useDraft((s) => s.draft); // an Undo is offered only while the theme is still exactly what that reply made it
  const key = useAgent((s) => s.key), model = useAgent((s) => s.model);

  // squash and stretch from the cloud's base: a hop when it opens, a nod when it answers
  const bounce = (big: boolean) => {
    if (reduced()) return;
    body.current?.animate?.(big
      ? [{ transform: "none" }, { transform: "scale(1.12, .84)", offset: 0.25 }, { transform: "translateY(-14px) scale(.94, 1.08)", offset: 0.55 }, { transform: "none" }]
      : [{ transform: "none" }, { transform: "translateY(3px) scale(1.04, .95)", offset: 0.4 }, { transform: "none" }],
      { duration: big ? 520 : 340, easing: "cubic-bezier(.3,.7,.4,1)" });
  };

  /* Qloudy Agent is the cloud's own page. Going there, the cloud flies from its corner onto its seat in the page, squashes as
     it lands, and the page opens in a circle from that spot. Leaving, it pops back into its corner. Opened straight on the
     page, it's simply already there. Reduced motion: it just swaps places. */
  const onAi = useLocation().pathname === "/ai";
  const [seated, setSeated] = useState(onAi);
  const flight = useRef<Animation | null>(null), going = useRef(0);
  useLayoutEffect(() => { // before paint, so the page never flashes before the cloud arrives
    const root = document.documentElement, trip = ++going.current, btn = button.current;
    if (onAi && !seated) {
      setOpen(false); hush(); // the chat closes as the cloud takes its seat: a reply still on its way would land unseen
      if (reduced() || !btn?.animate || document.hidden) { setSeated(true); return; }
      root.dataset.cloudEntering = "";
      const done = () => { if (going.current === trip) delete root.dataset.cloudEntering; };
      let tries = 0;
      const wait = () => { // the page may still be loading: wait for its seat, up to about 2 s
        if (going.current !== trip) return;
        const seat = document.querySelector<HTMLElement>("[data-cloud-seat]"), stage = document.querySelector<HTMLElement>("[data-ai-stage]");
        if (!seat || !stage) { if (++tries < 120) requestAnimationFrame(wait); else { done(); setSeated(true); } return; }
        try { fly(seat, stage); } catch { done(); setSeated(true); } // anything odd: skip the trip, never leave the page closed
      };
      const fly = (seat: HTMLElement, stage: HTMLElement) => {
        btn.removeAttribute("data-duck"); // out of its peek first, or it would land off to the side
        btn.getAnimations?.().forEach((x) => x.cancel()); // a pop-back or the duck still running would skew the box we measure
        seat.scrollIntoView?.({ block: "nearest" }); // a narrow window stacks the seat below the preview
        const a = btn.getBoundingClientRect(), b = seat.getBoundingClientRect(), st = stage.getBoundingClientRect();
        if (!a.width || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) { done(); setSeated(true); return; } // seat out of sight: just be there
        const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = b.width / a.width;
        flight.current = btn.animate([
          { transform: "none" },
          { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 110}px) scale(1.06) rotate(-10deg)`, offset: 0.42 }, // up and over, leaning into the turn
          { transform: `translate(${dx}px, ${dy}px) scale(${s * 1.25}, ${s * 0.75})`, offset: 0.86 }, // lands and squashes
          { transform: `translate(${dx}px, ${dy}px) scale(${s})` },
        ], { duration: 760, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
        flight.current.finished.then(() => {
          if (going.current !== trip) return;
          setSeated(true);
          const x = b.left + b.width / 2 - st.left, y = b.top + b.height / 2 - st.top, r = Math.hypot(Math.max(x, st.width - x), Math.max(y, st.height - y));
          if (!lite()) stage.animate([{ clipPath: `circle(${b.width / 2 + 8}px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], { duration: 700, easing: "cubic-bezier(.6,0,.3,1)" }); // starts slow, so you see it open from the cloud
          done(); // the opening animation now holds the clip; when it ends the page is simply there
        }, () => {});
      };
      requestAnimationFrame(wait);
    } else if (!onAi) {
      delete root.dataset.cloudEntering;
      const was = flight.current; flight.current = null; was?.cancel(); // left mid-flight: no half-finished trip
      if (seated || was) {
        setSeated(false);
        if (!reduced()) btn?.animate?.([{ transform: "scale(0.6)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.6 }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.3,.7,.4,1)" });
      }
    }
  }, [onAi]); // eslint-disable-line react-hooks/exhaustive-deps -- runs once per arrival or departure
  useEffect(() => () => { delete document.documentElement.dataset.cloudEntering; }, []);

  /* The cloud never sits on a control, a line of text or a picture. When one passes under its corner, it ducks to the screen's
     edge with only a peek showing, and comes back out when you point at it or Tab to it (App.css, .cloud-button[data-duck]). */
  useEffect(() => {
    const btn = button.current;
    if (!btn || !document.elementsFromPoint) return;
    const HIT = 'a[href], button, input, select, textarea, label, [role="switch"], [role="radio"], [role="slider"], [tabindex]:not([tabindex="-1"]), img, picture, video, canvas, figure';
    const words = (el: Element) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()); // text of its own, not a wrapper's
    let queued = 0;
    const check = () => {
      queued = 0;
      let under = false;
      if (!open && !seated && !flight.current) // a grid of points over the corner the cloud sits in, when it's out
        for (let i = 0; i < 7 && !under; i++) for (let j = 0; j < 7 && !under; j++) // every 12 px, closer than the smallest checkbox
          under = document.elementsFromPoint(innerWidth - 22 - 12 * i, innerHeight - 22 - 12 * j).some((el) => !btn.contains(el) && !el.closest("#cloud-chat") && (el.matches(HIT) || words(el)));
      btn.toggleAttribute("data-duck", under);
    };
    const soon = () => { if (!queued) queued = requestAnimationFrame(check); }; // at most once a frame, however fast you scroll
    let settle = 0; // a page opening checks once it has settled: 49 hit tests in the frame it appears slowed every switch
    const settled = () => { clearTimeout(settle); settle = window.setTimeout(soon, 150); };
    soon();
    addEventListener("scroll", soon, true); // capture: the page scrolls inside <main>, not the window
    addEventListener("resize", soon);
    const main = document.querySelector("main"), seen = new MutationObserver(settled); // a page opening or a row appearing
    if (main) seen.observe(main, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(queued); clearTimeout(settle); removeEventListener("scroll", soon, true); removeEventListener("resize", soon); seen.disconnect(); };
  }, [open, seated]);

  const toggle = (want = !open) => {
    if (want === open) return;
    setOpen(want);
    if (want) {
      bounce(true);
      if (!msgs.length) setMsgs([{ id: nextId++, who: "cloud", text: useAgent.getState().key ? "Hi, I'm Qloudy Agent, running on Claude. Describe the desktop you want." : `Hi, I'm Qloudy Agent. ${HELP}` }]);
      later(() => input.current?.focus(), 60);
    } else { hush(); button.current?.focus(); } // a reply still on its way would land with the chat closed
  };
  const toggleNow = useRef(toggle); toggleNow.current = toggle;
  useEffect(() => { // "Open the chat" elsewhere in the app, such as How to use
    const on = () => { toggleNow.current(true); later(() => input.current?.focus(), 60); };
    addEventListener("open-cloud-chat", on);
    return () => removeEventListener("open-cloud-chat", on);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- later is stable for the chat's life

  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [msgs, typing]);

  const send = (raw: string, files: Attachment[] = [], ready = false) => {
    const q = raw.trim();
    if ((!q && !files.length) || typing) return false;
    setMsgs((m) => [...m, { id: nextId++, who: "me" as const, text: q, files: sentOf(files) }].slice(-40)); // a long chat keeps its last 40 messages
    setTyping(true);
    const trip = asking.current, kept = asks;
    if (kept) { const was = [...msgs].reverse().find((m) => m.kept)?.kept![0]; newChat(); if (was) openChat(was); } // the chat on show here goes on, whichever one its page has open since
    const into = kept ? asked(q, sentOf(files)) : ""; // the Premium side's chats are kept, and its page lists them
    const finish = (apply: () => Reply) => {
      if (trip !== asking.current) return; // closed, or the app moved on, while Claude was thinking: a late reply must not change the theme
      const before = snapNow(), built = watchBuild(), fold = oneStep();
      let r: Reply;
      try { r = apply(); } catch { r = { say: "Something went wrong. Try again in a moment.", changed: false }; }
      fold(r.also); // a reply that did three things is one undo step
      const line = kept ? answered(into, { text: r.say, go: r.go, next: r.next, spent: r.spent, ...(r.changed && { build: built(before.draft) }) }) : "";
      const reply: Msg = { id: nextId++, who: "cloud", text: r.say, go: r.go, premium: r.premium, next: r.next, spent: r.spent, ...(kept && { kept: [into, line] as [string, string] }), ...(r.changed && { undo: before, after: useDraft.getState().draft }) };
      setMsgs((m) => [...(r.changed ? m.map((x) => ({ ...x, undo: undefined })) : m), reply]);
      setTyping(false);
      bounce(false);
    };
    later(() => { const next = ready && asks ? () => answer(q) : think(q, files, () => trip === asking.current, asks); if (typeof next === "function") finish(next); else void next.then(finish, () => finish(() => ({ say: "Something went wrong. Try again in a moment.", changed: false }))); }, reduced() ? 120 : 480);
    return true;
  };
  const say = (phrase: string) => send(phrase, [], true); // as on its page (ai.tsx): the built-in helper knows these, so they don't spend a Premium message
  const undo = (m: Msg) => {
    if (!m.undo) return;
    takeBack(m.undo);
    if (m.kept) markUndone(...m.kept);
    setMsgs((all) => all.map((x) => (x.id === m.id ? { ...x, undo: undefined, undone: true } : x)));
    input.current?.focus();
  };

  return (
    <>
      <section
        id="cloud-chat"
        role="dialog"
        aria-label="Qloudy Agent"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={(e) => { if (e.key === "Escape") toggle(false); }}
        className={`cloud-panel fixed bottom-[108px] right-6 z-40 flex h-[min(540px,calc(100vh-150px))] w-[min(380px,calc(100vw-48px))] flex-col overflow-hidden rounded-[22px] border border-line bg-surface shadow-[var(--edge),0_30px_80px_-20px_rgba(0,0,0,.5)] ${open ? "is-open" : ""}`}
      >
        <ChatSky side={side} />
        <header className="flex items-center gap-2.5 px-4 pt-3 pb-2">
          <Cloud kind="tile" className="size-7" />
          <h2 className="text-label font-semibold">Qloudy Agent</h2>
          <span className="rounded-full bg-bg px-2 py-0.5 text-caption text-ink-2">{asks ? "Premium · Claude" : key ? `Claude · ${modelName(model)}` : "Built-in, no key"}</span>
          {asks && <Link to="/ai" onClick={() => keepSide("premium")} aria-label="Past chats and builds" title="Past chats and builds" className="ml-auto grid size-8 place-items-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink"><History size={16} aria-hidden /></Link>}
          <button onClick={() => toggle(false)} aria-label="Close chat" className={`-mr-1.5 ${asks ? "" : "ml-auto "}grid size-8 place-items-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink`}><X size={16} /></button>
        </header>
        <ChatSides name="Cloud chat or Premium" side={side} onSide={(s) => { fromReply.current = false; setSide(s); }} />
        {premium && <div className="min-h-0 flex-1 overflow-y-auto"><PremiumSheet focus={fromReply.current} /></div>}
        <ol ref={log} hidden={premium} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-2 pb-3 text-body leading-5 motion-safe:scroll-smooth">
          {msgs.map((m, i) => m.who === "me"
            ? <li key={m.id} className="msg max-w-[85%] self-end rounded-[18px] rounded-br-[6px] bg-accent-fill px-3.5 py-2 text-on-accent [overflow-wrap:anywhere]"><span className="sr-only">You: </span><SentFiles files={m.files} /><span className="line-clamp-[10]">{m.text}</span></li>
            : <li key={m.id} className="msg flex gap-2">
                <CloudSays newest={i === msgs.length - 1 && !typing}>
                  {m.text}<Used spent={m.spent} />
                  <ReplyActions go={m.go} premium={m.premium} onPremium={() => { fromReply.current = true; setSide("premium"); }} />
                  <UndoReply can={!!m.undo && m.after === current} undone={m.undone} onUndo={() => undo(m)} />
                </CloudSays>
              </li>)}
          {typing && <li aria-hidden className="msg flex gap-2"><CloudSays newest><span className="flex h-5 items-center gap-1"><i className="dot" /><i className="dot" /><i className="dot" /></span></CloudSays></li>}
        </ol>
        {/* only the cloud's replies are announced: not your own words, not the typing dots */}
        <p aria-live="polite" className="sr-only"><span key={msgs.length}>{msgs.length > 1 && msgs[msgs.length - 1].who === "cloud" ? msgs[msgs.length - 1].text : ""}</span></p>
        {/* the first four say what it can do; after a reply they are ideas for the theme as it is now */}
        <div hidden={premium} className="flex flex-wrap gap-1.5 px-4 pb-3">
          {replies > 1 ? <Ideas turn={replies} onSay={say} next={[...msgs].reverse().find((m) => m.who === "cloud")?.next} onAsk={asks || key ? send : undefined} /> : CHIPS.map((c) => <button key={c} onClick={() => say(c.replace(/^Try /, ""))} className="btn btn-secondary btn-sm">{c}</button>)}
        </div>
        <ChatInput away={premium} helper={!asks && !key} onPremium={member ? () => setSide("premium") : undefined} onSend={send} busy={typing} inputRef={input} className={premium ? "hidden" : asks ? "px-3" : "px-3 pb-3"} label="Message Qloudy Agent" placeholder={asks ? "Calm study setup, or add a picture you like" : "Arena, dock on the left, pink…"} />
        {asks && <p className="px-4 pt-1.5 pb-3 text-center text-caption text-ink-3">{PREMIUM_NOTE}<UsedSoFar lines={msgs} /></p>}
      </section>

      <button
        ref={button}
        onClick={() => toggle()}
        aria-label="Qloudy Agent chat"
        aria-expanded={open}
        aria-controls="cloud-chat"
        aria-hidden={seated || undefined}
        inert={seated}
        className={`cloud-button fixed bottom-5 right-5 z-40 size-[76px] rounded-full ${seated ? "invisible" : ""}`}
      >
        <span ref={body} className="block size-full origin-[50%_78%]">
          <span className="cloud-bob block size-full"><Cloud className="size-full drop-shadow-[0_6px_10px_rgba(0,0,0,.28)]" /></span>
        </span>
      </button>
    </>
  );
}
