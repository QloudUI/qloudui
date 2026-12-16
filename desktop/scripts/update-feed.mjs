// The list installed apps read to find a newer version (src-tauri/src/update.rs). desktop-release.yml writes it next to the installers:
//   node scripts/update-feed.mjs <folder with the files and their .sig> <owner/repo> <tag> <public key> > latest.json
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// a key or a signature is two lines of text in base64; its second line holds 2 bytes of kind, then 8 that name the key
const keyOf = (s) => Buffer.from(Buffer.from(s.trim(), "base64").toString().split("\n")[1] ?? "", "base64").subarray(2, 10).toString("hex");

export function feed(sig, repo, tag, pubkey) {
  const one = (file) => {
    const signature = sig(file).trim();
    // signed with another key, every installed app would refuse this update, and all the ones after it
    if (!keyOf(pubkey) || keyOf(signature) !== keyOf(pubkey)) throw new Error(`${file} isn't signed with the key in tauri.conf.json`);
    return { signature, url: `https://github.com/${repo}/releases/download/${tag}/${file}` };
  };
  const mac = one("QloudUI-Mac.app.tar.gz"); // one app for both kinds of Mac
  return { version: tag.replace("app-v", ""), platforms: { "windows-x86_64": one("QloudUI-Windows.exe"), "darwin-aarch64": mac, "darwin-x86_64": mac } };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [dir, repo, tag, key] = process.argv.slice(2);
  console.log(JSON.stringify(feed((f) => readFileSync(`${dir}/${f}.sig`, "utf8"), repo, tag, key), null, 2));
}
