import { fxOf } from "../live-fx";
import { mount } from "../live-wall";

/** A live picture on Qloudy Verse (verse/verse.js): the same scene the desktop shows, over the small picture. Null when this computer can't draw it. */
export const play = (canvas: HTMLCanvasElement, live: string, url: string, moving: boolean) => {
  const fx = fxOf(live);
  return fx && (mount(canvas, fx, url, 0, moving, () => {}) ?? null);
};
