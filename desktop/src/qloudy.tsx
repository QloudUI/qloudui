import { useEffect, useState } from "react";
import { Cloud, Puff } from "./cloud";
import "./moments.css";

/** Qloudy, doing something: waiting with you, without a connection, sorry it didn't work, or happy for you. none: just there, eyes on your pointer. Decoration: the words beside it say it all. */
export type Act = "none" | "wait" | "off" | "no" | "yay";
export const Qloudy = ({ is, className = "" }: { is: Act; className?: string }) => (
  <span aria-hidden className={`qloudy ${className}`} data-is={is}>
    <span className="q-body"><Cloud className="size-full" /></span>
    {is === "off" && <span className="q-rain"><i /><i /><i /></span>}
    {is === "yay" && <span className="q-puffs">{Array.from({ length: 8 }, (_, i) => <Puff key={i} />)}</span>}
  </span>
);

/** True after a while: what you're waiting for is taking longer than it should. */
export function useLate(ms = 8000) {
  const [late, set] = useState(false);
  useEffect(() => { const t = setTimeout(() => set(true), ms); return () => clearTimeout(t); }, [ms]);
  return late;
}
