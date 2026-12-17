import { settleVersion, type Asset, type Theme } from "./schema/theme";
import { capFor, hex, MAX_BUNDLE, mb, NAME, openBundle, ownAssets, SETUP, writeZip, type Bytes, type Read as Opened } from "./open-bundle";
import { usePictures } from "./pictures";
import { useFiles } from "./files";
import { plain } from "./real-file";
import { exportFile, useLibrary, type From } from "./library";
import { readSetup, type Setup } from "./setup";

/*
 * A theme with its own files, as one file to share: a `.crackedui` zip holding theme.json and one entry per picture,
 * cursor or sound the theme uses that doesn't ship with the app, each named exactly as the theme names it.
 * Flat, no folders. Everything inside is checked before anything is kept: names, sizes, and each file's fingerprint
 * against the one theme.json gives it, so a file swapped after the theme was made is refused, not trusted.
 * The files then go through the same checks as files you add yourself (what kind of file it really is, its size, that it opens).
 */
export { crc32, isZip, MAX_BUNDLE, ownAssets, writeZip } from "./open-bundle";
export type Read = Opened<Setup>;
export const readBundle = (b: Bytes): Promise<Read> => openBundle(b, readSetup);

/* ---------- sharing from the Themes page ---------- */
export const download = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob), a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};
const urlOf = (a: Asset) => (a.kind === "image" ? usePictures.getState().urls[a.sha256] : useFiles.getState().urls[a.sha256]);
type Store = { getState(): { ready: boolean }; subscribe(f: (s: { ready: boolean }) => void): () => void };
/** Wait until a store has read what's already on this computer, so "not here" means not here. */
const settled = (s: Store) => new Promise<void>((done) => {
  if (s.getState().ready) return done();
  const stop = s.subscribe((st) => { if (st.ready) { stop(); done(); } });
});
const prefix = { image: "pic", cursor: "cur", sound: "snd", icon: "ico" } as const;
/** A theme that came as a plain file may name its files in ways a bundle refuses (capitals, underscores, the same name twice): give those plain names. */
export function plainNames(own: Asset[]) {
  const taken = new Set<string>();
  for (const a of own) {
    if (!NAME.test(a.file) || taken.has(a.file)) {
      const base = `${prefix[a.kind]}-${a.sha256.slice(0, 12)}`, ext = a.file.slice(a.file.lastIndexOf(".")).toLowerCase();
      a.file = taken.has(base + ext) ? `${base}-${taken.size}${ext}` : base + ext;
    }
    taken.add(a.file);
  }
}
export const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/**
 * Export a theme. With pictures, cursors or sounds of your own it's a `.crackedui` file that carries them;
 * with only the app's own pictures it stays the plain theme file any version of the app reads. Returns what to say.
 */
const USER_DIR = /^([a-z]:\\users\\|\/)/i; // a Windows user folder, or any Mac path: Mac pins never leave the computer
const sha = async (b: Bytes) => hex(await crypto.subtle.digest("SHA-256", b));
/** A picture drawn again, which leaves behind what the file carried besides the picture, such as where a phone took it. */
async function redrawn(b: Bytes): Promise<Bytes | null> {
  const type = b[0] === 0xff && b[1] === 0xd8 ? "image/jpeg" : b[0] === 0x89 && b[1] === 0x50 ? "image/png" : b[8] === 0x57 && b[9] === 0x45 ? "image/webp" : null;
  if (!type) return null; // cursors, sounds and .ico icons carry no location
  const img = await createImageBitmap(new Blob([b], { type })), c = new OffscreenCanvas(img.width, img.height);
  c.getContext("2d")!.drawImage(img, 0, 0);
  return new Uint8Array(await (await c.convertToBlob({ type, quality: 0.92 })).arrayBuffer());
}

export type Packed = { t: Theme; files: { name: string; data: Bytes }[]; total: number; mine: number; cuts: number; lost: string[]; bad: string[] };
/**
 * A theme and its own files, ready to share. Exporting leaves out pins in the user's folder and every Mac pin; publishing leaves out every pin
 * and every shortcut to an app, a folder or a web page (a stranger's file shouldn't open things) and draws each picture again, so no location travels with it.
 */
export async function packTheme(theme: Theme, publish = false): Promise<Packed> {
  const copy = structuredClone(theme), all = copy.shortcuts ?? [], cuts = publish ? all.filter((s) => s.target.kind !== "page").length : 0;
  if (cuts) { // the icons only those used go too
    copy.shortcuts = all.filter((s) => s.target.kind === "page");
    const gone = new Set(all.filter((s) => s.target.kind !== "page" && !copy.shortcuts!.some((x) => x.icon === s.icon)).map((s) => s.icon));
    copy.assets = copy.assets.filter((a) => !gone.has(a.id));
  }
  const t = settleVersion(copy), own = ownAssets(t), got: { a: Asset; data: Bytes }[] = [], lost: string[] = [], bad: string[] = [];
  let mine = 0; // a pin under C:\Users\<name> shows that name to whoever gets the file; a Mac path is the same and only means something on that Mac
  for (const c of t.components) if (c.type === "dock" || c.type === "start") { const n = c.props.pinned.length; c.props.pinned = c.props.pinned.filter((p) => !publish && !USER_DIR.test(p.path)); mine += n - c.props.pinned.length; }
  await Promise.all([settled(usePictures), settled(useFiles)]);
  for (const a of own) {
    const url = urlOf(a);
    try {
      if (url) {
        let data = new Uint8Array(await (await fetch(url)).arrayBuffer());
        // shortcut: an animated WebP keeps only its first frame; refuse animated pictures here if people publish them
        const clean = publish ? await redrawn(data).then((x) => plain(x ?? data) ?? undefined, () => undefined) : null; // plain: some systems write notes into a picture as they draw it, and sounds carry theirs
        if (clean === undefined || (clean && clean.length > capFor(a))) { bad.push(a.file); continue; } // won't open, or grew past what an install accepts
        if (clean) { data = clean; a.sha256 = await sha(data); a.bytes = data.length; a.file = `${prefix[a.kind]}-${a.sha256.slice(0, 12)}${a.file.slice(a.file.lastIndexOf(".")).toLowerCase()}`; }
        got.push({ a, data }); continue;
      }
    } catch { /* counted as not here */ }
    lost.push(a.file);
  }
  plainNames(own);
  const files = got.map(({ a, data }) => ({ name: a.file, data }));
  return { t, files, total: files.reduce((n, p) => n + p.data.length, JSON.stringify(t, null, 2).length + 1), mine, cuts, lost, bad };
}
const json = (v: unknown) => new TextEncoder().encode(JSON.stringify(v, null, 2) + "\n");
export const zipOf = ({ t, files }: Packed, setup?: Setup) => writeZip([{ name: "theme.json", data: json(t) }, ...files, ...(setup ? [{ name: SETUP, data: json(setup) }] : [])]);

export async function exportTheme(theme: Theme): Promise<string> {
  const p = await packTheme(theme), { t, files: packed, mine, lost } = p;
  const left = (mine ? ` ${mine} pinned app${mine === 1 ? "" : "s"} ${mine === 1 ? "was" : "were"} left out, because ${mine === 1 ? "its path shows" : "their paths show"} your user name or only fit${mine === 1 ? "s" : ""} this computer.` : "")
    + (lost.length ? ` ${list(lost)} ${lost.length === 1 ? "isn't" : "aren't"} on this computer, so the theme was exported without ${lost.length === 1 ? "it" : "them"}.` : "");
  if (!packed.length) { exportFile(t); return `Exported ${t.metadata.id}.crackedui.json. Send it to anyone with QloudUI.${left}`; }
  if (p.total > MAX_BUNDLE) return `${t.metadata.name} with its files comes to ${mb(p.total)}. A theme file can carry up to ${mb(MAX_BUNDLE)}, so use smaller pictures and export again.`;
  const zip = zipOf(p);
  download(new Blob([zip], { type: "application/octet-stream" }), `${t.metadata.id}.crackedui`);
  return `Exported ${t.metadata.id}.crackedui with its ${packed.length === 1 ? "file" : `${packed.length} files`}. Send it to anyone with QloudUI.${left}`;
}

/** Import a bundle: check everything, keep its files through the usual checks, then add the theme. Returns what to say. */
export const importBundle = async (b: Bytes, fileName: string) => (await keepBundle(b, fileName)).say;
/** The same, with the id it got in your themes. */
export async function keepBundle(b: Bytes, fileName: string, from?: From): Promise<{ ok: true; id: string; say: string } | { ok: false; say: string }> {
  const r = await readBundle(b);
  if (!r.ok) return { ok: false, say: `${fileName} wasn't opened: it ${r.say}.` };
  const name = r.theme.metadata.name, ext = (f: string) => f.slice(f.lastIndexOf("."));
  const asFile = ({ asset, bytes }: { asset: Asset; bytes: Bytes }) => new File([bytes], `${name}${asset.kind === "image" ? "" : ` ${asset.id}`}${ext(asset.file)}`);
  await Promise.all([settled(usePictures), settled(useFiles)]);
  const had = new Set(r.files.filter((f) => urlOf(f.asset)).map((f) => f.asset.sha256));
  const order = (["image", "cursor", "sound", "icon"] as const).map((k) => r.files.filter((f) => f.asset.kind === k));
  const all = order.flat(), lines: string[] = []; // the stores say one line per file, in the order given
  const takeBack = async () => { // the theme wasn't added, so take back the files it brought; one failed removal mustn't stop the rest
    for (const { asset } of all) if (!had.has(asset.sha256)) await (asset.kind === "image" ? usePictures : useFiles).getState().remove(asset.sha256).catch(() => null);
  };
  let done: ReturnType<ReturnType<typeof useLibrary.getState>["importBytes"]>;
  try {
    if (order[0].length) lines.push(...(await usePictures.getState().add(order[0].map(asFile))).lines);
    if (order[1].length) lines.push(...(await useFiles.getState().add(order[1].map(asFile), "cursor")));
    if (order[2].length) lines.push(...(await useFiles.getState().add(order[2].map(asFile), "sound")));
    if (order[3].length) lines.push(...(await useFiles.getState().add(order[3].map(asFile), "icon")));
    done = useLibrary.getState().importBytes(r.themeBytes, fileName, from);
  } catch (e) { await takeBack(); throw e; }
  if (!done.ok) { await takeBack(); return done; }
  const missing = all.flatMap((f, i) => (urlOf(f.asset) ? [] : [lines[i] ?? `${f.asset.file} wasn't kept.`]));
  const n = all.length, carried = !n ? "" : missing.length ? ` It brought ${n - missing.length} of its ${n} files along.` : ` It brought ${n === 1 ? "its file" : `its ${n} files`} along.`;
  return { ...done, say: [done.say + carried, ...missing].join(" ") };
}
