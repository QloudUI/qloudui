import { createContext, type CSSProperties } from "react";
import type { Component, Theme, UiFont } from "./schema/theme";

/* Drawing helpers shared by every preview of the desktop, kept apart so the drawn parts don't import the pages that use them. */
export const FONT: Record<UiFont, string> = {
  system: '"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif',
  rounded: '"Nunito Variable", "Segoe UI", sans-serif', // bundled with the app (src/main.tsx), so it looks the same on every PC
  serif: 'Georgia, "Iowan Old Style", serif',
  mono: '"Cascadia Code", Consolas, monospace',
  tech: 'Bahnschrift, "Segoe UI", sans-serif',
  // format 3, all bundled with the app (src/main.tsx)
  display: '"Playfair Display Variable", Georgia, serif',
  handwritten: '"Caveat Variable", "Segoe Print", cursive',
  condensed: '"Oswald Variable", Bahnschrift, sans-serif',
  modern: '"Space Grotesk Variable", "Segoe UI", sans-serif',
  geometric: '"Outfit Variable", "Segoe UI", sans-serif',
  // format 9, bundled as well
  inter: '"Inter Variable", "Segoe UI", sans-serif',
  poppins: 'Poppins, "Segoe UI", sans-serif',
  montserrat: '"Montserrat Variable", "Segoe UI", sans-serif',
  dmsans: '"DM Sans Variable", "Segoe UI", sans-serif',
  jetbrains: '"JetBrains Mono Variable", "Cascadia Code", monospace',
  bebas: '"Bebas Neue", Bahnschrift, sans-serif',
  // format 10, bundled as well
  pixel: '"Pixelify Sans Variable", "Cascadia Code", monospace',
};
export type Frame = Component["frame"];

/* ---------- the preview: a desktop drawn at any size, so every length is a share of the preview's width ---------- */
export type Screen = { w: number; h: number };
/** The screen a preview stands for, in logical px (the screen's pixels divided by its scaling). By default 1280 × 720. */
export const SCREEN: Screen = { w: 1280, h: 720 };
export const ScreenCtx = createContext<Screen>(SCREEN);
/** n px of the screen. --u is one px as a share of the preview's width: 100cqw / 1280 unless the preview stands for another screen. */
export const px = (n: number) => `calc(var(--u, 0.078125cqw) * ${+n.toFixed(2)})`;

/** A component's frame as CSS: its anchor point pinned to the same point of the screen, then moved by x and y. */
export function place(f: Frame): CSSProperties {
  const [v, h] = f.anchor === "center" ? ["center", "center"] : f.anchor.split("-");
  return {
    position: "absolute",
    width: f.width === "auto" ? undefined : px(f.width),
    height: f.height === "auto" ? undefined : px(f.height),
    ...(h === "left" ? { left: px(f.x) } : h === "right" ? { right: px(-f.x) } : { left: `calc(50% + ${px(f.x)})` }),
    ...(v === "top" ? { top: px(f.y) } : v === "bottom" ? { bottom: px(-f.y) } : { top: `calc(50% + ${px(f.y)})` }),
    transform: `translate(${h === "center" ? "-50%" : "0"}, ${v === "center" ? "-50%" : "0"})`,
    textAlign: h === "center" ? "center" : (h as "left" | "right"),
  };
}

export const wallOf = (t: Theme) => t.assets.find((a) => a.id === t.displays[0].wallpaper.asset)!;
