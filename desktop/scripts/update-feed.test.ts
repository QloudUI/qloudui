import { expect, it } from "vitest";
// @ts-expect-error a plain script, no types
import { feed } from "./update-feed.mjs";

const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64");
const made = (key: string, kind = "Ed") => b64(`untrusted comment: x\n${b64(Buffer.concat([Buffer.from(kind), Buffer.from(key), Buffer.alloc(32)]))}\n`);

it("points every computer at this release's own files", () => {
  const f = feed(() => made("AAAAAAAA", "ED") + "\n", "QloudUI/qloudui", "app-v0.2.0", made("AAAAAAAA"));
  expect(f.version).toBe("0.2.0");
  expect(Object.keys(f.platforms)).toEqual(["windows-x86_64", "darwin-aarch64", "darwin-x86_64"]);
  expect(f.platforms["windows-x86_64"].url).toBe("https://github.com/QloudUI/qloudui/releases/download/app-v0.2.0/QloudUI-Windows.exe");
});

it("stops a release signed with another key, or with none set", () => {
  expect(() => feed(() => made("BBBBBBBB"), "r", "app-v1.0.0", made("AAAAAAAA"))).toThrow("isn't signed with the key");
  expect(() => feed(() => "", "r", "app-v1.0.0", "")).toThrow("isn't signed with the key");
});
