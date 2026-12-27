import { useEffect, useRef, useState, type ReactNode } from "react";
import { Cloud } from "./cloud";
import type { Os } from "./computer";
import { canAnimate, reduced } from "./motion";

/*
 * The app isn't signed yet, so Windows and macOS stop it the first time it's opened, and what to press is hard to find. This is a
 * drawing of what they show, to practise on before the real one. When the app is signed, this file goes.
 */
export const OPEN_FIRST: Record<Os, string> = {
  windows: "Windows stops it the first time, because we haven't signed the app yet. Choose More info, then Run anyway.",
  mac: "Drag QloudUI to Applications and open it. Your Mac stops it the first time, because we haven't signed the app yet. Choose Done, then open System Settings, Privacy & Security, and press Open Anyway.",
};
export const OPEN_CARE: Record<Os, string> = {
  windows: "Only do this with a file from our own download button. No Run anyway? Then Smart App Control, or your school or work, is blocking it, and that PC won't open QloudUI yet. The website still works there.",
  mac: "Only do this with a file from our own download button. Your Mac asks once more, and wants your password, before it opens.",
};

export function FirstOpen({ os }: { os: Os }) {
  const [at, setAt] = useState(0), box = useRef<HTMLDivElement>(null), touched = useRef(false);
  useEffect(() => setAt(0), [os]);
  useEffect(() => { // the button you pressed is gone: focus goes to the next one
    if (!touched.current) return;
    box.current?.querySelector("button")?.focus({ preventScroll: true });
    const c = box.current?.querySelector("[data-hop]"); if (at === 2 && canAnimate(c) && !reduced()) c.animate([{ transform: "scale(0.25, 0.1)" }, { transform: "translateY(-16px) scale(0.94, 1.08)", offset: 0.4 }, { transform: "scale(1.12, 0.86)", offset: 0.7 }, { transform: "none" }], { duration: 620, easing: "ease-out" });
  }, [at]);
  const press = (n: number) => { touched.current = true; setAt(n); };
  const win = os === "windows", key = "min-h-9 rounded-[4px] px-4 text-body font-medium";
  const quiet = (label: string) => <span className={`${key} grid place-items-center ${win ? "border border-white/70" : "bg-black/8"}`}>{label}</span>;
  const scene: ReactNode = at === 2
    ? <div className="grid place-items-center gap-2 text-center"><span data-hop className="origin-bottom"><Cloud className="size-20" /></span><p className="text-title font-semibold text-ink">That's all. QloudUI opens.</p><button type="button" onClick={() => press(0)} className="btn btn-ghost btn-sm">Practise again</button></div>
    : win ? <div className="flex flex-col bg-[#0b5cad] p-5 text-white">
        <p className="text-[20px] leading-tight font-light">Windows protected your PC</p>
        <p className="mt-3 text-body leading-relaxed">Running this app might put your PC at risk.{at === 0 && <> <button type="button" onClick={() => press(1)} className="-my-1 px-0.5 py-1 font-semibold underline underline-offset-3 outline-offset-2 focus-visible:outline-white!">More info</button></>}</p>
        {at === 1 && <p className="mt-2 text-body">App: QloudUI-Windows.exe<br />Publisher: Unknown publisher</p>}
        <div className="mt-auto flex flex-wrap justify-end gap-2 pt-5">{at === 1 && <button type="button" onClick={() => press(2)} className={`${key} bg-white text-[#0b3f75] outline-offset-2 focus-visible:outline-white!`}>Run anyway</button>}{quiet("Don't run")}</div>
      </div>
    : <div className="flex flex-col bg-[#f2f3f5] p-5 text-[#1d1d1f]">
        <p className="text-title font-semibold">{at === 0 ? "QloudUI was not opened" : "Privacy & Security"}</p>
        <p className="mt-2 text-body leading-relaxed">{at === 0 ? "Apple could not check this app." : "QloudUI was blocked to protect your Mac."}</p>
        <div className="mt-auto flex flex-wrap justify-end gap-2 pt-5">{at === 0 && quiet("Move to Trash")}<button type="button" onClick={() => press(at + 1)} className={`${key} bg-[#0a63d8] text-white outline-offset-2`}>{at === 0 ? "Done" : "Open Anyway"}</button></div>
      </div>;
  return (
    <figure className="min-w-0">
      <div ref={box} className={`grid min-h-52 overflow-hidden rounded-lg border border-line ${at === 2 ? "place-items-center bg-surface-2" : ""}`}>{scene}</div>
      <figcaption className="mt-2 text-caption text-ink-3">Practise here first. It's a drawing of what {win ? "Windows" : "your Mac"} shows, and it opens nothing.</figcaption>
    </figure>
  );
}
