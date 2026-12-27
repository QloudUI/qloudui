import { screenPixels } from "./dock-fit";
import { wallOf } from "./frame";
import { readable } from "./mix";
import { pictureUrl } from "./pictures";
import { settleVersion, type Theme } from "./schema/theme";
import { useDraft } from "./theme-state";

/** The last look a designer takes: Qloudy just put a new wallpaper behind everything, so text and icons that vanish on it get the look
 *  check's own fix (as Mix and Apply do), inside the undo step the answer already has. Only after a new wallpaper: with the old one, a colour you asked for stays the one you asked for.
 *  Returns what to add to the answer, "" when there was nothing to fix. */
export async function readsWell(before: Theme, still: () => boolean): Promise<string> {
  const { draft } = useDraft.getState(), wall = wallOf(draft);
  if (!wall || wall.sha256 === wallOf(before)?.sha256) return "";
  const px = await Promise.race([screenPixels(draft, pictureUrl(wall), true).catch(() => null), new Promise<null>((r) => setTimeout(r, 3000, null))]);
  if (!px || !still() || useDraft.getState().draft !== draft) return ""; // no picture to measure, or you stopped it or changed something meanwhile: that stays
  const { t, fixed } = readable(draft, px);
  if (!fixed.length) return "";
  useDraft.setState({ draft: settleVersion(t) });
  return ` So it reads well on this wallpaper: ${fixed.map((f) => f[0].toLowerCase() + f.slice(1)).join(", ")}.`;
}
