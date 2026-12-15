import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";

/** The run has to end: a limit is reached or a key doesn't work. Everything finished so far is already saved. */
export class Stop extends Error {}

/**
 * Keeps the trial's results and its spending in one file, so a second run carries on where the first stopped and never pays
 * twice for the same thing. A call's highest price is written down before it starts: if the computer dies half way, the
 * money still counts as spent.
 */
export function ledger(file, caps) {
  const book = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { spent: {}, items: {} };
  const save = () => {
    for (let left = 40; ; left--) try { writeFileSync(`${file}.new`, JSON.stringify(book, null, 2)); return renameSync(`${file}.new`, file); }
    catch (e) { // on Windows an antivirus can hold the file for a moment
      if (!left) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
  };
  return {
    book,
    done: (key) => ["ok", "blocked"].includes(book.items[key]?.state),
    keep(key, item) { book.items[key] = item; save(); },
    /** Runs one paid call. `call` returns { cost, … }. An error marked `free` was never billed; any other may have been. */
    async pay(who, highest, call) {
      const before = book.spent[who] ?? 0;
      if (before + highest > caps[who]) throw new Stop(`Stopped before going over the ${who} limit of $${caps[who]}. Spent so far: $${before.toFixed(2)}.`);
      book.spent[who] = before + highest; save();
      try {
        const r = await call();
        if (!Number.isFinite(r.cost)) r.cost = highest; // the price is unknown
        book.spent[who] = before + r.cost;
        return r;
      } catch (e) {
        if (e.free) book.spent[who] = before;
        throw e;
      } finally { save(); }
    },
  };
}
