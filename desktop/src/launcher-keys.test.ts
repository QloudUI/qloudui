import { afterEach, describe, expect, it, vi } from "vitest";
import { hotkeyLoses, hotkeyName } from "./launcher-keys";
import { LauncherHotkey } from "./schema/theme";

afterEach(() => vi.restoreAllMocks());

describe("the launcher's hotkeys in this computer's words", () => {
  it("keeps Windows' names on Windows", () => {
    expect(LauncherHotkey.options.map(hotkeyName)).toEqual(["Alt + Space", "Ctrl + Space", "Ctrl + Alt + Space", "Win + Shift + Space"]);
  });

  it("says Option, Control and Command on a Mac, for the same stored values", () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    expect(LauncherHotkey.options).toEqual(["alt+space", "ctrl+space", "ctrl+alt+space", "win+shift+space"]); // what a theme stores doesn't change
    expect(LauncherHotkey.options.map(hotkeyName)).toEqual(["Option + Space", "Control + Space", "Control + Option + Space", "Command + Shift + Space"]);
    for (const k of LauncherHotkey.options) expect(`${hotkeyName(k)} ${hotkeyLoses(k)}`, k).not.toMatch(/Win|Alt|Ctrl|window's menu|language you/);
  });
});
