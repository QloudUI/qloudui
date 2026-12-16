import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, X } from "lucide-react";
import { helperFile } from "./apply-here";
import { download } from "./bundle";
import { hereOs, useOs } from "./computer";
import { APPS, appUrl, useGetApp } from "./get-app";
import { Preview } from "./preview";
import { useDraft } from "./theme-state";

type Os = keyof typeof APPS;
const FIRST: Record<Os, string> = {
  windows: "If Windows says it protected your PC, choose More info, then Run anyway: the app isn't signed yet. If there's no such choice, Smart App Control is on, and this PC won't run it until we sign it.",
  mac: "Drag QloudUI to Applications and open it. If your Mac blocks it, open System Settings, Privacy & Security, and choose Open Anyway. It's blocked because the app isn't signed yet.",
};

/**
 * Apply to my PC on the website: download the app, and the design with it. The installer opens from its own tab and the design is
 * saved by this one, because a browser asks before one page saves two files. The app finds the design in Downloads when it first opens.
 */
export function GetAppDialog() {
  const t = useDraft((s) => s.draft), mac = useOs() === "mac", here = hereOs();
  const [got, setGot] = useState<Os | null>(null), [said, setSaid] = useState({ text: "", n: 0 }), [file, setFile] = useState("");
  const title = useRef<HTMLHeadingElement>(null), close = () => useGetApp.setState({ open: false });
  useEffect(() => { // like the app's other dialogs: the page behind is out of reach while it's open, and focus goes back after
    const back = document.activeElement as HTMLElement | null, page = document.getElementById("root");
    page?.setAttribute("inert", ""); title.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } };
    addEventListener("keydown", onKey, true);
    return () => { removeEventListener("keydown", onKey, true); page?.removeAttribute("inert"); back?.focus?.(); };
  }, []);
  const say = (text: string) => setSaid((x) => ({ text, n: x.n + 1 }));
  const saveDesign = async () => {
    try {
      const f = await helperFile(t);
      if ("say" in f) return say(f.say);
      download(f.blob, f.name); setFile(f.name); say(`Your design is saving as ${f.name}.${f.left}`);
    } catch { say("Your design couldn't be saved. Press Save my design again."); }
  };
  const option = (os: Os) => (
    <a key={os} href={appUrl(os)} target="_blank" rel="noopener" onClick={() => { setGot(os); void saveDesign(); }}
      className={`btn h-12! flex-1 justify-center whitespace-nowrap ${os === here ? "btn-primary" : "btn-secondary"}`}>
      <Download size={16} aria-hidden /> Download for {APPS[os].name}
    </a>
  );
  const steps = got && [
    <>Open <b className="font-medium text-ink">{APPS[got].file}</b> from your downloads. {FIRST[got]}</>,
    <>Open QloudUI. It finds {file ? <b className="font-medium text-ink [overflow-wrap:anywhere]">{file}</b> : "your design"} in your Downloads folder and shows it as it is here. {got === "mac" && "Your Mac asks first if QloudUI may look there. "}If it doesn't, or you already use QloudUI, double-click that file.</>,
    got === "mac" ? <>Press Apply to my Mac in the app. On a Mac that sets the wallpaper and light or dark so far; the dock and widgets are made for Windows.</> : <>Press Apply to my PC in the app.</>,
  ];
  return createPortal(
    <div className="palette scrim fixed inset-0 z-50 grid place-items-center p-3 sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="get-h" aria-describedby="get-about"
        className="palette-panel relative max-h-[94vh] w-full max-w-[560px] overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-[var(--edge),0_40px_100px_-20px_rgba(0,0,0,.6)] backdrop-blur-2xl sm:p-6">
        <button type="button" onClick={close} aria-label="Close" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink"><X size={18} aria-hidden /></button>
        <h2 id="get-h" ref={title} tabIndex={-1} className="pr-10 font-display text-heading font-semibold leading-tight tracking-[-0.01em] text-ink outline-none">Download the app to put this on your {mac ? "Mac" : "PC"}</h2>
        <p id="get-about" className="mt-1.5 text-body text-ink-2 [overflow-wrap:anywhere]">A website can't change your desktop. The QloudUI app can, and it opens with {t.metadata.name} the way you made it here.</p>
        {!got && <div className="mt-4"><Preview t={t} /></div>}
        <div className="mt-4 flex flex-wrap gap-2">{here === "mac" ? [option("mac"), option("windows")] : [option("windows"), option("mac")]}</div>
        {!got && <p className="mt-3 text-caption text-ink-3">Your design downloads with it. On a phone? Open QloudUI on your computer to do this.</p>}
        <p role="status" className={`text-body text-ink [overflow-wrap:anywhere] ${said.text ? "mt-4" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
        {steps && <>
          <ol aria-label="What to do next" className="mt-4 space-y-3">
            {steps.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 text-body text-ink-2">
                <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full border border-line text-caption font-semibold text-ink-3">{i + 1}</span>
                <span className="min-w-0 pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
          <button type="button" onClick={saveDesign} className="btn btn-secondary btn-sm mt-4">Save my design again</button>
        </>}
      </div>
    </div>,
    document.body,
  );
}
