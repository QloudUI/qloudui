import { inBox } from "./dock-fit";
import { SCREEN } from "./frame";
import { readable as repair } from "./mix";
import { setLockTo, setWallpaperTo } from "./pictures";
import { templateById } from "./theme-state";
import { fromHsl, hex, hsl, palette, readable, rgbOf, vivid } from "./wall-colours";
import type { Asset, Theme } from "./schema/theme";

/*
 * One photo, three whole desktops. Each starts from a template with a different set of parts, wears the photo, and takes every colour
 * from it: the surfaces a tint of what the photo is mostly made of, the accents its boldest colours. Two keep the photo's own light
 * or dark; the third goes the other way. All worked out on this computer, nothing is sent anywhere.
 */
const LOOKS = [
  { id: "calm", base: "study-os", name: "Calm", about: "A clock and a dock, nothing else.", flip: false },
  { id: "full", base: "catppuccin-mocha", name: "Full", about: "A floating bar, a dock and widgets.", flip: false },
  { id: "opposite", base: "cumulus", name: "Opposite", about: "A slim bar and widgets, in the other tone.", flip: true },
] as const;
export type PhotoLook = { id: string; base: string; name: string; about: string; dark: boolean; theme: Theme };

/** The colours for one desktop. `turn` starts at another of the photo's bold colours, so the three don't share one accent. */
function colours(mix: string[], own: string[], dark: boolean, turn: number): Record<string, string> {
  const [h, s] = hsl(rgbOf(mix[0])), tint = Math.min(s, 0.42), at = (l: number, k = 1) => hex(fromHsl([h, tint * k, l]));
  const surface = at(dark ? 0.1 : 0.96), on = rgbOf(surface);
  const bold = [...mix].sort((a, b) => vivid(b) - vivid(a)).map((c) => readable(c, on)), pick = (i: number) => bold[(turn + i) % bold.length];
  const extra = own.filter((k) => !["accent", "background", "surface", "text"].includes(k));
  return { ...Object.fromEntries(extra.map((k, i) => [k, pick(i + 1)])), accent: pick(0), background: at(dark ? 0.06 : 0.9), surface, text: at(dark ? 0.95 : 0.12, 0.6) };
}

/** The photo's desktops, best first. `px`: the screen with the photo on it, small (screenPixels). */
export function photoDesktops(photo: Asset, px: ImageData): PhotoLook[] {
  const all = inBox(px, { x: 0, y: 0, ...SCREEN }), found = palette(all), mix = found.length ? found : ["#808080"];
  const dark = all.reduce((n, p) => n + hsl(p)[2], 0) / all.length < 0.5;
  return LOOKS.map((l, i) => {
    const t = structuredClone(templateById(l.base)), d = l.flip ? !dark : dark;
    t.metadata = { ...t.metadata, id: `my-photo-${l.id}`, name: `My photo, ${l.name.toLowerCase()}`, description: "Made from your own photo." };
    delete t.metadata.author;
    t.designTokens.color = colours(mix, Object.keys(t.designTokens.color), d, i) as Theme["designTokens"]["color"];
    if (t.system?.lockScreen) setLockTo(t, photo);
    setWallpaperTo(t, photo);
    return { id: l.id, base: l.base, name: l.name, about: l.about, dark: d, theme: repair(t, px).t };
  });
}
