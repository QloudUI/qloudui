import { usedReadings } from "./dock-look";
import { actWords, keyName, whenWords } from "./plugins";
import { THEME_PARTS, type Item, type PartItem } from "./schema/catalogue";

/*
 * "What it changes", shown before anything is installed: which parts of QloudUI change, what the item reads from this PC, and what it
 * can do. Built only from the item's own fields (the same checked data the app will use), so it cannot say more or less than the item
 * does. A look item can only draw; a recipe can only do what its actions list says, and those are the app's own fixed actions.
 */
export type Changes = { changes: string[]; reads: string[]; can: string[] };
const READS: Record<string, string> = { time: "the time", date: "the date", battery: "your battery level", cpu: "how busy the processor is", memory: "how full the memory is", disk: "how full the system drive is", network: "network speed", volume: "the volume", media: "what is playing", weather: "the weather", calendar: "your calendar", countdown: "a countdown" };
const PART: Record<string, string> = { dock: "dock", taskbar: "taskbar", island: "island", start: "Start panel", launcher: "launcher", widget: "desktop widgets" };
const FRAME = "Shows pictures you chose yourself in Tools. It never holds a folder or a path, and nothing is uploaded.";
const DRAW = "Draws shapes and numbers inside that part. It cannot run code, open anything, or send anything anywhere.";

const readsOf = (item: PartItem) => [...usedReadings(item)].map((r) => READS[r] ?? r);
export function changesOf(item: Item): Changes {
  if (item.kind === "theme") {
    const parts = THEME_PARTS.filter((p) => item.parts[p]);
    const reads = new Set(parts.flatMap((p) => readsOf({ format: 1, kind: p, name: item.name, look: item.parts[p]! })));
    const pics = item.scenes ? [`Adds ${item.scenes.length} wallpapers to your own pictures and makes the first one your wallpaper`] : [];
    return { changes: [`The look of your ${parts.map((p) => PART[p]).join(", ")}, all at once`, "The colours those looks are drawn in", ...pics], reads: [...reads], can: [DRAW, ...(item.scenes ? ["The wallpapers are painted on this PC from the colours in the item."] : []), `Stop using puts every part back as it was${item.scenes ? " and takes the wallpapers out" : ""}. Your theme file is not changed.`] };
  }
  if (item.kind === "plugin") {
    const rotates = item.do.some((a) => a.do === "wallpaper-rotate"), windows = item.when.type === "fullscreen" || item.do.some((a) => ["keep-awake", "volume", "mute", "middle-click-close"].includes(a.do)), app = item.when.type === "hotkey" || item.do.some((a) => a.do === "open-app");
    const reads = [item.when.type === "sun" ? "the date, and the place you pick" : item.when.type === "battery" ? "your battery level and whether it is plugged in" : item.when.type === "time" ? "the time" : item.when.type === "fullscreen" ? "whether a full-screen app is running" : item.when.type === "hotkey" ? `takes the key ${keyName(item.when.keys)} while it is on` : ""].filter(Boolean);
    return {
      changes: item.do.map((a) => actWords(a, a.then)), reads,
      can: [`${whenWords(item.when)}, it does only what is listed above, from the app's own fixed list.`, ...(windows ? ["Needs the Windows app for part of this; on a Mac it shows but does nothing."] : app ? ["Needs the QloudUI app, on Windows or a Mac."] : []), ...(rotates ? ["Uses the pictures of the wallpaper packs you have installed; with none, it does nothing."] : []), ...(item.do.some((a) => a.do === "open-app") ? ["It only opens an app you put in a slot yourself, never one it names."] : []), "Nothing in it can run code or reach the internet."],
    };
  }
  if (item.kind === "cursor") return { changes: ["Your Windows pointer, in all 17 of its shapes", "Everything else is left as it is"], reads: ["which pointer you have now, to bring it back later"], can: ["The shapes are drawn on this PC. Stop using puts your old pointer back.", "Needs the QloudUI app for Windows, or the files you download here. A Mac has no setting for a whole set of cursors."] };
  if (item.kind === "wallpaper") return { changes: [`Adds ${item.scenes.length} pictures to your own pictures and makes the first one your wallpaper`], reads: [], can: ["The pictures are painted on this PC from the colours in the item. Stop using takes them out again."] };
  if (item.kind === "widget" && item.app === "clock") return { changes: ["Adds an analog clock to your desktop"], reads: [], can: [DRAW] };
  if (item.kind === "widget" && item.app === "photos") return { changes: ["Adds a photo frame to your desktop"], reads: [], can: [FRAME] };
  return { changes: [item.kind === "widget" ? "Adds a widget to your desktop" : `The look of your ${PART[item.kind]}`, "Everything else is left as it is"], reads: readsOf(item), can: [DRAW] };
}
