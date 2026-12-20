import { createContext, useContext, type CSSProperties } from "react";
import { Folder, Globe, Mail, Music2, Settings2 } from "lucide-react";

/** On a shop card there is no computer to read apps from, so the dock and the bar would show empty tiles. Inside this, they show
 *  five sample apps instead: plain glyphs in the theme's own colour, never a real app's icon or name. */
export const SampleApps = createContext(false);
const GLYPHS = [Folder, Globe, Music2, Mail, Settings2];
/** What a tile needs so the glyph sits in its middle. Empty when samples are off, so every other preview draws as before. */
export const sampleTile = (on: boolean): CSSProperties => (on ? { display: "grid", placeItems: "center" } : {});
export function SampleGlyph({ i, color }: { i: number; color: string }) {
  if (!useContext(SampleApps)) return null;
  const G = GLYPHS[i % GLYPHS.length];
  return <G aria-hidden data-sample-app={i} strokeWidth={2} style={{ width: "56%", height: "56%", color }} />;
}
