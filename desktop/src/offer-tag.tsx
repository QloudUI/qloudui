import { Check, Crown } from "lucide-react";
import type { Offer } from "./owned";
import { cash } from "./premium";

/** What a thing costs you, in a few words: Owned, its price, or its price crossed out while Premium gives it to you. Nothing on a free one. */
export const offerWords = (o: Offer) => (o.is === "owned" ? "Owned" : o.is === "free" ? "" : o.is === "member" ? `${o.cents ? `${cash(o.cents)}, ` : ""}free with Premium` : o.cents ? cash(o.cents) : "Premium");
export function OfferTag({ o, className = "" }: { o: Offer; className?: string }) {
  if (o.is === "free") return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-caption font-medium text-white ${className}`}>
      {o.is === "owned" ? <><Check size={12} aria-hidden /> Owned</>
        : o.is === "member" ? <><Crown size={12} aria-hidden className="text-[#f2c14e]" />{!!o.cents && <><span className="sr-only">Usually </span><s className="opacity-75">{cash(o.cents)}</s></>} Free with Premium</>
        : <><Crown size={12} aria-hidden className="text-[#f2c14e]" />{o.cents ? cash(o.cents) : "Premium"}</>}
    </span>
  );
}
