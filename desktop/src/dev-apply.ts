import { getCurrentWindow } from "@tauri-apps/api/window";
import { PREMIUM_TEMPLATES, TEMPLATES, ThemeSchema } from "./schema/theme";
import { useDraft } from "./theme-state";
import { applyHere, restoreHere } from "./apply-here";

/* A developer's build only (tauri dev), and only when it is started with VITE_DEV_APPLY set: the name of a premium theme opens that theme
 * and applies it to this computer on launch, and "restore" puts the old look back. It exists to try a premium theme on a real desktop
 * before buying does. What Apply said goes into the window's title. main.tsx calls it behind import.meta.env.DEV, so a shipped app has none of it. */
export async function devApply(what: string) {
  const say = (s: string) => getCurrentWindow().setTitle(`QloudUI [dev-apply ${what}] ${s}`).catch(() => {});
  try {
    await new Promise((r) => setTimeout(r, 8000)); // the launch puts last time's bar, dock and parts back up first: let that settle, or it lands on top of this
    if (what === "restore") return void (await say(await restoreHere()));
    const t = PREMIUM_TEMPLATES.find((x) => x.metadata.id === what);
    if (!t) return void (await say("no premium theme with that name"));
    useDraft.getState().open(TEMPLATES[0].metadata.id, ThemeSchema.parse(t));
    await say(await applyHere(useDraft.getState().draft));
  } catch (e) { await say(`failed: ${String(e)}`); }
}
