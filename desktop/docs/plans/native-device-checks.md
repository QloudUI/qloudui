# Native shell fixes: checks on a real device

Branch claude/fix-native, 18 Dec 2026. None of these were run: the fixes were built and unit-tested, but the app was never started on a real PC or Mac. Do each check on a test PC or a spare user account, never in the middle of real work. Before you start, note down Settings > Personalisation > Taskbar > "Automatically hide the taskbar", and on a Mac `defaults read com.apple.dock autohide-delay`.

Rescue if a check goes wrong on Windows: run `QloudUI.exe --restore-shell`, or restart Explorer in Task Manager, then switch auto-hide back in Settings.

## A-01 The OS shell comes back however QloudUI ends

| # | Steps | Expected |
|---|---|---|
| 1 | Apply a theme with a bar. Quit from the bar's right-click menu. | Windows' taskbar is back and auto-hide is as it was. |
| 2 | Apply a theme with a bar. In an admin terminal, `taskkill /F /IM crackedui-desktop.exe`. Then sign out and in again, or restart Explorer, without starting QloudUI. | The taskbar shows. Auto-hide stays ON until QloudUI starts again: a force-kill can't be caught, so this is a known limit. Start QloudUI with no bar applied: auto-hide goes back to how it was. |
| 3 | A panic: a debug build with a temporary `panic!()` in a command (never in a release), bar up, run that command. | Before the app ends, the taskbar is back, auto-hide is as it was, and no empty strip stays at the screen's edge. |
| 4 | Bar up. Sign out, or restart Windows. | After signing in, auto-hide is as it was (tao turns the session's end into RunEvent::Exit, which gives the taskbar back). |
| 5 | Bar up, app running. Uninstall from Settings > Apps. | The uninstaller starts `QloudUI.exe --restore-shell`, the running copy quits the normal way, and the taskbar and auto-hide are as before. No "close QloudUI" prompt, or a prompt that finds nothing to close. |
| 6 | Bar up. `taskkill /F`. Then uninstall without starting QloudUI. | The taskbar and auto-hide are back. The hook reads the note `windows-taskbar.txt` in `%LOCALAPPDATA%\dev.crackedui.desktop`. |
| 7 | Mac, bar or dock up: `kill -9` the app, then start it again. | The Dock's auto-hide, `autohide-delay`, the menu bar and Apple's widgets are as before. |
| 8 | Mac, bar up: crash the app with a panic (debug build). | Same as 7, without starting it again. Not covered: the app deleted while it was killed. Nothing runs then, so the Dock stays hidden until the defaults are set back by hand. |
| Limits | | `--restore-shell` gives back the taskbar only. Desktop icons hidden by Apply stay hidden after uninstall: Explorer keeps that choice itself, and View > Show desktop icons brings them back. With a per-machine install run by another (admin) account, the hook reads that account's folder and finds no note. Tauri's default install is per user. |

## A-02 Other monitors keep their taskbar

| # | Steps | Expected |
|---|---|---|
| 1 | 2 monitors, "Show my taskbar on all displays" on. Apply a theme with a bar. | Monitor 2's taskbar works. It is on auto-hide (Windows has one auto-hide switch for every display), so it slides up when the pointer reaches its edge, with Start, open apps and the clock. |
| 2 | Same, undo. | Both taskbars as before. |

## A-03 The tray while the bar is up

| # | Steps | Expected |
|---|---|---|
| 1 | Bar up. Right-click an empty part of the bar. | A menu: Open QloudUI, Show Windows' tray icons, Quit. |
| 2 | Choose "Show Windows' tray icons". | Windows' taskbar slides in with the keyboard in its tray (Win + B). Another app's tray icon (OneDrive, Discord) opens with a click or with the arrow keys and Enter. After about 20 seconds the taskbar goes away again. |
| 3 | Shift + F10 or the menu key while the bar has focus. | The same menu. |
| 4 | Open the menu, then click somewhere else on the desktop. | The menu closes. Not checked: the bar window is never the foreground window. |
| Limit | | The menu is the minimal version. A dedicated tray button on the bar needs a design decision (where it goes in each bar look) and isn't built. |

## A-04 Explorer restarts and screen changes

| # | Steps | Expected |
|---|---|---|
| 1 | Bar at the bottom, a maximised window. `taskkill /F /IM explorer.exe`, then `start explorer`. | Within about 2 s, Windows' taskbar is put away again and the maximised window stops at the theme's bar. |
| 2 | Change scaling from 100% to 150%. | Within about 2 s, the bar, dock, island and widgets sit on the new edges at the new size. |
| 3 | Change the resolution from 1920x1080 to 1280x720 and back. | Same. |
| 4 | Start a full-screen game that changes the resolution. | The parts stay away during the game and are put up again, measured afresh, after it. |

## A-06 Undo and the wallpaper's slideshow or Spotlight

| # | Steps | Expected |
|---|---|---|
| 1 | Settings > Background > Slideshow, a folder, shuffle on, change every 10 minutes. Apply a theme, then Put my old look back. | The slideshow is running again on the same folder, with shuffle on and the same interval. |
| 2 | As 1, but delete or rename the folder before undo. | Undo works, and a note says the slideshow didn't start again and where to turn it on. |
| 3 | Background > Windows Spotlight. Apply, then undo. | The picture that was showing comes back, and a note says to pick Windows Spotlight again in Settings. Windows has no API for an app to turn Spotlight on. |

## A-09 A hung Explorer doesn't freeze QloudUI

| # | Steps | Expected |
|---|---|---|
| 1 | Resource Monitor, CPU, right-click explorer.exe > Suspend process. In QloudUI choose to hide the desktop icons on Apply. | An error within about 3 s ("Windows' desktop didn't answer"), and the main window keeps responding. Resume explorer.exe afterwards. |
| 2 | Click dock pins, Start/launcher apps, a recipe app slot, a web search, a profile link, and every bar button. | Each opens as before (the Shell calls now run on worker threads with COM started, as Windows asks). |

## B-07 Only the app's own pages load in its windows

| # | Steps | Expected |
|---|---|---|
| 1 | In a dev build, run `location.href = "https://example.com"` in the main window's devtools. | The window stays on QloudUI and example.com opens in the default browser. |
| 2 | Click a profile link and a Marketplace link. | They open in the default browser as before. |
| 3 | Sign in with Discord or Google. | It works as before (it already opens in the browser, src-tauri/src/discord.rs). |

## E-28 Parts stop asking while nobody can see them

| # | Steps | Expected |
|---|---|---|
| 1 | Bar with open apps, a speaker and a CPU reading. A full-screen game for 5 minutes, with Task Manager on a second screen or a `typeperf` log of the crackedui-desktop and msedgewebview2 processes. | CPU stays near zero while the game runs. The bar fills in again within about 2 s after it. |
| 2 | Volume keys, the bar's speaker, and the island with music playing. | The speaker icon and the island follow each change at once, with no 0.6-2 s lag. |
| 3 | Switch the default speakers (headphones in, or Settings > Sound). | The level shown follows within about 10 s. A device switch is caught by the slow ask, not the event. |
| 4 | Undo (Put my old look back). | The hidden island and dock windows make no more calls (the native log shows no `media_now` or `pc_stats` from them). |
| Limit | | A locked screen isn't detected. The parts keep their slow asks then. |

## Undocumented tricks the shell still relies on (A-08)

Last checked on Windows 11 build 26300 (by the earlier audits, not in this pass). Tick each line after every Windows feature update.

| Trick | Where | What breaks if Windows changes it |
|---|---|---|
| `ShowWindowAsync(SW_HIDE)` on `Shell_TrayWnd`, once a second | taskbar.rs, keep_away and trays | Windows' taskbar would show under or over the theme's bar. |
| `WM_COMMAND 0x7402` to `SHELLDLL_DefView` | desk_icons.rs, toggle | Hide desktop icons would do nothing. |
| Win-key combos through `SendInput` | taskbar.rs, keys | The bar's Start, Search and tray buttons would do nothing. |
| Accent registry values | look.rs | The accent wouldn't repaint (A-07). |
| `LockScreen.SetImageFileAsync` from an unpackaged app | lock.rs | The lock screen picture wouldn't change. |
| Reading `Explorer\Wallpapers\BackgroundType` = 3 for Spotlight | look.rs | Only the undo note about Spotlight would be missing. Nothing is written. |
| Mac `com.apple.dock autohide-delay` + `killall Dock` | taskbar.rs | Apple's Dock could slide over QloudUI's. |
| Mac `com.apple.WindowManager StandardHideWidgets` | mac_widgets.rs | Apple's widgets would stay next to the theme's. |
