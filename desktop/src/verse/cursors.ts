import { elsewhere } from "../cursor-live";

/** The cursor pages of Qloudy Verse (verse/verse.js): the same packs, live and as files, that the app has. */
elsewhere(() => new Worker(new URL("../cursor-worker.ts", import.meta.url), { type: "module" }));
export { liven } from "../cursor-live";
export { packZip, zipName } from "../cursor-packs";
