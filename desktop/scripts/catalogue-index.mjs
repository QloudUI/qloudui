// Writes resources/catalogue/index.json from the item files next to it: the bytes and SHA-256 of each file, which the app checks
// before it uses one. The same numbers go in the live `catalogue` table when it exists. Run: node scripts/catalogue-index.mjs
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const root = new URL("../resources/catalogue/", import.meta.url);
const META = {
  "dock-harbor": { line: "A calm shelf with a soft light under the icons.", tags: ["calm", "light", "glass"], popular: 30 },
  "dock-pebble": { line: "A solid rounded pill with fine grain and a thin battery line.", tags: ["solid", "pill", "battery"], popular: 20 },
  "dock-ribbon": { line: "A pill with a ribbon of light that drifts along the top.", tags: ["pill", "motion", "ribbon"], popular: 10 },
};
const rows = [];
for (const id of readdirSync(new URL("dock/", root)).sort()) {
  const file = `dock/${id}/1.0.0/item.json`, bytes = readFileSync(new URL(file, root));
  rows.push({
    id, kind: "dock", name: JSON.parse(bytes).name, line: META[id].line, tags: META[id].tags, preview: null, file, bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"), version: "1.0.0", min_app: "0.1.0", systems: ["windows"],
    popular: META[id].popular, added: "2026-12-14", disabled: false,
  });
}
writeFileSync(new URL("index.json", root), JSON.stringify(rows, null, 2) + "\n");
console.log(`${rows.length} items`);
