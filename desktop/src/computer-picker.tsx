import { Laptop, Monitor } from "lucide-react";
import { OS_INFO, useComputer, useOs, type Os } from "./computer";
import { Segmented } from "./preview";

const ICON = { windows: Monitor, mac: Laptop }, ORDER: Os[] = ["windows", "mac"];

/** Which computer your desktop is drawn for. It starts on the one you're using, so nobody has to answer a question first; the switch
 *  is for someone making a theme for the other kind. */
export function ComputerPicker() {
  const os = useOs(), set = useComputer((s) => s.set);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5" title={OS_INFO[os].keeps}>
      <span className="text-caption text-ink-3">Drawn as on</span>
      <Segmented<Os> name="Your computer" value={os} options={ORDER.map((o) => ({ v: o, label: OS_INFO[o].name, icon: ICON[o] }))} onChange={set} />
    </div>
  );
}
