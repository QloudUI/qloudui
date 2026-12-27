import { isTauri } from "@tauri-apps/api/core";
import { matchNow, useMatchWall } from "./match-wall";
import { applyMood, MOODS, type MoodId } from "./moods";
import { MODULES } from "./modules";
import { premiumAnswer, wantsMaking } from "./premium";
import { CLOCK, clockOf, dockOf, moveDock, placeClock, setDock, type DockAt } from "./preview";
import { TEMPLATES, UiFont } from "./schema/theme";
import { partOf } from "./shell-draw";
import { templateById, useDraft, type Also } from "./theme-state";
import type { Spent } from "../supabase/functions/_shared/price.ts";

/* Qloudy Agent's built-in helper. In a file of its own: agent.ts needs it, and assistant.tsx needs agent.ts. */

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
// the mood buttons, said: only as a whole phrase, so "lighter blue" or "bold font" stays what it was
const MOOD = /^(?:(?:please|can you) )?(?:make (?:it|this|that|everything|my (?:desktop|theme)) )?(?:(?:a (?:bit|little)|much|even) )?(calmer|more calm|cosier|cozier|bolder|more bold|darker|lighter|quieter|less busy)(?: please)?[?!]?$/;
const MOOD_ID: Record<string, MoodId> = { "more calm": "calmer", cozier: "cosier", "more bold": "bolder", "less busy": "quieter" };
export const HELP = "I can switch templates, move the dock, clock or taskbar, change the accent, font, corners and light or dark, and open any page of the app. Try “Arena”, “dock on the left”, “rounder corners” or “open the cursor page”.";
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
  cursor: "pointer|mouse", sounds: "sound|click sound", widgets: "widget|weather|calendar|countdown|world clock|time zones?|quick launch", typography: "fonts?|text size",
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
        edit((d) => placeClock(d, at));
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
    const feel = c.trim().match(MOOD)?.[1];
    if (feel) {
      const id = MOOD_ID[feel] ?? (feel as MoodId), was = JSON.stringify(store().draft);
      edit((d) => applyMood(d, id));
      said.push(JSON.stringify(store().draft) === was ? "That's as far as it goes for this theme." : `${MOODS.find((m) => m.id === id)!.did}. Say it again to go further.`);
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
