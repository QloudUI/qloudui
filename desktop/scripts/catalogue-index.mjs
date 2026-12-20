// Writes resources/catalogue/index.json from the item files next to it: the bytes and SHA-256 of each file, which the app checks
// before it uses one. The same numbers go in the live `catalogue` table when it exists. The words, tags, popularity and day of each
// item are in catalogue-meta.json. Run: node scripts/catalogue-index.mjs
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const root = new URL("../resources/catalogue/", import.meta.url);
const META = JSON.parse(readFileSync(new URL("catalogue-meta.json", import.meta.url), "utf8"));
const rows = [];
for (const kind of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  for (const id of readdirSync(new URL(`${kind}/`, root)).sort()) {
    const file = `${kind}/${id}/1.0.0/item.json`, bytes = readFileSync(new URL(file, root)), m = META[id];
    if (!m || m.kind !== kind) throw new Error(`${id} has no entry in catalogue-meta.json for ${kind}`);
    rows.push({
      id, kind, name: JSON.parse(bytes).name, line: m.line, tags: m.tags, preview: null, file, bytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"), version: "1.0.0", min_app: "0.1.0", systems: ["windows"],
      popular: m.popular, added: m.added, disabled: m.disabled ?? false, // disabled: off the shelf, still drawn for anyone who has it
    });
  }
}
writeFileSync(new URL("index.json", root), JSON.stringify(rows, null, 2) + "\n");
console.log(`${rows.length} items`);
