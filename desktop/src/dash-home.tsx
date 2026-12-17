import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowUp } from "lucide-react";
import { AS_MADE, type Looks } from "./dock-look";
import { useCatalogue } from "./catalogue-store";
import { isMade } from "./catalogue";
import { keepSide } from "./chat-parts";
import { buildsIn, looksIn, reopen, takeOffMade, themeOf, useChats } from "./chats";
import { Cloud, PremiumCloud } from "./cloud";
import { useLibrary } from "./library";
import { useStanding } from "./premium";
import { Preview } from "./preview";
import type { Theme } from "./schema/theme";
import { templateById, useDraft } from "./theme-state";

/* The Dashboard's way in: say what you want to Qloudy, carry on with a theme of your own, and keep another theme's widgets out of this one. */

/** One line to Qloudy. It answers on its own page, where the conversation goes on; with Premium it goes to the Premium side. */
export function AskQloudy() {
  const go = useNavigate(), member = useStanding() === "premium", [text, setText] = useState("");
  const send = (e: FormEvent) => {
    e.preventDefault();
    const ask = text.trim();
    if (!ask) return;
    if (member) keepSide("premium");
    void go("/ai", { state: { ask } });
  };
  return (
    <form onSubmit={send} className="dash-ask">
      <span aria-hidden className="size-9 shrink-0">{member ? <PremiumCloud className="size-full" /> : <Cloud className="size-full" />}</span>
      <input value={text} onChange={(e) => setText(e.target.value)} maxLength={600} aria-label={member ? "Describe a desktop to Qloudy Premium" : "Tell Qloudy what to change"}
        placeholder={member ? "A rainy neon city" : "Dock on the left, make it pink"} className="min-w-0 flex-1 bg-transparent text-label text-ink outline-none placeholder:text-ink-3" />
      <button aria-label="Ask Qloudy" disabled={!text.trim()} className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-fill text-on-accent transition-transform active:scale-[0.96] disabled:opacity-45"><ArrowUp size={17} aria-hidden /></button>
    </form>
  );
}

/** Widgets Qloudy made stay on when you move to another theme. Named on a plain template, where they're the only thing that isn't its own. */
export function LeftOver({ t, onOff }: { t: Theme; onOff: (text: string) => void }) {
  const items = useCatalogue((s) => s.items), names = Object.values(items).filter((s) => isMade(s.entry)).map((s) => s.entry.name), n = names.length;
  const plain = JSON.stringify(t) === JSON.stringify(templateById(t.metadata.id));
  if (!n || !plain) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg bg-surface-2 py-1.5 pr-1.5 pl-3 text-body text-ink-2">
      <span className="min-w-0 flex-1 basis-48 [overflow-wrap:anywhere]">{n > 2 ? `${names[0]} and ${n - 1} more things` : names.join(" and ")}, made by Qloudy, {n === 1 ? "is" : "are"} still on.</span>
      <button type="button" onClick={() => { takeOffMade(); onOff(`Took off ${n === 1 ? names[0] : `${n} things`}.`); }} className="btn btn-secondary btn-sm">Take {n === 1 ? "it" : "them"} off</button>
    </p>
  );
}

type Mine = { key: string; name: string; theme: Theme; looks?: Looks; at: number; open: () => void };
/** Your own themes, newest first: the ones you saved, and what Qloudy Premium built in your chats. Nothing until there is one besides the theme you're on. */
export function YourThemes({ onOpen }: { onOpen: (text: string) => void }) {
  const saved = useLibrary((s) => s.items), chats = useChats((s) => s.chats), now = useDraft((s) => s.draft);
  const mine: Mine[] = [
    ...buildsIn(chats).flatMap(({ chat, line }) => {
      const theme = themeOf(line.build);
      return theme ? [{ key: chat.id, name: theme.metadata.name === templateById(line.build.baseId).metadata.name ? chat.title : theme.metadata.name, theme, looks: looksIn(line.build) ?? AS_MADE, at: line.at, open: () => { reopen(line.build); } }] : [];
    }),
    ...saved.map((s) => ({ key: s.id, name: s.theme.metadata.name, theme: s.theme, looks: AS_MADE, at: s.savedAt, open: () => useDraft.getState().open(s.baseId, s.theme) })),
  ];
  const here = JSON.stringify(now), list = mine.sort((a, b) => b.at - a.at).filter((x) => JSON.stringify(x.theme) !== here).filter((x, i, all) => all.findIndex((y) => y.name === x.name) === i).slice(0, 4);
  if (!list.length) return null;
  return (
    <section aria-labelledby="mine-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="mine-h" className="font-display text-[19px] font-semibold tracking-tight text-ink">Carry on with one of yours</h2>
        <Link to="/themes" className="text-body text-ink-2 underline-offset-2 hover:text-ink hover:underline">All your themes</Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 @2xl:grid-cols-4">
        {list.map((x) => (
          <li key={x.key} className="past-build">
            <div aria-hidden inert className="pointer-events-none"><Preview t={x.theme} looks={x.looks} /></div>
            <button type="button" aria-label={`Open ${x.name}`} onClick={() => { x.open(); onOpen(`Now working on ${x.name}.`); }} className="past-cover mt-1.5 block w-full truncate px-1 pb-0.5 text-left text-body font-medium text-ink">{x.name}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
