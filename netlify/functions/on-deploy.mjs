/*
 * Runs by itself after every deploy of qloudui.com (docs.netlify.com/build/functions/trigger-on-events): tells Bing and the other IndexNow
 * search engines about the pages this deploy added, so a new wallpaper or cursor pack needs nothing by hand. Google reads the sitemap instead.
 * The list is the one the build made (scripts/build.mjs), read from this very deploy.
 */
import { tell } from "../../scripts/indexnow.mjs";

export default {
  async deploySucceeded({ deploy }) {
    if (deploy.context !== "production") return;
    const r = await fetch(`${deploy.permalinkUrl}/new-addresses.json`);
    if (!r.ok) throw new Error(`new-addresses.json: ${r.status}`);
    const added = await r.json();
    console.log(added.length ? await tell(added) : "no new pages");
  },
};
