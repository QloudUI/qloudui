//! When the live wallpaper on the real desktop may move. The desk's own window draws it (src/part-windows.tsx), at the bottom of the
//! windows and with clicks going through, as it does the clock. It covers the desktop's icons, so it shows only while the person has
//! them hidden. Windows is asked once a second, by the full-screen watcher (desk.rs), and only while there's a scene to move.

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{AppHandle, Manager};

/// The desk's page has a scene to move.
static ON: AtomicBool = AtomicBool::new(false);
/// What the page was last told.
static PLAY: AtomicBool = AtomicBool::new(false);

/// The desk's page says whether it has a live wallpaper, and hears whether it may move now; after that it hears the changes (watch).
#[tauri::command]
pub fn desk_live(app: AppHandle, on: bool) -> bool {
    ON.store(on, Ordering::SeqCst);
    let play = on && may_play(&app);
    PLAY.store(play, Ordering::SeqCst);
    play
}

pub fn watch(app: &AppHandle) {
    if !ON.load(Ordering::SeqCst) {
        return;
    }
    let play = may_play(app);
    if PLAY.swap(play, Ordering::SeqCst) != play {
        if let Some(w) = app.get_webview_window("desk") {
            let _ = w.eval(format!("window.dispatchEvent(new CustomEvent('desk-live',{{detail:{play}}}))"));
        }
    }
}

/// On the desk and seen, with the icons hidden and the PC plugged in. Anything Windows doesn't answer counts as no.
#[cfg(windows)]
fn may_play(app: &AppHandle) -> bool {
    use windows_sys::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};
    if !crate::desk::is_up("desk") || crate::desk_icons::shown().unwrap_or(true) {
        return false;
    }
    let Some(desk) = app.get_webview_window("desk").and_then(|w| w.hwnd().ok()) else { return false };
    // SAFETY: the struct is plain numbers, and a live local for the whole call
    let power = unsafe {
        let mut p: SYSTEM_POWER_STATUS = std::mem::zeroed();
        GetSystemPowerStatus(&mut p) != 0 && plugged(p.ACLineStatus, p.SystemStatusFlag)
    };
    power && ours(app) && seen(desk.0 as _)
}
/// The main screen still shows a picture QloudUI put there: one picked in Windows since must not be covered.
#[cfg(windows)]
fn ours(app: &AppHandle) -> bool {
    app.path().app_local_data_dir().is_ok_and(|d| crate::look::wallpaper_from(&d.join("applied")))
}
#[cfg(not(windows))]
fn may_play(_: &AppHandle) -> bool { false }

/// Windows' own numbers: the line is 0 on battery, 1 plugged in, 255 when it can't tell (a PC without a battery); saver 1 is battery saver.
#[cfg(any(windows, test))]
fn plugged(line: u8, saver: u8) -> bool {
    line != 0 && saver != 1
}

/// Some of the desktop shows: at one of 25 points over the desk's window there's nothing above it. A full-screen app covers them all.
#[cfg(windows)]
fn seen(desk: windows_sys::Win32::Foundation::HWND) -> bool {
    use windows_sys::Win32::Foundation::{POINT, RECT};
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetAncestor, GetWindow, GetWindowRect, WindowFromPoint, GA_ROOT, GW_HWNDPREV};
    // SAFETY: plain questions about windows; one that just closed makes the calls fail, nothing more. `r` is a live local
    unsafe {
        let desktop = GetAncestor(crate::desk_icons::win::view(), GA_ROOT);
        // Win + D lifts the desktop over this window. The count is a stop, as windows may change places while they're counted
        let mut above = GetWindow(desk, GW_HWNDPREV);
        for _ in 0..5000 {
            if above.is_null() { break }
            if above == desktop { return false }
            above = GetWindow(above, GW_HWNDPREV);
        }
        let mut r = RECT { left: 0, top: 0, right: 0, bottom: 0 };
        if desktop.is_null() || GetWindowRect(desk, &mut r) == 0 {
            return false;
        }
        points([r.left, r.top, r.right, r.bottom]).any(|(x, y)| {
            // the desk lets clicks through, so Windows names the desktop under it, or the desk itself over a widget you can press
            let top = GetAncestor(WindowFromPoint(POINT { x, y }), GA_ROOT);
            top == desktop || top == desk
        })
    }
}

/// Five by five points, each in the middle of its share of the box.
#[cfg(any(windows, test))]
fn points([l, t, r, b]: [i32; 4]) -> impl Iterator<Item = (i32, i32)> {
    (0..25).map(move |i| (l + (r - l) * (2 * (i % 5) + 1) / 10, t + (b - t) * (2 * (i / 5) + 1) / 10))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rests_on_battery_and_under_battery_saver() {
        assert!(plugged(1, 0));
        assert!(plugged(255, 0), "a desktop PC");
        assert!(!plugged(0, 0));
        assert!(!plugged(1, 1));
    }

    #[test]
    fn looks_at_points_spread_over_the_whole_desk() {
        let p: Vec<_> = points([0, 100, 1000, 600]).collect();
        assert_eq!((p.len(), p[0], p[24]), (25, (100, 150), (900, 550)));
    }
}
