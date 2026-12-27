//! The main window, behaving like any native one: it opens where you left it, shows itself once its page is drawn, and gives memory
//! back while it is away. The parts on the desktop are windows of their own (dock.rs, taskbar.rs) and none of this is for them.

use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, Ordering::SeqCst};
use tauri::{AppHandle, LogicalSize, Manager, PhysicalPosition, WebviewWindow};

/// Where the window was: its corner in screen pixels, its size in the page's own pixels (they stay right on a screen with another scale).
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
struct Place { x: i32, y: i32, w: f64, h: f64, #[serde(default)] full: bool }

/// A screen without the taskbar or the menu bar: left, top, width, height in pixels, and its scale.
type Screen = (i32, i32, f64, f64, f64);

static LAST: Mutex<Option<Place>> = Mutex::new(None);
static WAITS: AtomicBool = AtomicBool::new(false);
static DRAWN: AtomicBool = AtomicBool::new(false);
static RESTS: AtomicBool = AtomicBool::new(false);

/// The screen to open on, and the size that fits it. None when the window's top strip, the part you drag, would be out of reach:
/// the screen it stood on is gone.
fn fit(p: &Place, screens: &[Screen]) -> Option<Place> {
    let s = screens.iter().find(|(x, y, w, h, k)| {
        let (left, right) = (f64::from(p.x).max(f64::from(*x)), (f64::from(p.x) + p.w * k).min(f64::from(*x) + w));
        right - left >= 120.0 * k && f64::from(p.y) >= f64::from(*y) - 12.0 * k && f64::from(p.y) <= f64::from(*y) + h - 60.0 * k
    })?;
    let ok = |v: f64, least: f64, most: f64| if v.is_finite() { v.min(most).max(least) } else { least };
    Some(Place { w: ok(p.w, 480.0, s.2 / s.4), h: ok(p.h, 480.0, s.3 / s.4), ..*p })
}

/// The first time: in the middle, and never larger than most of the screen.
fn middle(s: &Screen) -> Place {
    let (w, h) = ((s.2 / s.4 * 0.94).min(1200.0), (s.3 / s.4 * 0.94).min(780.0));
    Place { x: s.0 + ((s.2 - w * s.4) / 2.0) as i32, y: s.1 + ((s.3 - h * s.4) / 2.0) as i32, w, h, full: false }
}

/// Filling the screen, asked of Windows itself: Tauri's own answer comes a moment after the first "moved", which would then keep the
/// whole screen as the window's normal size.
#[cfg(windows)]
fn full(w: &WebviewWindow) -> bool {
    // SAFETY: only asks about a window of our own
    w.hwnd().is_ok_and(|h| unsafe { windows_sys::Win32::UI::WindowsAndMessaging::IsZoomed(h.0 as _) } != 0)
}
#[cfg(not(windows))]
fn full(w: &WebviewWindow) -> bool { w.is_maximized().unwrap_or(false) }

fn file(app: &AppHandle) -> Option<std::path::PathBuf> { app.path().app_config_dir().ok().map(|d| d.join("window.json")) }

fn screens(w: &WebviewWindow) -> Vec<Screen> {
    let read = |m: &tauri::Monitor| { let a = m.work_area(); (a.position.x, a.position.y, f64::from(a.size.width), f64::from(a.size.height), m.scale_factor()) };
    w.available_monitors().unwrap_or_default().iter().map(read).collect()
}

/// The place, the size, then the place again: Windows wants the right screen first, for its scale, and a Mac keeps the bottom edge
/// where it is while the size changes. Remembered at once, so filling the screen is too, even for a window that was never moved.
fn put(w: &WebviewWindow, p: Place) {
    let at = PhysicalPosition::new(p.x, p.y);
    let _ = w.set_position(at);
    let _ = w.set_size(LogicalSize::new(p.w, p.h));
    let _ = w.set_position(at);
    if let Ok(mut l) = LAST.lock() { *l = Some(p); }
}

/// Before the window shows: back to its last place, or the first time in the middle of the screen and never larger than it.
pub fn place(w: &WebviewWindow) {
    let was = file(w.app_handle()).and_then(|f| std::fs::read(f).ok()).and_then(|b| serde_json::from_slice::<Place>(&b).ok());
    if let Some(p) = was.and_then(|p| fit(&p, &screens(w))) {
        return put(w, p);
    }
    if let Ok(Some(m)) = w.primary_monitor() {
        let (a, k) = (m.work_area(), m.scale_factor());
        let p = middle(&(a.position.x, a.position.y, f64::from(a.size.width), f64::from(a.size.height), k));
        put(w, p);
    }
}

/// Moved or resized: remembered. Filling the screen keeps the size to go back to; minimised, Windows reports a place off the screen.
pub fn moved(w: &WebviewWindow) {
    if !w.is_visible().unwrap_or(false) { return } // hidden in the tray, it keeps resting whatever the screens do
    let small = w.is_minimized().unwrap_or(false);
    rest(w, small);
    if small { return }
    let Ok(mut last) = LAST.lock() else { return };
    if full(w) {
        if let Some(l) = last.as_mut() { l.full = true }
        return;
    }
    if let (Ok(at), Ok(size), Ok(k)) = (w.outer_position(), w.inner_size(), w.scale_factor()) {
        let s = size.to_logical::<f64>(k);
        *last = Some(Place { x: at.x, y: at.y, w: s.width, h: s.height, full: false });
    }
}

/// Kept when the window closes, or another one comes to the front: Windows shutting down leaves no later moment.
pub fn keep(app: &AppHandle) {
    let (Some(p), Some(f)) = (LAST.lock().ok().and_then(|l| *l), file(app)) else { return };
    let _ = f.parent().map(std::fs::create_dir_all);
    if let Ok(b) = serde_json::to_vec(&p) { let _ = std::fs::write(f, b); }
}

/// About to show: at full size if it was left that way, and with its memory back.
pub fn shows(w: &WebviewWindow) {
    WAITS.store(false, SeqCst);
    rest(w, false);
    if !w.is_visible().unwrap_or(false) && LAST.lock().is_ok_and(|l| l.is_some_and(|p| p.full)) { let _ = w.maximize(); }
}

/// At start the window waits for its page, so you never see an empty one. A slow computer doesn't wait long: after 0.9 seconds it opens
/// on the page's plain first picture (index.html).
pub fn open_when_drawn(app: &AppHandle) {
    WAITS.store(true, SeqCst);
    if DRAWN.load(SeqCst) { return open_now(app) }
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_millis(900));
        let a = app.clone();
        let _ = app.run_on_main_thread(move || open_now(&a));
    });
}
fn open_now(app: &AppHandle) { if WAITS.swap(false, SeqCst) { crate::open_main(app); } }

/// The page says its first picture is up.
#[tauri::command]
pub fn main_drawn(app: AppHandle) {
    DRAWN.store(true, SeqCst);
    open_now(&app);
}

/// The page draws the top bar, so a press on it is handed to Windows, which then moves the window, snaps it to an edge and lets go.
/// Tauri's own start_dragging keeps a mark that a quick click never clears: after one, the window couldn't be moved again until a
/// restart (tao 0.38, handle_os_dragging). Here a button that is already up is a click, and nothing is kept.
#[tauri::command]
pub fn main_drag(window: WebviewWindow) {
    #[cfg(windows)]
    if let Ok(h) = window.hwnd() {
        use windows_sys::Win32::{Foundation::POINT, UI::Input::KeyboardAndMouse::{GetAsyncKeyState, ReleaseCapture, VK_LBUTTON, VK_RBUTTON}, UI::WindowsAndMessaging::{GetCursorPos, GetSystemMetrics, HTCAPTION, PostMessageW, SM_SWAPBUTTON, WM_NCLBUTTONDOWN}};
        // SAFETY: plain calls about the pointer and a window of our own, on its own thread (a command that isn't async runs there)
        unsafe {
            let left = if GetSystemMetrics(SM_SWAPBUTTON) == 0 { VK_LBUTTON } else { VK_RBUTTON };
            let mut p = POINT { x: 0, y: 0 };
            if GetAsyncKeyState(i32::from(left)) >= 0 || GetCursorPos(&mut p) == 0 { return }
            ReleaseCapture();
            PostMessageW(h.0 as _, WM_NCLBUTTONDOWN, HTCAPTION as usize, (((p.y & 0xffff) << 16) | (p.x & 0xffff)) as isize);
        }
    }
    #[cfg(not(windows))]
    let _ = window.start_dragging();
}

/// A right-click on the top bar: Windows' own window menu, as on every other window.
#[tauri::command]
pub fn main_menu(window: WebviewWindow) {
    #[cfg(windows)]
    if let Ok(h) = window.hwnd() {
        use windows_sys::Win32::{Foundation::POINT, UI::WindowsAndMessaging::{EnableMenuItem, GetCursorPos, GetSystemMenu, IsZoomed, MF_ENABLED, MF_GRAYED, PostMessageW, SC_CLOSE, SC_MAXIMIZE, SC_MOVE, SC_RESTORE, SC_SIZE, SetMenuDefaultItem, TPM_RETURNCMD, TrackPopupMenu, WM_SYSCOMMAND}};
        let h = h.0 as _;
        // SAFETY: the menu belongs to a window of our own, and this runs on that window's thread
        unsafe {
            let (menu, mut p) = (GetSystemMenu(h, 0), POINT { x: 0, y: 0 });
            if menu.is_null() || GetCursorPos(&mut p) == 0 { return }
            let zoomed = IsZoomed(h) != 0;
            for (item, on) in [(SC_RESTORE, zoomed), (SC_MOVE, !zoomed), (SC_SIZE, !zoomed), (SC_MAXIMIZE, !zoomed)] {
                EnableMenuItem(menu, item, if on { MF_ENABLED } else { MF_GRAYED });
            }
            SetMenuDefaultItem(menu, SC_CLOSE, 0);
            let picked = TrackPopupMenu(menu, TPM_RETURNCMD, p.x, p.y, 0, h, std::ptr::null());
            if picked != 0 { PostMessageW(h, WM_SYSCOMMAND, picked as usize, 0); }
        }
    }
    #[cfg(not(windows))]
    let _ = window;
}

/// Hidden or minimised, the page keeps running (the recipes live in it) but hands back the memory it can spare.
pub fn rest(w: &WebviewWindow, away: bool) {
    if RESTS.swap(away, SeqCst) == away { return }
    #[cfg(windows)]
    let _ = w.with_webview(move |v| {
        use webview2_com::Microsoft::Web::WebView2::Win32::{COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW, COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL, ICoreWebView2_19};
        use windows_core_62::Interface;
        let level = if away { COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW } else { COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL };
        // SAFETY: called on the window's own thread with its own live webview; an older WebView2 without this call says no, and nothing changes
        let _ = unsafe { v.controller().CoreWebView2().and_then(|c| c.cast::<ICoreWebView2_19>()).and_then(|c| c.SetMemoryUsageTargetLevel(level)) };
    });
    #[cfg(not(windows))]
    let _ = w;
}

#[cfg(test)]
mod tests {
    use super::*;
    const LAPTOP: Screen = (0, 0, 1366.0, 728.0, 1.0);
    const RIGHT: Screen = (1366, -200, 3840.0, 2080.0, 2.0);
    const AT: Place = Place { x: 100, y: 60, w: 1100.0, h: 640.0, full: false };

    #[test]
    fn opens_where_it_was() {
        assert_eq!(fit(&AT, &[LAPTOP]), Some(AT));
        let there = Place { x: 1500, y: -100, full: true, ..AT };
        assert_eq!(fit(&there, &[LAPTOP, RIGHT]), Some(there));
    }

    #[test]
    fn a_screen_that_is_gone_sends_it_back_to_the_middle() {
        assert_eq!(fit(&Place { x: 1500, y: -100, ..AT }, &[LAPTOP]), None);
        assert_eq!(fit(&Place { x: -1090, ..AT }, &[LAPTOP]), None); // ten pixels of it left to hold
        assert_eq!(fit(&Place { y: 720, ..AT }, &[LAPTOP]), None); // its top strip under the taskbar
        assert_eq!(fit(&AT, &[]), None);
    }

    #[test]
    fn the_first_time_it_stands_in_the_middle() {
        let l = middle(&LAPTOP);
        assert_eq!((l.x, l.y, l.w, l.h.round(), l.full), (83, 21, 1200.0, 684.0, false));
        let p = middle(&RIGHT);
        assert_eq!((p.x, p.y, p.w), (1366 + (3840 - 2400) / 2, -200 + (2080 - 1560) / 2, 1200.0));
        assert!(fit(&p, &[RIGHT]).is_some());
    }

    #[test]
    fn never_larger_than_the_screen_or_too_small_to_use() {
        let big = fit(&Place { x: 0, y: 0, w: 1900.0, h: 1000.0, full: false }, &[LAPTOP]).unwrap();
        assert_eq!((big.w, big.h), (1366.0, 728.0));
        let odd = fit(&Place { w: 200.0, h: f64::NAN, ..AT }, &[LAPTOP]).unwrap();
        assert_eq!((odd.w, odd.h), (480.0, 480.0));
    }
}
