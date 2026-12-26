import { beforeEach, expect, it } from "vitest";
import { answer } from "./answer";
import { clockOf, dockAt, dockOf } from "./preview";
import { TEMPLATES, type Theme } from "./schema/theme";
import { useDraft } from "./theme-state";

// The landing page's chat shows the free agent at work. What it does there must be what the app does: both hear the same sentences.
const { hear, fresh, wantsNew, wantsUndo } = Object.values(import.meta.glob("../../landing-hear.js", { eager: true }))[0] as Record<string, (...a: any[]) => any>;
const page = Object.values(import.meta.glob("../../landing.js", { query: "?raw", import: "default", eager: true }))[0] as string;
const list = Object.values(import.meta.glob("../../templates.js", { query: "?raw", import: "default", eager: true }))[0] as string;
const looks = JSON.parse(/window\.QLOUDUI_LOOKS = (\[.*?\]);\r?\n/.exec(list)![1]) as { id: string }[];
const T = (s: string, vars: Record<string, unknown> = {}) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
const seen = (t: Theme) => ({ id: useDraft.getState().baseId, dock: dockAt(dockOf(t).frame), size: dockOf(t).props.iconSize, hide: dockOf(t).props.autoHide, clock: clockOf(t)?.frame.anchor ?? null, twelve: clockOf(t)?.props.hour12 ?? false,
  accent: t.designTokens.color.accent, round: t.designTokens.radius.md, font: Object.values(t.designTokens.typography)[0] });
/** Every English sentence the page says to the agent: the story's and the buttons'. */
const said = [...page.matchAll(/^const (?:TALK|CHIPS) = (\[.*\]);/gm)].flatMap((m) => [...m[1].matchAll(/, '([^']+)'\]/g)].map((s) => s[1]));

beforeEach(() => { localStorage.clear(); useDraft.getState().pick("cumulus"); });

it("knows the app's free templates as they come", () => {
  expect(looks.map((l) => l.id).sort()).toEqual(TEMPLATES.map((t) => t.metadata.id).sort());
  for (const l of looks) { useDraft.getState().pick(l.id); expect(fresh(l), l.id).toEqual(seen(useDraft.getState().draft)); }
});

it("says at least ten things, and undo is one of them", () => { expect(said.length).toBeGreaterThan(9); expect(said.some(wantsUndo)).toBe(true); });

it.each([...said.filter((s) => !wantsUndo(s) && s !== "surprise me"), "arena with the dock on the right", "dock on the right", "clock bottom right, dock on the right", "smaller icons and square corners", "don't hide the dock", "hide the dock", "12-hour clock", "no clock",
  "midnight, dock on the left and pink", "clock on the bottom", "make it #5fc8ff", "serif font, sharper corners", "a pink wallpaper", "forest"])("does what the app does: %s", (text) => {
  const steps = hear(text, fresh(looks.find((l) => l.id === "cumulus")!), looks, T); answer(text);
  expect(steps.at(-1)?.look ?? fresh(looks.find((l) => l.id === "cumulus")!)).toEqual(seen(useDraft.getState().draft));
});

it("a surprise is another template, and a wish for something new isn't the free helper's", () => {
  const now = fresh(looks.find((l) => l.id === "arena")!);
  for (let i = 0; i < 40; i++) expect(hear("surprise me", now, looks, T)[0].look.id).not.toBe("arena");
  expect(wantsNew("draw me a wallpaper of my street")).toBe(true); expect(wantsNew("dock on the left")).toBe(false);
});
