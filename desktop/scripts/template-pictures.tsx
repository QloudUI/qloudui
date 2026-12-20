/* What scripts/template-pictures.mjs photographs: one template at a time, 1280 x 720, drawn by the app's own preview. Not part of the app. */
import "../src/fonts";
import "../src/App.css";
import { createRoot } from "react-dom/client";
import { fetchItem, fixtureSource, looksOf } from "../src/catalogue";
import { wornWith } from "../src/catalogue-try";
import { assetOf, setWallpaperTo, usePictures } from "../src/pictures";
import { AS_SHIPPED } from "../src/premium-themes";
import { Preview } from "../src/preview";
import { SampleApps } from "../src/sample-apps";
import { SampleCtx } from "../src/dock-look";
import { useWeather } from "../src/weather";
import { PREMIUM_TEMPLATES, TEMPLATES, type Theme } from "../src/schema/theme";
import mark from "../src/library-mark.png";
import { START } from "../src/theme-state";
import { rasterize, sceneSvg } from "../src/wallpapers";
import type { Looks } from "../src/dock-look";

const root = createRoot(document.getElementById("root")!), frame = () => new Promise(requestAnimationFrame);

/** A Marketplace theme goes over the theme you have: here a plain one in its colours, without a clock, so only what it brings shows. */
async function worn(id: string): Promise<{ t: Theme; looks: Looks }> {
  const v = await fetchItem(fixtureSource, (await fixtureSource.list()).find((e) => e.id === id)!);
  if (!v.ok || v.item.kind !== "theme") throw new Error(`${id} doesn't open`);
  const { item } = v, t = wornWith({ ...structuredClone(START), components: START.components.filter((c) => c.type !== "clock") }, item);
  Object.assign(t.designTokens.color, item.palette);
  for (const c of t.components) { // a look that draws its own clock and song: the part under it doesn't show them a second time
    if (c.type === "taskbar" && item.parts.taskbar?.box.place === "left") c.props.items = ["apps"];
    if (c.type === "island" && item.parts.island?.blocks.some((b) => b.block === "waveform")) c.props.shows = ["battery"];
  }
  if (item.scenes) {
    const added = await usePictures.getState().add([new File([(await rasterize(sceneSvg(item.scenes[0])))!], `${id}.png`, { type: "image/png" })]), sha = [...added.added, ...added.already][0];
    setWallpaperTo(t, assetOf(usePictures.getState().items.find((p) => p.sha256 === sha)!));
  }
  return { t, looks: { ...AS_SHIPPED, ...looksOf(item) } };
}

// a weather widget shows an example, not a note to choose a city. Dated now, so it asks no one for the real one
const day = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv");
useWeather.setState({ place: { name: "Venice" } as never, weather: { at: Date.now(), now: { temp: 21, code: 1, day: true }, days: [1, 2, 61, 0].map((code, n) => ({ date: day(n), code, high: 22 - n, low: 13 - n })) } as never });

Object.assign(window, {
  async show(id: string) {
    const own = [...TEMPLATES, ...PREMIUM_TEMPLATES].find((t) => t.metadata.id === id), { t, looks } = own ? { t: own, looks: AS_SHIPPED } : await worn(id);
    root.render(<SampleCtx.Provider value><SampleApps.Provider value><Preview key={id} t={t} looks={looks} /></SampleApps.Provider></SampleCtx.Provider>);
    await frame(); await frame();
    const desk = document.querySelector("figure")!, back = /url\("(.+?)"\)/.exec(getComputedStyle(desk).backgroundImage)?.[1], wall = new Image(), name = new Image();
    if (!back) throw new Error(`${id} has no wallpaper`);
    wall.src = back; name.src = mark;
    await Promise.all([wall.decode(), name.decode(), document.fonts.ready, ...[...document.images].map((i) => i.decode())]);
    const was = { ...getComputedStyle(desk) }; // QloudUI's name is on every public preview: here on the wallpaper, under the widgets
    for (const [k, v] of [["backgroundImage", `url("${name.src}")`], ["backgroundSize", "cover"], ["backgroundPosition", "center"], ["backgroundRepeat", "no-repeat"]] as const) desk.style[k] = `${v}, ${was[k]}`;
    await new Promise<void>((ok) => { // parts that load on their own: done once nothing was drawn for a moment
      const done = () => { seen.disconnect(); ok(); }, seen = new MutationObserver(() => { clearTimeout(quiet); quiet = window.setTimeout(done, 300); });
      let quiet = window.setTimeout(done, 300);
      seen.observe(document.body, { subtree: true, childList: true, attributes: true });
    });
  },
});
