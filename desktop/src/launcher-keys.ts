import { isMac } from "./keys";
import { HOTKEY } from "./shell-draw";

type Key = keyof typeof HOTKEY;
/** The launcher's hotkeys as a Mac's keyboard names them. What a theme stores stays the same ("alt+space"); only the words change. */
const MAC: Record<Key, string> = {
  "alt+space": "Option + Space", "ctrl+space": "Control + Space", "ctrl+alt+space": "Control + Option + Space", "win+shift+space": "Command + Shift + Space",
};
/** A launcher hotkey in the words of this computer: "Alt + Space" on Windows, "Option + Space" on a Mac. */
export const hotkeyName = (k: Key) => (isMac() ? MAC[k] : HOTKEY[k]);
/** What taking that key costs while QloudUI is open ("" for none). */
export const hotkeyLoses = (k: Key) => (isMac()
  ? { "alt+space": "typing a non-breaking space", "ctrl+space": "switching the keyboard language", "ctrl+alt+space": "", "win+shift+space": "" }
  : { "alt+space": "opening a window's menu", "ctrl+space": "what it does in your other apps", "ctrl+alt+space": "", "win+shift+space": "switching back to your last keyboard language" })[k];
