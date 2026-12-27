import { isTauri } from "@tauri-apps/api/core";
import { isMac } from "./keys";
import { Link, useSearchParams } from "react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Download, Keyboard, MessageCircle, Search } from "lucide-react";
import { byId, forOs, LATER, MODULES, REACH, SECTIONS, type Reach } from "./modules";
import { hereOs, useOs, type Os } from "./computer";
import { FirstOpen, OPEN_CARE, OPEN_FIRST } from "./first-open";
import { APPS, appUrl } from "./get-app";
import { Header } from "./pages";
import { Preview, Segmented } from "./preview";
import { useDraft } from "./theme-state";
import { startTour } from "./tour-state";
import { Cloud, PremiumCloud } from "./cloud";
import { perMonth, useStanding, type Standing } from "./premium";
import { usePlanHere } from "./subscribe";
import { connected } from "./community";
import { Key } from "./shortcuts";

/*
 * How to use QloudUI: Qloudy's tour (tour.tsx), how to get the app past the first warning, and rows to look things up in,
 * with one line on how to use every page. Names and icons come from MODULES, so a renamed page stays right here.
 * HOW must hold a line for every page that is built: guide.test.tsx fails when a new page has none.
 */
export const HOW: Record<string, string> = {
  dashboard: "Shows the theme you're working on and the templates to start from. On the template grid, the arrow keys preview a template, Enter tries it full size for 15 seconds and Space or a click switches to it. What's inside lists everything the theme holds.",
  studio: "The wallpaper, dock, clock, colours and fonts on one canvas. Click a part in the preview to select it, change it in the inspector, and drag it or move it with the arrow keys. The other parts have their own pages. The switch at the top picks Simple (the main choices), Full or Mix (each part from a different template). In Mix: pick a template for each row: wallpaper, colours, font, dock and clock. The preview shows the mix as you go. Use this mix makes it your theme; Surprise me picks for you.",
  ai: "Chat with the cloud to change your theme or find a page, in short phrases like \"dock on the left\" or \"make it pink\". Out of the box it runs on this computer and needs no account. Making new wallpapers, icons and themes with AI takes Qloudy Premium, and its side of the chat says whether that's open.",
  desktop: "Turn on the icon grid, then pick the corner it starts from, the icon size and spacing, the label colour and a tint over the wallpaper.",
  shortcuts: "Add a shortcut with a name and where it goes: an app, a folder, a web page or a page of QloudUI. Give it an icon and a Ctrl+Alt+Shift hotkey if you want. For now they show in the preview, and opening them " + LATER + ". App, folder and web page shortcuts in a theme someone sends you arrive switched off.",
  taskbar: "A taskbar the app draws: its edge, height, icons and colours. While it's on your screen, the Windows taskbar hides itself until you point at the bottom edge.",
  dock: "Where the dock sits, its icon size and gap from the edge, auto-hide and colours.",
  launcher: "The key that will open the search box, its size, how many results it lists and its colours. The preview shows it open." + (isTauri() ? " After Apply to my PC, it finds the apps in your Start menu." : " Searching comes with the desktop app."),
  start: "Apps per row, size, recent files and colours of the app's own start panel." + (isTauri() ? " After Apply to my PC, your bar's Start button opens it with your own apps." : "") + " The Windows Start menu stays as it is.",
  tray: "Where Quick settings opens, which buttons it shows and in what order, what's playing, and its colours.",
  island: "Add a small pill at the top of the screen. Pick whether it reacts to music, volume and battery, whether it grows when pointed at, how far down it sits, and its colours.",
  notifications: "A panel that opens from the taskbar clock: sample notifications drawn as shapes, a calendar if you want one, and its colours. The Windows panel stays as it is.",
  layouts: "Pick a way to arrange windows, such as Side by side or Three columns, and the preview fills it with sample windows. Each one says when its windows get too narrow on the screen picked under the preview, and the page lists the Windows keys that snap windows today.",
  windows: "The border colour and corners of the app's own windows. Other apps keep their usual look.",
  cursor: "Add .cur and .ani files, then pick one for each pointer, such as the arrow or the busy pointer.",
  wallpaper: "The picture behind the desktop in the preview, and how it fills the screen. Your own pictures come from Files." + (isTauri() && !isMac() ? " On this PC sets the live wallpaper on your real desktop, and a picture for each extra screen." : ""),
  pc: "Flip Windows' own switches: light or dark, colour on title bars, where the taskbar's apps sit, seconds in the clock. Lighter PC makes an older computer feel quicker. A small drawing shows each change, and Put the switches back undoes them. Light or dark stays as you picked it. On the website only the drawing changes.",
  system: "Choose light or dark for Windows and for apps, an accent colour, and a lock screen picture. Windows draws these itself, so the desktop preview doesn't show them. Apply to my PC puts the wallpaper, light or dark and the accent on Windows; the lock screen needs the QloudUI app. Save for Windows downloads the same kind of file for another PC.",
  market: "Discover has everything, sorted by kind, with one search. Get saves a thing on your computer, Use puts it on your desktop, and Downloaded lists all you have. Each thing's page says what it changes. Press someone's name to see their profile and follow them. With a free account you can save things for later, review what you downloaded, and publish what you made: the server checks it first, and an update to it keeps the same link.",
  plugins: "Recipes: when something happens, QloudUI does something, such as dark after sunset, a quiet look on battery, volume on a key. Each one says what it does in plain words before you turn it on, and none of them can run code. Turn off or Reset everything puts it all back.",
  profile: "Sign in with a code sent to your email, pick the name people see, and find the themes you've published. In Edit profile, Privacy, you choose whether you're public, private or hidden, and which parts people see.",
  apply: "Shows your screen after Apply and what changes, then puts the theme on Windows. On the website it saves a file Windows applies when you open it; the QloudUI app applies it at once and keeps your old look so you can put it back.",
  past: "Shows up once you apply a theme. Lists the 3 themes you applied before the one on your desktop, each with Switch back, and your own look from before QloudUI.",
  typography: "The font for the text the app draws, shown in the preview. Menus and windows keep the Windows font.",
  sounds: "Add .wav files, then pick one for each moment: a click, a panel opening or closing, a notification.",
  widgets: "Pick a kind, such as Clock, Weather or Note, then one of its looks, and the widget appears in the preview. From a link adds a widget someone shared.",
  assets: "Add your own JPEG, PNG or WebP pictures with the button or by dropping them on the page, then use one as your wallpaper. Under Credits, say who made it. Delete one and Undo brings it back while you're still on the page.",
  themes: "Save the theme you're working on, then open, rename or duplicate saved ones and see what changed between versions. Export a theme to share it, or import one someone sent you.",
  settings: "Light or dark appearance, Effects (Light helps slower computers), every keyboard shortcut, what the app keeps on this computer, and Copy diagnostics for a bug report.",
  devtools: "See the theme file and the shared styles it uses. Edit changes the file as text and checks it as you type. Paste or drop a theme file to check it the way an import would.",
};

/** The same help where a Mac does it differently, for someone who picked Mac on the Dashboard. */
const HOW_MAC: Record<string, string> = {
  apply: "Shows your Mac after Apply and what changes, then puts the theme on your Mac with the QloudUI app, which keeps your old look so you can put it back. A web page can't change your desktop itself.",
  taskbar: "A bar the app draws under Apple's menu bar: its height, icons and colours. Apple's menu bar and Dock hide while it's up and come back after.",
  dock: "QloudUI draws its own dock: where it sits, its icon size, its apps and whether it hides. Apple's Dock isn't replaced: it hides while yours is up and comes back after.",
  launcher: "A search box that opens on a hotkey and finds the apps on your Mac. Spotlight stays as it is.",
  start: "A Mac has no Start menu: apps open from the Dock, Launchpad or Spotlight. The page still sets the panel for Windows.",
  tray: "On a Mac, Control Center does this job and stays as it is. The page still sets Quick settings for Windows.",
  notifications: "On a Mac, Notification Centre does this job and stays as it is. The page still sets the panel for Windows.",
  layouts: "Pick a way to arrange windows, such as Side by side or Three columns, and the preview fills it with sample windows. Each one says when its windows get too narrow on the screen picked under the preview, and the page lists the macOS keys that tile windows today.",
  cursor: "Add .cur and .ani files, then pick one for each pointer, such as the arrow or the busy pointer. macOS has no supported way to change the system cursor, so on a Mac they show in the preview only.",
  typography: "The font for the text the app draws, shown in the preview. Menus and windows keep the Mac's own font.",
};

// the guide's own words for the reach labels: what each will do once the desktop app applies a theme, since nothing does yet
const REACH_SAYS: Record<Reach, string> = {
  native: "Will change the Windows setting itself, through a supported way Windows offers.",
  platform: "Windows has no supported way to change this, so the app will draw its own version on top of the desktop.",
  preview: "Shows in the preview only, and won't change Windows.",
  app: "Works inside this app and touches nothing on the computer.",
};
const REACH_SAYS_MAC: Record<Reach, string> = {
  native: "Will change the macOS setting itself, through a supported way macOS offers.",
  platform: "macOS has no supported way to change this, so the app will draw its own version on top of the desktop.",
  preview: "Shows in the preview only, and won't change macOS.",
  app: REACH_SAYS.app,
};
const REACH_ORDER: Reach[] = ["native", "platform", "preview", "app"];
const inText = "text-accent underline underline-offset-2";
const pageLink = "inline-flex items-center rounded-md border border-control px-2 py-1 text-caption font-medium text-ink-2 hover:border-accent hover:text-ink";

export function GuidePage() {
  const os = useOs(), mac = os === "mac", how = (id: string) => (mac && HOW_MAC[id]) || HOW[id]; // the help follows the computer picked on the Dashboard
  const m = byId("guide")!, t = useDraft((s) => s.draft);
  return (
    <>
      <Header m={m}><p className="mt-0.5 text-ink-2">{m.about}</p></Header>
      <div className="@container max-w-5xl space-y-4 px-8 py-6">
        <section aria-labelledby="show-h" className="grid items-center gap-x-10 gap-y-14 rounded-xl border border-line bg-surface p-6 shadow-[var(--edge)] @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] @3xl:p-9">
          <div>
            <h2 id="show-h" className="font-display text-[30px] leading-[1.1] font-bold tracking-[-0.025em] text-balance text-ink">Shall I show you around?</h2>
            <p className="mt-3 max-w-[44ch] text-title leading-relaxed text-ink-2">I'll go to the real buttons and press them, so you see what each one does. Then you try it. Your own desktop stays as it is.</p>
            <button type="button" onClick={startTour} className="btn btn-primary mt-5 h-11! px-6! text-title!">Show me around</button>
          </div>
          <div className="relative max-@3xl:order-first max-@3xl:mt-16" aria-hidden inert><Preview t={t} /><span data-qloudy className="absolute right-[12%] bottom-full -mb-8 size-32"><Cloud className="naps size-full" /></span></div>{/* he sits on your own desktop, and leaves from here */}
        </section>

        {!isTauri() && <Install />}

        <section aria-labelledby="look-up-h" className="rounded-xl border border-line bg-surface px-6 pt-6 pb-1 shadow-[var(--edge)] @3xl:px-9">
          <h2 id="look-up-h" className="mb-2 font-display text-[19px] font-semibold tracking-tight text-ink">Look something up</h2>
          <Row title="What every page does" line="One short text for each page, with a link to it">
            <p className="mb-3 max-w-[68ch]">A label on each page says how far its settings reach. {isTauri() ? "Nothing changes Windows until you press Apply to my PC." : `Nothing changes ${mac ? "your Mac" : "Windows"} yet: the labels say what each part does once the desktop app applies your theme.`}</p>
            <dl className="mb-6 grid gap-x-6 gap-y-3 @2xl:grid-cols-2">
              {REACH_ORDER.map((r) => (
                <div key={r}>
                  <dt><span className="inline-flex items-center rounded-full border border-line px-2 py-0.5 text-caption font-medium text-ink-2">{REACH[r].label}</span></dt>
                  <dd className="mt-1">{(mac ? REACH_SAYS_MAC : REACH_SAYS)[r]}</dd>
                </div>
              ))}
            </dl>
            {SECTIONS.map((s) => {
              const items = MODULES.filter((x) => x.section === s && x.id !== "guide");
              return items.length > 0 && (
                <section key={s} className="mt-6">
                  <h4 className="text-title font-semibold text-ink">{s}</h4>
                  <ul className="divide-y divide-line">
                    {items.map((x) => (
                      <li key={x.id} className="flex items-start gap-3 py-3">
                        <x.icon size={18} aria-hidden className="mt-0.5 shrink-0 text-ink-3" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            {HOW[x.id] ? <Link to={`/${x.id}`} className="-my-1 inline-block py-1 text-label font-semibold text-ink underline-offset-2 hover:underline">{forOs(x, os).name}</Link> : <span className="text-label font-semibold text-ink">{forOs(x, os).name}</span>}
                            <span className="rounded-full border border-line px-2 py-0.5 text-caption text-ink-2">{!HOW[x.id] ? "Coming soon" : forOs(x, os).windowsOnly ? "Windows only" : REACH[forOs(x, os).reach].label}</span>
                          </div>
                          <p className="mt-0.5 max-w-[68ch]">{how(x.id) ?? forOs(x, os).about}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </Row>
          <Row title="Saving and sharing" line="Keep a desktop, or send it to a friend">
            <p className="max-w-[68ch]"><b className="font-semibold text-ink">Save to library</b> gives your desktop a name. Saving again adds a version, and the last 10 are kept in <Link to="/themes" className={inText}>Themes</Link>.</p>
            <p className="mt-2 max-w-[68ch]"><b className="font-semibold text-ink">Share a link</b>, on the Dashboard and in the Studio, shows your desktop to anyone and lets them make it theirs. To send your own pictures, cursors and sounds too, export it from Themes. A file someone sends you opens there as well, with its pinned apps left out and its shortcuts switched off.</p>
          </Row>
          <Row title="Ask the cloud" line="Say what you want, and he does it"><AskTheCloud /></Row>
          <Row title="What needs an account" line="Most of it doesn't"><Accounts /></Row>
          <Row title="Keys to know" line="Three that work everywhere">
            <dl className="grid gap-3 @2xl:grid-cols-3">
              <div><dt className="flex flex-wrap items-center gap-1 text-ink"><Key k="Ctrl" />+<Key k="K" /></dt><dd className="mt-1">Search pages, templates, saved themes and wallpapers</dd></div>
              <div><dt className="flex flex-wrap items-center gap-1 text-ink"><Key k="Ctrl" />+<Key k="Z" /> and <Key k="Ctrl" />+<Key k="Y" /></dt><dd className="mt-1">Undo and redo a change to the theme, outside text boxes</dd></div>
              <div><dt className="flex flex-wrap items-center gap-1 text-ink"><Key k="?" /></dt><dd className="mt-1">Every shortcut, with a search, outside text boxes</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => dispatchEvent(new Event("open-palette"))} className="btn btn-secondary btn-sm"><Search size={14} aria-hidden /> Search</button>
              <button type="button" onClick={() => dispatchEvent(new Event("open-shortcuts"))} className="btn btn-secondary btn-sm"><Keyboard size={14} aria-hidden /> All shortcuts</button>
            </div>
          </Row>
        </section>
      </div>
    </>
  );
}

/** One thing to look up, closed until someone wants it. */
function Row({ title, line, children }: { title: string; line: string; children: ReactNode }) {
  return (
    <details className="guide-row group border-t border-line">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-2.5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1"><h3 className="text-title font-semibold text-ink">{title}</h3><span className="text-body text-ink-3">{line}</span></span>
        <ChevronDown size={18} aria-hidden className="shrink-0 text-ink-3 transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="pt-1 pb-6 text-body leading-relaxed text-ink-2">{children}</div>
    </details>
  );
}

/** On the website: how to get the app, with the one awkward moment to practise on. */
function Install() {
  const [os, setOs] = useState<Os>(hereOs()), box = useRef<HTMLElement>(null), asked = useSearchParams()[0].has("install");
  useEffect(() => { if (asked) box.current?.scrollIntoView?.({ block: "start" }); }, [asked]); // from under the download buttons on the landing page
  const step = (n: number, title: string, text: ReactNode) => (
    <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
      <span aria-hidden className="grid size-7 place-items-center rounded-full bg-surface-2 text-body font-semibold text-ink">{n}</span>
      <div className="pt-0.5"><h3 className="text-title font-semibold text-ink">{title}</h3><div className="mt-0.5 max-w-[52ch] text-body leading-relaxed text-ink-2">{text}</div></div>
    </li>
  );
  return (
    <section ref={box} aria-labelledby="install-h" className="scroll-mt-6 rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)] @3xl:p-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="install-h" className="font-display text-[22px] font-semibold tracking-tight text-ink">Put it on your computer</h2>
        <Segmented<Os> name="Your computer" value={os} options={[{ v: "windows", label: "Windows" }, { v: "mac", label: "Mac" }]} onChange={setOs} />
      </div>
      <div className="grid gap-x-10 gap-y-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ol className="space-y-5">
          {step(1, "Download the app", <>It lands in your Downloads as {APPS[os].file}. If your browser holds it back, open the menu next to the file and choose Keep.<br /><a href={appUrl(os)} target="_blank" rel="noopener" className="btn btn-secondary mt-3"><Download size={14} aria-hidden /> Download for {APPS[os].name}</a></>)}
          {step(2, "Open it", OPEN_FIRST[os])}
          {step(3, os === "mac" ? "Press Apply to my Mac" : "Press Apply to my PC", "That button is in the app. Your computer looks the same until you press it, and you can always put your old look back.")}
        </ol>
        <div><FirstOpen os={os} /><p className="mt-3 max-w-[60ch] text-body leading-relaxed text-ink-2">{OPEN_CARE[os]}</p></div>
      </div>
    </section>
  );
}

/** What the built-in helper answers to these phrases, word for word: guide.test.tsx asks it and fails if a reply changes. */
export const SAMPLE_CHAT: [string, string][] = [
  ["dock on the left", "The dock is on the left now."],
  ["rounder corners and pink", "Rounder corners. Accent set to pink."],
  ["open the taskbar", "That's on the Taskbar page."],
];

function AskTheCloud() {
  return (
      <div className="grid gap-5 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div className="flex items-start gap-4">
          <Cloud className="size-14 shrink-0" />
          <div className="text-body leading-relaxed text-ink-2">
            <p className="max-w-[60ch]">The cloud in the bottom-right corner is Qloudy Agent. Click it on any page and say what you want in a few words. It changes your theme, or takes you to the page that does.</p>
            <p className="mt-2 max-w-[60ch]">Out of the box it runs on this computer and needs no account. Each message is one step, so Undo takes back everything it changed.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => dispatchEvent(new Event("open-cloud-chat"))} className="btn btn-primary btn-sm"><MessageCircle size={14} aria-hidden /> Open the chat</button>
              <Link to="/ai" className="btn btn-secondary btn-sm">Qloudy Agent page</Link>
            </div>
          </div>
        </div>
        <figure className="rounded-xl border border-line bg-surface-2 p-3">
          <figcaption className="sr-only">A short chat with the cloud</figcaption>
          <ol className="space-y-2 text-body">
            {SAMPLE_CHAT.map(([you, cloud]) => (
              <li key={you} className="space-y-2">
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-accent-fill px-3 py-1.5 text-white"><span className="sr-only">You: </span>{you}</p>
                <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-surface px-3 py-1.5 text-ink"><span className="sr-only">Cloud: </span>{cloud}</p>
              </li>
            ))}
          </ol>
        </figure>
      </div>
  );
}

const TIERS: { id: Standing; title: string; text: string }[] = [
  { id: "guest", title: "No account", text: "Looking around the Marketplace, and everything you make yourself: templates, the Studio, every part page, the chat, and saving and sharing theme files. Your themes stay on this computer." },
  { id: "free", title: "Free account", text: "Download from the Marketplace and keep it in your library, publish your own things, and join the community under a name you pick. You sign in on your Profile with Google, Discord or a code sent to your email." },
  { id: "premium", title: "Qloudy Premium", text: "AI that makes new wallpapers, icons and whole themes for you. It needs a free account first, then a subscription." },
];

function Accounts() {
  const standing = useStanding(), online = connected(), plan = usePlanHere();
  return (
    <>
      <p className="mb-3 max-w-[68ch] text-body text-ink-2">{online ? "Looking around the Marketplace never needs one. Downloading from it takes a free one." : "Accounts, the Marketplace and Profile open when the QloudUI server is switched on. Everything else works without an account."}</p>
      <ul className="grid gap-3 @2xl:grid-cols-3">
        {TIERS.map((t) => {
          const here = online && t.id === standing;
          return (
            <li key={t.id} className={`relative rounded-xl border p-4 ${here ? "border-accent bg-surface-2" : "border-line"} ${t.id === "premium" ? "premium-entry" : ""}`}>
              <div className="flex items-center gap-2">
                {t.id === "premium" && <PremiumCloud className="size-7" />}
                <h4 className="text-label font-semibold text-ink">{t.title}</h4>
                {here && <span className="ml-auto rounded-full bg-accent-fill px-2 py-0.5 text-caption font-medium text-white">You<span className="sr-only">, where your account is now</span></span>}
              </div>
              <p className="mt-1.5 text-body leading-relaxed text-ink-2">{t.text}{t.id === "premium" && (plan ? ` It costs ${perMonth(plan)}.` : " It isn't open yet.")}</p>
              {t.id === "free" && <Link to="/profile" className={`${pageLink} mt-3`}>Profile</Link>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
