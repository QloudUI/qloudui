import { useEffect, useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Switch } from "./preview";
import { usePrefs } from "./prefs";
import { useSchedule } from "./wall-schedule";
import { useCatalogue } from "./catalogue-store";
import { resetTools, setPlace, setSlot, setToggle, useTools } from "./tools-state";
import { PLACES } from "./places";
import { listApps } from "./native-actions";
import { applyEffects } from "./plugin-runner";
import { clearPhotos, keepPhotos, MAX_PHOTOS, usePhotoCount } from "./photo-frame";
import { addTodo, MAX_TEXT, MAX_TODOS, removeTodo, useDeskApps } from "./desk-apps";

/*
 * Catalogue tools (docs/catalogue-plan.md, section 9): the switches people flip every day in one place, the two settings recipes need
 * from a person (where they are, for sunrise; which apps are in the three app slots), and Reset everything. Nothing here is an item.
 */
const SLOTS = ["1", "2", "3"] as const;
const field = "rounded-md border border-control bg-bg px-2 py-1.5 text-[13px] text-ink outline-none focus:border-accent";

/** Everything the Catalogue changed, undone: items and plugins off, what plugins changed put back, hand switches cleared, and the bar,
 *  dock, island and widgets taken off the screen so Windows' own desktop is all there is. Each step is tried on its own. */
export async function resetEverything() {
  useCatalogue.setState({ items: {}, on: {} }, true);
  resetTools();
  applyEffects({}); // what plugins changed in the app's own settings goes back (light or dark, timetable, animations, awake)
  // not in the Windows app, nothing is on the screen to take away: each step is tried on its own
  await import("./taskbar-window").then((m) => m.hideBar()).catch(() => {});
  await import("./dock-window").then((m) => m.hideDock()).catch(() => {});
  await import("./part-windows").then((m) => m.hideParts()).catch(() => {});
}

/** The Photo Frame's pictures: the person picks the folder in the system's own dialog. Nothing but the pictures is kept, and no path. */
function PhotoPicker() {
  const count = usePhotoCount((s) => s.count), [said, setSaid] = useState("");
  const pick = async (files: FileList | null) => { if (files?.length) setSaid(await keepPhotos([...files])); };
  return (
    <div>
      <h4 className="text-[13px] font-semibold text-ink">Photo Frame pictures</h4>
      <p className="mt-0.5 text-[12px] text-ink-3">Pick a folder yourself. Up to {MAX_PHOTOS} pictures are shrunk and kept on this PC, and nothing is uploaded. The frame never holds the folder's name or place.</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <label className="btn btn-secondary btn-sm cursor-pointer">Choose a folder
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose a folder of pictures" onChange={(e) => { void pick(e.target.files); e.target.value = ""; }} {...({ webkitdirectory: "" } as object)} />
        </label>
        {count > 0 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { void clearPhotos(); setSaid("Your frame's pictures are removed."); }}>Remove the {count} pictures</button>}
      </div>
      {said && <p role="status" className="mt-1.5 text-[12px] text-ink-2">{said}</p>}
    </div>
  );
}

/** The To-Do Card's tasks: added here, ticked on the desk. */
function TodoEditor() {
  const todos = useDeskApps((s) => s.todos), [text, setText] = useState("");
  const add = () => { if (addTodo(text)) setText(""); };
  return (
    <div>
      <h4 className="text-[13px] font-semibold text-ink">To-do list</h4>
      <p className="mt-0.5 text-[12px] text-ink-3">For the To-Do Card. Up to {MAX_TODOS} tasks, kept on this PC.</p>
      <form className="mt-1.5 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <label className="sr-only" htmlFor="todo-new">New task</label>
        <input id="todo-new" value={text} maxLength={MAX_TEXT} onChange={(e) => setText(e.target.value)} placeholder="A task" disabled={todos.length >= MAX_TODOS} className={`${field} min-w-0 flex-1`} />
        <button type="submit" className="btn btn-secondary btn-sm" disabled={!text.trim() || todos.length >= MAX_TODOS}>Add</button>
      </form>
      <ul className="mt-1.5 space-y-1">{todos.map((x) => <li key={x.id} className="flex items-center justify-between gap-2 text-[13px] text-ink"><span className={`truncate ${x.done ? "line-through opacity-60" : ""}`}>{x.text}</span><button type="button" className="text-[12px] text-accent underline" onClick={() => removeTodo(x.id)} aria-label={`Remove task ${x.text}`}>Remove</button></li>)}</ul>
    </div>
  );
}

export function ToolsPanel() {
  const mode = usePrefs((s) => s.mode), setMode = usePrefs((s) => s.setMode), table = useSchedule((s) => s.on), setTable = useSchedule((s) => s.setOn);
  const { place, slots, toggles } = useTools(), [apps, setApps] = useState<string[] | null>(null), [sure, setSure] = useState(false), [said, setSaid] = useState({ text: "", n: 0 });
  useEffect(() => { let here = true; void listApps().then((a) => { if (here) setApps(a); }); return () => { here = false; }; }, []);
  useEffect(() => { if (!sure) return; const id = setTimeout(() => setSure(false), 6000); return () => clearTimeout(id); }, [sure]);
  const say = (text: string) => setSaid((x) => ({ text, n: x.n + 1 }));
  const reset = async () => {
    if (!sure) return setSure(true);
    setSure(false); await resetEverything();
    say("Everything is off and put back as it was. The bar, dock and widgets are off the screen, and Windows' own taskbar is back.");
  };
  return (
    <details className="rounded-xl border border-line bg-surface p-4 shadow-[var(--edge)]" data-tools>
      <summary className="flex cursor-pointer select-none items-center gap-2 text-[14px] font-semibold text-ink focus-visible:outline-2 focus-visible:outline-accent"><SlidersHorizontal size={15} aria-hidden className="text-accent" /> Tools</summary>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="qt-h">
          <h4 id="qt-h" className="text-[13px] font-semibold text-ink">Quick toggles</h4>
          <ul className="mt-2 space-y-2.5">
            {([
              ["Dark mode", mode === "dark", (v: boolean) => setMode(v ? "dark" : "light")],
              ["Hide widgets", !!toggles.hideWidgets, (v: boolean) => setToggle("hideWidgets", v || undefined)],
              ["Keep awake", !!toggles.keepAwake, (v: boolean) => setToggle("keepAwake", v || undefined)],
              ["Focus (widgets hidden, animations stopped)", !!toggles.focus, (v: boolean) => setToggle("focus", v || undefined)],
              ["Wallpaper timetable", table, (v: boolean) => setTable(v)],
            ] as const).map(([label, on, set]) => <li key={label} className="flex items-center justify-between gap-4 text-[13px] text-ink"><span>{label}</span><Switch label={label} checked={on} onChange={set} /></li>)}
          </ul>
          <p className="mt-2 text-[12px] text-ink-3">Keep awake works in the Windows app.</p>
        </section>
        <section aria-labelledby="qs-h" className="space-y-4">
          <div>
            <h4 id="qs-h" className="text-[13px] font-semibold text-ink">Where you are</h4>
            <p className="mt-0.5 text-[12px] text-ink-3">For sunrise and sunset. It stays on this PC and nothing is looked up.</p>
            <label className="mt-1.5 block text-[12px] text-ink-2">Place
              <select className={`${field} ml-2`} value={place ?? ""} onChange={(e) => setPlace(e.target.value || undefined)}>
                <option value="">Not set (7 in the morning to 7 at night)</option>
                {PLACES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          </div>
          <div>
            <h4 className="text-[13px] font-semibold text-ink">App slots</h4>
            <p className="mt-0.5 text-[12px] text-ink-3">Recipes can open "slot 1, 2 or 3" and never a program of their own. You choose what is in each slot.</p>
            {apps && !apps.length ? <p className="mt-1.5 text-[12px] text-ink-2">Open QloudUI on Windows to pick from the apps on your PC.</p> : SLOTS.map((k) => (
              <label key={k} className="mt-1.5 block text-[12px] text-ink-2">Slot {k}
                <select className={`${field} ml-2 max-w-[16rem]`} value={slots[k] ?? ""} onChange={(e) => setSlot(k, e.target.value || undefined)} disabled={!apps}>
                  <option value="">Empty</option>
                  {slots[k] && !apps?.includes(slots[k]!) && <option value={slots[k]}>{slots[k]}</option>}
                  {(apps ?? []).map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            ))}
          </div>
          <TodoEditor />
          <PhotoPicker />
        </section>
      </div>
      <div className="mt-5 border-t border-line pt-4">
        <button type="button" className={`btn btn-sm ${sure ? "btn-primary" : "btn-secondary"}`} onClick={() => void reset()}><RotateCcw size={14} aria-hidden /> {sure ? "Press again to reset everything" : "Reset everything"}</button>
        <p className="mt-1.5 text-[12px] text-ink-3">Turns off every item and plugin, puts back what they changed, and takes the bar, dock and widgets off the screen so Windows' own desktop is all that is left. Your themes are kept.</p>
        {said.text && <p role="status" className="mt-2 text-[13px] text-ink"><span key={said.n}>{said.text}</span></p>}
      </div>
    </details>
  );
}
