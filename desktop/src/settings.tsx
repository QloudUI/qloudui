import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Laptop, Moon, RotateCcw, Sun, Undo2 } from "lucide-react";
import { byId } from "./modules";
import { Card, Fold, Header } from "./pages";
import { systemCheck, useDevTools, useEffects, usePrefs, type Effects as Fx, type SystemInfo, type ThemeMode } from "./prefs";
import { Segmented, Switch } from "./preview";
import { START, useDraft } from "./theme-state";
import { useLibrary } from "./library";
import { putBack, useChats, wipeChats } from "./chats";
import { ShortcutList, shortcutsHere } from "./shortcuts";
import { diagnostics } from "./diagnostics";
import { LEGAL, LegalLink } from "./legal";
import { version } from "../package.json"; // named, so only the version string is bundled
import { hereOs } from "./computer";
import { useClicks } from "./click-sounds";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { useAside, useDockHide } from "./desk-prefs";

/*
 * Settings: appearance, the keyboard shortcuts that really exist, what the app keeps on this computer, and what it's built from.
 * Start over has an Undo instead of an "are you sure?" box, like deleting a theme.
 */
const MODES: { v: ThemeMode; label: string; icon: typeof Sun }[] = [
  { v: "light", label: "Light", icon: Sun }, // the main look, the landing page's sky
  { v: "dark", label: "Dark", icon: Moon },
  { v: "system", label: "Match Windows", icon: Laptop }, // drawn as "Match macOS" on a Mac: it follows the system the app runs on, whatever the previews are drawn for
];

function Appearance() {
  const { mode, setMode } = usePrefs();
  const pick = (i: number) => setMode(MODES[(i + MODES.length) % MODES.length].v);
  return (
    <div
      role="radiogroup"
      aria-label="Appearance"
      className="grid grid-cols-3 gap-2"
      onKeyDown={(e) => {
        const i = MODES.findIndex((x) => x.v === mode);
        const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
        if (!d) return;
        e.preventDefault();
        pick(i + d);
        (e.currentTarget.querySelectorAll("button")[(i + d + MODES.length) % MODES.length] as HTMLButtonElement).focus();
      }}
    >
      {MODES.map((x) => (
        <button
          key={x.v}
          role="radio"
          aria-checked={mode === x.v}
          tabIndex={mode === x.v ? 0 : -1}
          onClick={() => setMode(x.v)}
          className={`flex flex-col items-center gap-2 rounded-lg border px-3 py-4 text-body ${mode === x.v ? "border-accent bg-surface-2 text-ink" : "border-control text-ink-2 hover:border-ink-3 hover:text-ink"}`}
        >
          <x.icon size={18} aria-hidden className={mode === x.v ? "text-accent" : ""} />
          {x.v === "system" && hereOs() === "mac" ? "Match macOS" : x.label}
        </button>
      ))}
    </div>
  );
}

/** Full effects, or a light version that keeps slower computers smooth. Auto decides from the computer and says why. */
function Effects() {
  const { effects, slow, slowWhy, setEffects } = useEffects();
  const light = effects === "light" || (effects === "auto" && slow);
  return (
    <div className="space-y-2">
      <Segmented<Fx> name="Effects" value={effects} onChange={setEffects}
        options={[{ v: "auto", label: "Auto" }, { v: "full", label: "Full" }, { v: "light", label: "Light" }]} />
      <p className="text-caption text-ink-2">
        {effects === "auto" ? (slow ? `Auto chose Light, because ${slowWhy}.` : "Auto chose Full. It switches to Light by itself if the app stutters.") : light ? "Light is on." : "Full is on."}
      </p>
      <p className="text-caption text-ink-3">Light turns off blur and the heaviest animations, so the app stays smooth on older computers. Your themes don't change.</p>
    </div>
  );
}

/** Soft click sounds on the app's own buttons, switches and boxes. On unless turned off here. */
function ClickSounds() {
  const { on, set } = useClicks();
  return (
    <div className="space-y-2">
      <Segmented<"on" | "off"> name="Click sounds" value={on ? "on" : "off"} onChange={(v) => set(v === "on")}
        options={[{ v: "on", label: "On" }, { v: "off", label: "Off" }]} />
      <p className="text-caption text-ink-3">A soft tap when you press a button, a light tick when you pick something, and a short rise or fall when a switch turns on or off. The app makes them itself and plays them only while you use it.</p>
    </div>
  );
}

/** How the parts you applied behave on the real screen, in the app only. A Mac has the first switch; the other two work on Windows only. */
function OnYourDesktop() {
  const mac = hereOs() === "mac", name = mac ? "Open at login" : "Start with Windows";
  const { on, set } = useAside(), hide = useDockHide(), [starts, setStarts] = useState<boolean | null>(null), [failed, setFailed] = useState(false);
  useEffect(() => { invoke<boolean>("starts_with_windows").then(setStarts).catch(() => {}); }, []);
  const start = (v: boolean) => {
    setFailed(false);
    invoke("start_with_windows", { on: v }).then(() => setStarts(v)).catch(() => setFailed(true)); // it moves only once the system took it
  };
  return (
    <div className="space-y-4 text-body">
      <div className="flex items-start justify-between gap-4">
        <div><p className="text-ink">{name}</p><p id="starts-d" className="mt-0.5 text-caption text-ink-3">{mac
          ? "QloudUI starts in the menu bar when you log in, and this window stays closed until you open it. System Settings has its own switch for this under General, Login Items. If it's off there, QloudUI won't start."
          : "Your taskbar, dock and widgets come back when you sign in. This window stays closed until you open QloudUI."}</p></div>
        <Switch label={name} describedBy="starts-d" checked={!!starts} onChange={start} />
      </div>
      {failed && <p role="alert" className="text-caption text-warn">{mac ? "Your Mac didn't save that. Move QloudUI to your Applications folder, then try again." : "Windows didn't save that. Try again, or look in Windows' Settings under Apps, Startup."}</p>}
      {!mac && <><div className="flex items-start justify-between gap-4">
        <div><p className="text-ink">Step aside for full screen</p><p id="aside-d" className="mt-0.5 text-caption text-ink-3">They hide while a game, a film or a slide show fills the screen, and come back after.</p></div>
        <Switch label="Step aside for full screen" describedBy="aside-d" checked={on} onChange={set} />
      </div>
      <div className="flex items-start justify-between gap-4">
        <div><p className="text-ink">Dock: hide when an app overlaps it</p><p id="dockhide-d" className="mt-0.5 text-caption text-ink-3">The dock slides away while an app window is over it, and comes back when you point at the screen edge it sits on. Off keeps it always in view.</p></div>
        <Switch label="Dock: hide when an app overlaps it" describedBy="dockhide-d" checked={hide.on} onChange={hide.set} />
      </div></>}
      <p className="border-t border-line pt-4 text-caption text-ink-3">Before you uninstall QloudUI, press Put my old look back on <Link to="/apply" className="text-accent underline underline-offset-2">Apply to my PC</Link>{mac ? "" : ", and Stop using on a cursor pack that is on"}. {mac ? "Otherwise macOS keeps the theme's wallpaper when the app is gone." : "Otherwise Windows can keep the theme's wallpaper, colours and pointer when the app is gone, with your desktop icons and its own taskbar still hidden."}</p>
    </div>
  );
}

function ForDevelopers() {
  const { on, set } = useDevTools();
  return (
    <div className="flex items-start justify-between gap-4 text-body">
      <div><p className="text-ink">Show Developer tools in the sidebar</p><p id="devtools-d" className="mt-0.5 text-caption text-ink-3">See the theme file, its files and what applying it needs, or edit the file as text.</p></div>
      <Switch label="Show Developer tools in the sidebar" describedBy="devtools-d" checked={on} onChange={set} />
    </div>
  );
}

function YourData() {
  const items = useLibrary((s) => s.items), draft = useDraft((s) => s.draft), { chats, owner } = useChats();
  const [gone, setGone] = useState<null | (() => void)>(null), [said, setSaid] = useState({ text: "", n: 0 });
  const undoBtn = useRef<HTMLButtonElement>(null), startBtn = useRef<HTMLButtonElement>(null);
  const say = (text: string) => setSaid((s) => ({ text, n: s.n + 1 }));
  useEffect(() => { if (gone) undoBtn.current?.focus(); }, [gone]);

  const startOver = () => {
    if (gone) return; // a second press would replace what Undo brings back
    const lib = useLibrary.getState().items, d = useDraft.getState();
    const before = { baseId: d.baseId, draft: d.draft, undo: d.undo, parkedClock: d.parkedClock, past: d.past, future: d.future };
    if (!useLibrary.getState().replaceAll([])) return say("Couldn't clear the library, so nothing was changed.");
    useDraft.setState({ baseId: START.metadata.id, draft: START, undo: null, parkedClock: null, past: [], future: [] });
    say(lib.length ? `Removed ${lib.length} saved theme${lib.length === 1 ? "" : "s"} and went back to ${START.metadata.name}.` : `Went back to ${START.metadata.name}.`);
    setGone(() => () => {
      if (!useLibrary.getState().replaceAll(lib)) return say("Couldn't put the themes back: this computer's storage for the app is full.");
      useDraft.setState(before);
      setGone(null);
      say("Everything is back.");
      startBtn.current?.focus(); // still in the page: it's only marked disabled, so focus can land on it
    });
  };

  const deleteChats = async () => {
    if (gone || !owner) return;
    const was = await wipeChats(owner);
    if (!was) return say("Couldn't delete the chats, so they're still here. Try again.");
    say(`Deleted ${was.length} Premium chat${was.length === 1 ? "" : "s"}.`);
    setGone(() => () => void putBack(...was).then((ok) => { if (ok) setGone(null); say(ok ? "Your chats are back." : "Couldn't put the chats back: this computer's storage for the app is full."); }));
  };

  return (
    <div className="space-y-4 text-body">
      <ul className="space-y-1.5 text-ink">
        <li>Your themes stay on this computer until you share one.</li>
        <li>Signing in keeps a profile on our server. The Profile page lists what's in it.</li>
        <li>The weather, the Marketplace and Qloudy Premium go online only when you use them.</li>
      </ul>
      <Fold label="What goes online, and when">
        <dl className="space-y-3 text-ink-2">
          <div><dt className="font-medium text-ink">Your themes</dt><dd className="mt-0.5">Your themes stay on this computer until you share one, by exporting its file or publishing it to the Marketplace.</dd></div>
          <div><dt className="font-medium text-ink">Your account</dt><dd className="mt-0.5">Signing in keeps a profile on our server, and the Profile page lists what's in it. Our server also keeps which Marketplace themes you save, install and review while you're signed in.</dd></div>
          <div><dt className="font-medium text-ink">Weather, widgets and pictures</dt><dd className="mt-0.5">Other things go online when you use them: the weather widget sends the city you type to Open-Meteo, adding a widget from a link downloads that file, and pages that show the Marketplace, plugins or the free wallpapers load their lists, files and pictures from qloudui.com. What other people publish comes from our server.</dd></div>
          <div><dt className="font-medium text-ink">Qloudy Premium</dt><dd className="mt-0.5">Qloudy Premium sends what you write to it, with your last few messages, any picture you add and its file name, and your theme's template, accent, dock and clock, through QloudUI's server to Claude, made by Anthropic. For a new theme or picture, Claude also searches the web for what you asked for. While you use a wallpaper Qloudy painted, its description and a small copy of it go along with your message. Our server keeps when you asked and whether a picture was painted, never what. Your Premium chats and what they built are kept on this computer only.</dd></div>
          <div><dt className="font-medium text-ink">Updates</dt><dd className="mt-0.5">The installed app asks GitHub whether there is a newer version of itself.</dd></div>
          <div><dt className="font-medium text-ink">Paying</dt><dd className="mt-0.5">Paying happens on Stripe's page. Our server keeps your subscription's number, state and dates, whether it's monthly or yearly, and the payment's number for a thing you bought on its own, never your card.</dd></div>
        </dl>
      </Fold>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-ink-2">
        <dt>Saved themes</dt><dd className="text-ink">{items.length || "None yet"} <Link to="/themes" className="-my-1 ml-3 inline-block py-1 text-accent underline underline-offset-2">Open Themes</Link></dd>
        <dt>Working on</dt><dd className="text-ink">{draft.metadata.name}</dd>
        {chats.length > 0 && <><dt>Premium chats</dt><dd className="text-ink">{chats.length} <button onClick={() => void deleteChats()} aria-disabled={!!gone} className="-my-1 ml-3 py-1 text-accent underline underline-offset-2">Delete all chats</button></dd></>}
      </dl>
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button ref={startBtn} onClick={startOver} aria-disabled={!!gone}
          className="btn btn-secondary hover:border-warn hover:text-warn aria-disabled:hover:border-line aria-disabled:hover:text-ink-2">
          <RotateCcw size={14} aria-hidden /> Start over
        </button>
        <span className="text-caption text-ink-3">Removes every saved theme and opens {START.metadata.name}. You can undo it until you leave this page. Appearance stays as it is.</span>
      </div>
      <div role="status" aria-live="polite" className={`flex items-start gap-3 text-ink-2 ${said.text ? "" : "sr-only"}`}>
        <p key={said.n}>{said.text}</p>
        {gone && <button ref={undoBtn} onClick={gone} className="-my-1 inline-flex shrink-0 items-center gap-1 py-1 text-accent hover:underline"><Undo2 size={14} aria-hidden /> Undo</button>}
      </div>
    </div>
  );
}

const BUILT_WITH: { name: string; licence: string; href?: string }[] = [
  { name: "Tauri", licence: "MIT or Apache 2.0" },
  { name: "React and React Router", licence: "MIT" },
  { name: "Zustand", licence: "MIT" },
  { name: "Zod", licence: "MIT" },
  { name: "Tailwind CSS", licence: "MIT" },
  { name: "Lucide icons", licence: "ISC" },
  { name: "Simple Icons, the site marks on profiles", licence: "CC0 1.0" },
  { name: "uqr, the QR codes", licence: "MIT" },
  { name: "Catppuccin Mocha colours, in the template of that name, by the Catppuccin project", licence: "MIT", href: `${import.meta.env.BASE_URL}licenses/catppuccin-MIT.txt` },
  { name: "Nunito, the Rounded font, by the Nunito Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/nunito-OFL.txt` },
  { name: "Playfair Display, the Display font, by the Playfair Display Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/playfair-display-OFL.txt` },
  { name: "Caveat, the Handwritten font, by the Caveat Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/caveat-OFL.txt` },
  { name: "Oswald, the Condensed font, by the Oswald Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/oswald-OFL.txt` },
  { name: "Space Grotesk, the Modern font, by the Space Grotesk Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/space-grotesk-OFL.txt` },
  { name: "Outfit, the Geometric font, by the Outfit Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/outfit-OFL.txt` },
  { name: "Inter, by the Inter Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/inter-OFL.txt` },
  { name: "Poppins, by the Poppins Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/poppins-OFL.txt` },
  { name: "Montserrat, by the Montserrat Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/montserrat-OFL.txt` },
  { name: "DM Sans, by the DM Sans Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/dm-sans-OFL.txt` },
  { name: "JetBrains Mono, by the JetBrains Mono Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/jetbrains-mono-OFL.txt` },
  { name: "Bebas Neue, by the Bebas Neue Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/bebas-neue-OFL.txt` },
  { name: "Pixelify Sans, by the Pixelify Sans Project Authors", licence: "SIL Open Font License 1.1", href: `${import.meta.env.BASE_URL}licenses/pixelify-sans-OFL.txt` },
];

/** The details a bug report needs, shown in full before they're copied. */
function Diagnostics({ sys }: { sys: SystemInfo | null }) {
  const draft = useDraft((s) => s.draft), baseId = useDraft((s) => s.baseId), library = useLibrary((s) => s.items), mode = usePrefs((s) => s.mode);
  const [shown, setShown] = useState(false), [said, setSaid] = useState({ text: "", n: 0 });
  const text = diagnostics({ version, sys, mode, draft, baseId, library, screen: { w: innerWidth, h: innerHeight, scale: devicePixelRatio } });
  const copy = () => Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(
    () => setSaid((x) => ({ text: "Copied. Paste it into your bug report.", n: x.n + 1 })),
    () => { setShown(true); setSaid((x) => ({ text: "Couldn't copy. Select the text below and copy it.", n: x.n + 1 })); });
  return (
    <div className="border-t border-line pt-4">
      <h3 className="mb-1 text-body font-medium text-ink">Diagnostics for a bug report</h3>
      <p className="text-ink-3">The app's version, where it runs, and counts about your theme. No theme names, file names or folders.</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button onClick={copy} className="btn btn-secondary">Copy diagnostics</button>
        <button onClick={() => setShown(!shown)} aria-expanded={shown} aria-controls={shown ? "diag-text" : undefined} className="px-2 py-1.5 text-ink-3 hover:text-ink">{shown ? "Hide" : "See"} what gets copied</button>
        <span role="status" className="text-caption text-ink-2"><span key={said.n}>{said.text}</span></span>
      </div>
      {shown && <pre id="diag-text" tabIndex={0} aria-label="Diagnostics text" className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-md border border-line bg-bg p-3 font-mono text-caption text-ink-2 select-all">{text}</pre>}
    </div>
  );
}

function About() {
  const [sys, setSys] = useState<SystemInfo | null | undefined>(undefined);
  useEffect(() => { systemCheck().then(setSys, () => setSys(null)); }, []);
  return (
    <div className="space-y-4 text-body">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-ink-2">
        <dt>Version</dt><dd className="text-ink">{version}</dd>
        <dt>Running in</dt>
        <dd className="text-ink">{sys === undefined ? "Checking…" : sys ? `${sys.os} ${sys.arch}, WebView ${sys.webview}` : "A browser preview. Desktop features need the installed app."}</dd>
      </dl>
      <Diagnostics sys={sys ?? null} />
      <Fold label="Built with open-source software">
        <ul className="divide-y divide-line text-ink-2">
          {BUILT_WITH.map((b) => (
            <li key={b.name} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 first:pt-0 last:pb-0">
              <span>{b.name}</span>
              {b.href ? <a href={b.href} aria-label={`${b.licence}, for ${b.name.split(",")[0]}`} target="_blank" rel="noreferrer" className="-my-1 py-1 text-accent underline underline-offset-2">{b.licence}</a> : <span className="text-ink-3">{b.licence}</span>}
            </li>
          ))}
        </ul>
      </Fold>
    </div>
  );
}

/** One line of Look and feel: its name beside the choice, what it does under it. */
const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="border-t border-line pt-4 first:border-t-0 first:pt-0"><h3 className="mb-2 text-body font-medium text-ink">{title}</h3>{children}</div>
);
const KEYS = shortcutsHere(), EVERYWHERE = KEYS.filter((s) => !s.where), SOME = KEYS.filter((s) => s.where);

export function SettingsPage() {
  const m = byId("settings")!;
  return (
    <>
      <Header m={m}><p className="mt-0.5 text-ink-2">{m.about}</p></Header>
      <div className="@container px-8 py-6">
        <div className="grid items-start gap-4 @3xl:grid-cols-2">
          <div className="space-y-4">
            <Card title="Look and feel">
              <div className="space-y-4">
                <Part title="Appearance"><Appearance /></Part>
                <Part title="Effects"><Effects /></Part>
                <Part title="Click sounds"><ClickSounds /></Part>
              </div>
            </Card>
            {isTauri() && <Card title="On your desktop"><OnYourDesktop /></Card>}
            <Card title="Keyboard shortcuts">
              <ShortcutList items={EVERYWHERE} />
              <div className="mt-3"><Fold label={`${SOME.length} more, on their own pages`}><ShortcutList items={SOME} /></Fold></div>
              <p className="mt-3 text-caption text-ink-3">Press ? on any page to see them all.</p>
            </Card>
          </div>
          <div className="space-y-4">
            <Card title="Your data"><YourData />
              {LEGAL && <p className="mt-4 border-t border-line pt-4 text-body text-ink-2">The <LegalLink to="privacy" /> says what QloudUI knows about you. The <LegalLink to="terms" /> hold the rules for what people may publish.</p>}
            </Card>
            <Card title="About QloudUI"><About /></Card>
            <Card title="For developers"><ForDevelopers /></Card>
          </div>
        </div>
      </div>
    </>
  );
}
