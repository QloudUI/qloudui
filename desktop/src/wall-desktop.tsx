import { useEffect, useState } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { isMac } from "./keys";
import { sceneOf, useDeskLive, useStillReason } from "./live-wall";
import { usePictures } from "./pictures";
import { Row, Switch } from "./preview";
import type { Theme } from "./schema/theme";
import { assetFor, pictureChoices } from "./wall-schedule-hook";
import { control } from "./wall-schedule-ui";
import { otherScreens, screenName, useScreenPicks, type Other } from "./wall-screens";

/*
 * What the Wallpaper page sets for this PC only, in the Windows app: the live wallpaper on the real desktop, and a picture for each
 * screen beside the main one. With one screen and a still picture there's nothing to set, so nothing shows.
 */
const SIDE: Record<Other["side"], string> = { left: "Left of your main screen", right: "Right of your main screen", above: "Above your main screen", below: "Below your main screen" };

export function DesktopSection({ t }: { t: Theme }) {
  const app = isTauri() && !isMac(), live = app && !!sceneOf(t), [screens, setScreens] = useState<Other[]>([]);
  useEffect(() => { if (app) otherScreens().then(setScreens); }, [app]);
  if (!live && !screens.length) return null;
  return (
    <div className="mt-4 border-t border-line pt-4">
      <h3 className="mb-3 text-body font-semibold text-ink-2">On this PC</h3>
      {live && <LiveRow />}
      {screens.length > 0 && <Screens list={screens} />}
    </div>
  );
}

function LiveRow() {
  const { on, set } = useDeskLive(), why = useStillReason(), [shown, setShown] = useState(false), [said, setSaid] = useState("");
  const look = () => import("./apply-here").then((m) => m.deskState()).then((d) => setShown(!!d?.shown));
  // the icons can be switched on the desktop itself, so they're looked at again when you come back
  useEffect(() => { void look(); const again = () => void look(); addEventListener("focus", again); return () => removeEventListener("focus", again); }, []);
  const turn = async (v: boolean) => {
    set(v); setSaid("");
    const say = await import("./part-windows").then((m) => m.restoreParts()).catch((e) => String(e)); // the theme that's up now hears it at once
    if (say) setSaid(say.trim());
  };
  const hide = async () => { setSaid((await import("./apply-here").then((m) => m.hideIcons())).trim()); await look(); };
  return (
    <>
      <Row label="Live wallpaper on my desktop" hintId="desk-live-about" hint="After Apply to my PC, it moves behind your windows. It covers the desktop, so it plays only while your desktop icons are hidden. Your files stay where they are.">
        <Switch label="Live wallpaper on my desktop" checked={on} onChange={turn} describedBy="desk-live-about" />
      </Row>
      {on && (
        <div className="pb-3 text-caption text-ink-2">
          {why || (shown ? "Your desktop icons are showing, so it stands still." : "It rests on battery, under full-screen apps and while windows cover the screen. Put my old look back takes it off.")}
          {shown && <button type="button" className="btn btn-secondary btn-sm mt-2 block" onClick={hide}>Hide my desktop icons</button>}
        </div>
      )}
      <p role="status" className={said ? "pb-3 text-caption text-ink-2" : "sr-only"}>{said}</p>
    </>
  );
}

function Screens({ list }: { list: Other[] }) {
  const { picks, pick } = useScreenPicks(), mine = usePictures((s) => s.items);
  return (
    <>
      {list.map((s, i) => {
        const name = `${screenName(i)}, ${s.w} by ${s.h}`, sha = picks[s.id] ?? "";
        return (
          <Row key={s.id} label={name} hint={SIDE[s.side]}>
            <select aria-label={`${name}: picture`} value={sha} onChange={(e) => pick(s.id, e.target.value || null)} className={`${control} max-w-48`}>
              <option value="">Same as the main screen</option>
              {sha && !assetFor(sha, mine) && <option value={sha}>Picture not on this computer</option>}
              {pictureChoices(mine).map((p) => <option key={p.sha} value={p.sha}>{p.name}</option>)}
            </select>
          </Row>
        );
      })}
      <p className="pt-3 text-caption text-ink-3">These change when you press Apply to my PC. Windows uses one Fit for every screen. Your choice stays on this PC and isn't part of the theme.</p>
    </>
  );
}
