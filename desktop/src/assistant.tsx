import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { History, X } from "lucide-react";
import { answer, HELP, type Reply } from "./answer";
import { ChatInput, SentFiles, sentOf, type Sent } from "./chat-input";
import type { Attachment } from "./attach";
import { answered, asked, markUndone, newChat, openChat, useChats, watchBuild } from "./chats";
import { Cloud } from "./cloud";
import { lite } from "./prefs";
import { oneStep, useDraft } from "./theme-state";
import { modelName, think, useAgent } from "./agent";
import { loadPlan, useStanding } from "./premium";
import { PremiumSheet, ReplyActions } from "./cloudy-premium";
import { ReportAnswer } from "./report";
import { first } from "./moments";
import type { Spent } from "../supabase/functions/_shared/price.ts";
import { ChatSides, ChatSky, CloudSays, Ideas, keepSide, PREMIUM_NOTE, SecondTry, snapNow, takeBack, UndoReply, Working, Used, UsedSoFar, type ChatSide, type Snap } from "./chat-parts";

/*
 * Qloudy Agent, floating on every page. Without a key it is the built-in helper (answer.ts): a handful of phrases that
 * change the theme being edited through the same store as Quick edit, so every change shows in the preview and can be undone.
 * With a Claude key (Developer tools, for testing) it asks Claude instead, through agent.ts.
 */
type State = ReturnType<typeof useDraft.getState>;

type Msg = { id: number; who: "me" | "cloud"; text: string; files?: Sent[]; undo?: Snap; after?: State["draft"]; undone?: boolean; go?: string; premium?: boolean; next?: string[]; spent?: Spent; kept?: [chat: string, line: string] };
const CHIPS = ["Try Arena", "Dock on the left", "Rounder corners", "What can you do?"];
const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
let nextId = 1;

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [side, setSide] = useState<ChatSide>("chat"), fromReply = useRef(false);
  useEffect(() => { if (open) void loadPlan(); }, [open]); // so the free chat knows the price when it's asked (premiumAnswer)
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

  const looked = useRef(false);
  /* The cloud never sits on a control, a line of text or a picture. When one passes under its corner, it ducks to the screen's
     edge with only a peek showing, and comes back out when you point at it or Tab to it (App.css, .cloud-button[data-duck]). */
  useEffect(() => {
    const btn = button.current;
    if (!btn || !document.elementsFromPoint) return;
    const HIT = 'a[href], button, input, select, textarea, label, [role="switch"], [role="radio"], [role="slider"], [tabindex]:not([tabindex="-1"]), img, picture, video, canvas, figure';
    const words = (el: Element) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()); // text of its own, not a wrapper's
    let queued = 0;
    const check = (i = 0) => { // a grid of points over the corner the cloud sits in, when it's out: a column a frame, as all 49 at once held a slow computer up
      queued = 0;
      let under = false;
      if (!open && !seated && !flight.current) {
        for (let j = 0; j < 7 && !under; j++) // every 12 px, closer than the smallest checkbox
          under = document.elementsFromPoint(innerWidth - 22 - 12 * i, innerHeight - 22 - 12 * j).some((el) => !btn.contains(el) && !el.closest("#cloud-chat") && (el.matches(HIT) || words(el)));
        if (!under && i < 6) { queued = requestAnimationFrame(() => check(i + 1)); return; }
      }
      btn.toggleAttribute("data-duck", under);
    };
    const soon = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(() => check()); }; // a look that is under way starts over: its first columns may be out of date
    let settle = 0; // once the page stands still: 49 hit tests on every frame of a scroll, or in the frame a page opens, made a slow computer stutter
    const after = (ms: number) => { clearTimeout(settle); settle = window.setTimeout(soon, ms); }, settled = () => after(150);
    if (looked.current) soon(); else { looked.current = true; after(400); } // a page that is still opening moves everything: the first look waits until it stands
    addEventListener("scroll", settled, true); // capture: the page scrolls inside <main>, not the window
    addEventListener("resize", soon);
    const main = document.querySelector("main"), seen = new MutationObserver(settled); // a page opening or a row appearing
    if (main) seen.observe(main, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(queued); clearTimeout(settle); removeEventListener("scroll", settled, true); removeEventListener("resize", soon); seen.disconnect(); };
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
    if (kept) { const was = [...msgs].reverse().find((m) => m.kept)?.kept![0], { retry } = useAgent.getState(); newChat(); if (was) openChat(was); useAgent.setState({ retry }); } // the chat on show here goes on, whichever one its page has open since
    const into = kept ? asked(q, sentOf(files)) : ""; // the Premium side's chats are kept, and its page lists them
    const finish = async (apply: () => Reply) => {
      if (trip !== asking.current) return; // closed, or the app moved on, while Claude was thinking: a late reply must not change the theme
      const before = snapNow(), built = watchBuild(), fold = oneStep();
      let r: Reply;
      try { r = apply(); } catch { r = { say: "Something went wrong. Try again in a moment.", changed: false }; }
      fold(r.also); // a reply that did three things is one undo step
      const landed = useDraft.getState().draft, more = r.changed && r.via === "claude" ? await import("./reads-well").then((m) => m.readsWell(before.draft, () => trip === asking.current)).catch(() => "") : "";
      if (more) r = { ...r, say: r.say + more };
      const line = kept ? answered(into, { text: r.say, go: r.go, next: r.next, spent: r.spent, ...(r.changed && { build: built(before.draft) }) }) : "";
      const reply: Msg = { id: nextId++, who: "cloud", text: r.say, go: r.go, premium: r.premium, next: r.next, spent: r.spent, ...(kept && { kept: [into, line] as [string, string] }), ...(r.changed && { undo: before, after: more ? useDraft.getState().draft : landed }) };
      if (r.changed) first(r.via === "claude" ? "premium" : "ask");
      setMsgs((m) => [...(r.changed ? m.map((x) => ({ ...x, undo: undefined })) : m), reply]);
      if (trip !== asking.current) return; // closed while the wallpaper was measured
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
        {premium && <div className="premium-scroll"><PremiumSheet focus={fromReply.current} /></div>}
        <ol ref={log} hidden={premium} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-2 pb-3 text-body leading-5 motion-safe:scroll-smooth">
          {msgs.map((m, i) => m.who === "me"
            ? <li key={m.id} className="msg max-w-[85%] self-end rounded-[18px] rounded-br-[6px] bg-accent-fill px-3.5 py-2 text-on-accent [overflow-wrap:anywhere]"><span className="sr-only">You: </span><SentFiles files={m.files} /><span className="line-clamp-[10]">{m.text}</span></li>
            : <li key={m.id} className="msg flex gap-2">
                <CloudSays newest={i === msgs.length - 1 && !typing}>
                  {m.text}<Used spent={m.spent} />
                  <ReplyActions go={m.go} premium={m.premium} onPremium={() => { fromReply.current = true; setSide("premium"); }} />
                  <UndoReply can={!!m.undo && m.after === current} undone={m.undone} onUndo={() => undo(m)} />
                  {m.spent && <ReportAnswer asked={msgs.slice(0, i).filter((x) => x.who === "me").pop()?.text} answer={m.text} />}
                </CloudSays>
              </li>)}
          {typing && <li aria-hidden className="msg flex gap-2"><CloudSays newest><Working /></CloudSays></li>}
        </ol>
        {/* only the cloud's replies are announced: not your own words, not the typing dots */}
        <p aria-live="polite" className="sr-only"><span key={msgs.length}>{msgs.length > 1 && msgs[msgs.length - 1].who === "cloud" ? msgs[msgs.length - 1].text : ""}</span></p>
        {/* the first four say what it can do; after a reply they are ideas for the theme as it is now */}
        <div hidden={premium} className="flex flex-wrap gap-1.5 px-4 pb-3">
          {asks && !typing && <SecondTry onAsk={send} className="w-full" />}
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
