import { useEffect, useState, type ReactNode } from "react";
import { readIcon } from "./my-apps";

let turn: Promise<unknown> = Promise.resolve();
/** Long lists ask for their icons one after another, so a hundred apps don't all reach for Windows at once. One that takes over two seconds
 *  (an app on a drive that's gone) lets the next go ahead. */
const inTurn = <T,>(ask: () => Promise<T>): Promise<T> => {
  const mine = turn.then(ask);
  turn = turn.then(() => Promise.race([mine.catch(() => {}), new Promise((r) => setTimeout(r, 2000))]));
  return mine;
};

/** An app's real icon beside its name, in a list of apps; until Windows hands it over, or when it has none, what's inside (a letter, a plain icon). */
export function AppPic({ id, ask, size, children }: { /** The same icon is asked for once per id. */ id: string; ask: () => Promise<ArrayBuffer>; size: number | string; children: ReactNode }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    readIcon(id, () => inTurn(ask)).then((u) => { if (live) setUrl(u); });
    return () => { live = false; };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps -- id names what ask asks for
  return url ? <img src={url} alt="" draggable={false} style={{ width: size, height: size, flex: "none", objectFit: "contain" }} /> : <>{children}</>;
}
