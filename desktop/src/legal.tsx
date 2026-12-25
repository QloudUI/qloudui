import { outside } from "./credits";

/** Whether qloudui.com has its privacy policy and terms (scripts/legal.mjs): they're written, and wait for the owners' details. */
export const LEGAL = !!import.meta.env.VITE_LEGAL_DATE;
export const LegalLink = ({ to, at = "", children }: { to: "privacy" | "terms"; at?: string; children?: string }) => (
  <a href={`https://qloudui.com/${to}/${at}`} target="_blank" rel="noopener" onClick={outside} onAuxClick={(e) => { if (e.button === 1) outside(e); }} className="text-accent underline underline-offset-2">{children ?? (to === "privacy" ? "privacy policy" : "terms of use")}</a>
);
