//! The dock, the helper's first part of its own (docs/plans/native-apply.md, order of work, step 2).
//! A small see-through window that stays on top, drawn by the app's own page (src/dock-window.tsx) where the theme puts the
//! dock, inside the part of the main screen the Windows taskbar leaves free. It shows while QloudUI runs.
//! The dock window can do one thing: open a pinned app, picked by its place in the list the main window handed over on Apply.
//! Pins from a theme file someone else made never get here: imports leave them out (src/import-review.ts, src/apply-here.tsx).

use serde::{Deserialize, Serialize};
use std::sync::atomic::{AtomicBool, AtomicU8, Ordering};
use std::sync::Mutex;
use tauri::{AppHandle, LogicalPosition, LogicalSize, Manager, State, WebviewUrl, WebviewWindowBuilder};

pub const LABEL: &str = "dock";

/// The pinned apps the dock may open, in dock order.
pub struct Pins(pub Mutex<Vec<String>>);

/// Where each part takes the pointer, in physical px, by window label: for the dock, the dock and the room its icons grow into.
/// Everywhere else in its window, clicks go through to what's underneath.
pub struct Hot(pub Mutex<std::collections::HashMap<String, [f64; 4]>>);

/// `Hot`'s key for the thin strip at the screen edge the dock lives on: it calls the dock back while the dock is slid away.
const EDGE: &str = "dock-edge";
/// What the dock's page says of itself (dock_away): 0 it never slides away, 1 it's in view but may, 2 it has slid away. While slid
/// away only the edge strip takes the pointer, so every other click goes to the app under the dock.
static AWAY: AtomicU8 = AtomicU8::new(0);
/// Whether the window in front reaches the dock, as last seen (watch_front).
static COVERED: AtomicBool = AtomicBool::new(false);

/// Where the dock window goes, in logical px, measured from the work area's top left corner.
/// For `hot`, measured from the window's own top left corner.
#[derive(Deserialize, Clone, Copy)]
pub struct Place {
    pub(crate) x: f64,
    pub(crate) y: f64,
    pub(crate) w: f64,
    pub(crate) h: f64,
}

#[derive(Serialize)]
pub struct Area {
    w: f64,
    h: f64,
    /// The whole screen, and how far down it the work area starts: the picture on the Apply page draws the strips around it.
    sw: f64,
    sh: f64,
    top: f64,
}

/// A full path to an app the dock may open: on Windows like C:\Apps\notes.exe to an .exe or .lnk file, on a Mac to an .app bundle.
/// The theme rules already checked more, this is the last guard.
pub fn pin_ok(p: &str) -> bool {
    if cfg!(target_os = "macos") { mac_pin_ok(p) } else { win_pin_ok(p) }
}

fn win_pin_ok(p: &str) -> bool {
    let b = p.as_bytes();
    let lower = p.to_ascii_lowercase();
    b.len() >= 4
        && b[0].is_ascii_alphabetic()
        && b[1] == b':'
        && b[2] == b'\\'
        && !p[3..].chars().any(|c| "<>\"|?*:".contains(c) || c <= '\u{1f}')
        && !p.split('\\').any(|s| s == "..")
        && (lower.ends_with(".exe") || lower.ends_with(".lnk"))
        && p.rsplit('\\').next().is_some_and(|name| name.len() > 4) // a name before the .exe
}

/// A Mac pin: an absolute path to an .app bundle, at most 260 characters, no "..", no control characters, and no .app folder
/// inside another (nothing inside an app is an app of its own). The same rule as PinnedApp in src/schema/theme.ts.
#[cfg_attr(not(any(target_os = "macos", test)), allow(dead_code))]
fn mac_pin_ok(p: &str) -> bool {
    let name = p.rsplit('/').next().unwrap_or("");
    p.starts_with('/')
        && p.chars().count() <= 260
        && !p.chars().any(|c| c <= '\u{1f}' || c == '\u{7f}')
        && !p.split('/').any(|s| s == "..")
        && name.len() > 4
        && name.to_ascii_lowercase().ends_with(".app")
        && !p[..p.len() - name.len()].split('/').any(|s| s.to_ascii_lowercase().ends_with(".app"))
}

fn main_screen(app: &AppHandle) -> Result<tauri::Monitor, String> {
    app.primary_monitor().map_err(|e| e.to_string())?.ok_or_else(|| "no screen found".to_string())
}

/// The main screen's work area (the screen less the Windows taskbar), in logical px.
#[tauri::command]
pub fn work_area(app: AppHandle) -> Result<Area, String> {
    let m = main_screen(&app)?;
    let k = m.scale_factor();
    let (a, s) = (m.work_area().size.to_logical::<f64>(k), m.size().to_logical::<f64>(k));
    Ok(Area { w: a.width, h: a.height, sw: s.width, sh: s.height, top: f64::from(m.work_area().position.y - m.position().y) / k })
}

/// Shows the dock, or moves it and draws it again when it's already up. The page reads the theme it draws from the app's own storage.
/// The browser settings of every window: wry's own three, plus a WebView2 158 feature that breaks the colour pop-up's eyedropper
/// (MicrosoftEdge/WebView2Feedback#5810 and #5825; Microsoft says 159 fixes it). Windows must all share one set, so the main
/// window's additionalBrowserArgs in tauri.conf.json is the same string (a test checks).
pub const BROWSER_ARGS: &str = "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,msWebView2EnableMinimalWindow";

// async: on Windows, making a window inside a plain command can deadlock (tauri's WebviewWindowBuilder::build says so)
#[tauri::command]
pub async fn show_dock(app: AppHandle, pins: State<'_, Pins>, hot: State<'_, Hot>, list: Vec<String>, place: Place, inside: Place, edge: Place) -> Result<(), String> {
    if list.len() > 24 || !list.iter().all(|p| pin_ok(p)) {
        return Err("a pinned app isn't a full path to an app".into());
    }
    let ok = |n: f64, lo: f64| n.is_finite() && (lo..=10000.0).contains(&n);
    if !(ok(edge.x, -10000.0) && ok(edge.y, -10000.0) && ok(edge.w, 1.0) && ok(edge.h, 1.0)) {
        return Err("the dock's edge doesn't fit on the screen".into());
    }
    *pins.0.lock().map_err(|e| e.to_string())? = list;
    let m = main_screen(&app)?;
    let (s, corner) = (m.scale_factor(), m.work_area().position.to_logical::<f64>(m.scale_factor()));
    hot.0.lock().map_err(|e| e.to_string())?.insert(EDGE.to_string(), [(corner.x + edge.x) * s, (corner.y + edge.y) * s, edge.w * s, edge.h * s]);
    put(&app, &hot, LABEL, place, Some(inside), true)?;
    crate::taskbar::dock_up(true); // on a Mac, Apple's Dock hides while this one is up (taskbar.rs)
    Ok(())
}

/// Before the dock is measured and put up: on a Mac, Apple's Dock hides first and this waits (2 seconds at most) until macOS gives its
/// room back, or QloudUI's dock would stand above an empty strip. Nothing to do on Windows.
#[tauri::command]
pub async fn dock_room(app: AppHandle) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        crate::taskbar::dock_up_now();
        let t = std::time::Instant::now();
        while t.elapsed().as_secs() < 2 {
            let m = main_screen(&app)?;
            let (a, left) = (m.work_area(), |n: i32, k: u32| n + k as i32);
            let gap = (left(m.position().y, m.size().height) - left(a.position.y, a.size.height)).max(m.size().width as i32 - a.size.width as i32);
            if f64::from(gap) < 12.0 * m.scale_factor() {
                break; // a hidden Dock keeps a few points at its edge at most
            }
            std::thread::sleep(std::time::Duration::from_millis(50));
        }
    }
    let _ = app;
    Ok(())
}

/// On a Mac: Apple's own desktop widgets hide while the theme's are up, and show again after (mac_widgets.rs). Nothing to do on Windows.
#[tauri::command]
pub async fn apple_widgets(app: AppHandle, hide: bool) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    return crate::mac_widgets::set(&app, hide);
    #[cfg(not(target_os = "macos"))]
    { let _ = (app, hide); Ok(()) }
}

/// On a Mac, the name of the app whose window is drawn over the wallpaper (a live wallpaper player), so Apply can say the theme's
/// wallpaper is set but not in view. None when nothing covers it, and everywhere else.
#[tauri::command]
pub async fn wallpaper_cover(app: AppHandle) -> Result<Option<String>, String> {
    #[cfg(target_os = "macos")]
    {
        let m = main_screen(&app)?;
        let (k, s) = (m.scale_factor(), m.size());
        Ok(crate::mac_apps::cover(&crate::mac_apps::windows(), (f64::from(s.width) / k, f64::from(s.height) / k)))
    }
    #[cfg(not(target_os = "macos"))]
    { let _ = app; Ok(None) }
}

/// The dock's page tells where it stands: 0 it never slides away, 1 in view, 2 slid away (see AWAY).
#[tauri::command]
pub fn dock_away(state: u8) {
    AWAY.store(state.min(2), Ordering::SeqCst);
}

/// Whether the window in front reaches the dock now: a freshly loaded dock page asks, then hears the changes (watch_front).
#[tauri::command]
pub fn dock_front() -> bool {
    COVERED.load(Ordering::SeqCst)
}

/// Takes the dock away, for "Put my old look back".
#[tauri::command]
pub fn hide_dock(app: AppHandle, pins: State<Pins>, hot: State<Hot>) -> Result<(), String> {
    pins.0.lock().map_err(|e| e.to_string())?.clear();
    crate::taskbar::dock_up(false); // Apple's Dock comes back, unless the bar still wants it hidden
    take(&app, &hot, LABEL)
}

/// The other parts the app draws on the screen, each in its own window: the island stays on top; the desk (clock and widgets)
/// sits under every window and takes the pointer only over a music widget. Both may only read what's playing and the volume,
/// and press the music buttons (capabilities/parts.json).
const PARTS: [&str; 2] = ["island", "desk"];

#[tauri::command]
pub async fn show_part(app: AppHandle, hot: State<'_, Hot>, part: String, place: Place, inside: Option<Place>) -> Result<(), String> {
    let label = PARTS.iter().find(|p| **p == part).ok_or("no such part")?;
    put(&app, &hot, label, place, inside, *label != "desk")
}

#[tauri::command]
pub fn hide_part(app: AppHandle, hot: State<Hot>, part: String) -> Result<(), String> {
    let label = PARTS.iter().find(|p| **p == part).ok_or("no such part")?;
    take(&app, &hot, label)
}

/// Puts a part's see-through window where the page asked, in logical px from the work area's corner. `inside` is where in it
/// the part takes the pointer; with none, every click goes through to what's underneath.
pub(crate) fn put(app: &AppHandle, hot: &State<Hot>, label: &str, place: Place, inside: Option<Place>, on_top: bool) -> Result<(), String> {
    let ok = |n: f64, lo: f64| n.is_finite() && (lo..=10000.0).contains(&n);
    if !Some(place).iter().chain(inside.iter()).all(|p| ok(p.x, -10000.0) && ok(p.y, -10000.0) && ok(p.w, 1.0) && ok(p.h, 1.0)) {
        return Err(format!("the {label} doesn't fit on the screen"));
    }
    let m = main_screen(app)?;
    let s = m.scale_factor();
    let corner = m.work_area().position.to_logical::<f64>(s);
    let at = LogicalPosition::new(corner.x + place.x, corner.y + place.y);
    let size = LogicalSize::new(place.w, place.h);
    let area = inside.map(|i| [(at.x + i.x) * s, (at.y + i.y) * s, i.w * s, i.h * s]);
    let mut spots = hot.0.lock().map_err(|e| e.to_string())?;
    match area {
        Some(a) => spots.insert(label.to_string(), a),
        None => spots.remove(label),
    };
    drop(spots);
    if let Some(w) = app.get_webview_window(label) {
        // the window stays between applies (Put my old look back only hides it), so a quick re-apply never races a closing window
        w.set_size(size).map_err(|e| e.to_string())?;
        w.set_position(at).map_err(|e| e.to_string())?;
        w.eval("location.reload()").map_err(|e| e.to_string())?;
        w.show().map_err(|e| e.to_string())?;
        if !on_top { to_bottom(&w) }
        crate::desk::part_up(label, true);
        return Ok(());
    }
    let b = WebviewWindowBuilder::new(app, label, WebviewUrl::App("index.html".into()))
        .title(format!("QloudUI {label}"))
        .transparent(true)
        .decorations(false)
        .shadow(false);
    // only the flag it needs: in tao, always_on_bottom (even set to false) turns always_on_top off again
    let b = if on_top { b.always_on_top(true) } else { b.always_on_bottom(true) };
    let w = b
        .skip_taskbar(true)
        .resizable(false)
        .focused(false)
        .additional_browser_args(BROWSER_ARGS)
        .inner_size(place.w, place.h)
        .position(at.x, at.y)
        .build()
        .map_err(|e| e.to_string())?;
    // until the watcher's first look, clicks go through wherever the part takes no pointer (the desk: everywhere)
    w.set_ignore_cursor_events(inside.is_none()).map_err(|e| e.to_string())?;
    watch(app.clone(), label.to_string(), inside.is_some()); // after build: the window must exist for the watcher to find it
    if !on_top { to_bottom(&w) }
    crate::desk::part_up(label, true);
    Ok(())
}

/// A desk part (the clock, widgets) goes under every window. The always-on-bottom flag alone can lose to the app's own window
/// showing at the same moment at start (seen once in two starts on a test PC), and setting the flag again does nothing in tao
/// when it hasn't changed, so the window is sent to the bottom now and again once start-up has settled.
// ponytail: fixed delays; hook the main window's focus event if a slow PC still shows the clock over the app
pub(crate) fn to_bottom(w: &tauri::WebviewWindow) {
    #[cfg(windows)]
    {
        let Ok(hwnd) = w.hwnd() else { return };
        let hwnd = hwnd.0 as isize;
        let down = move || {
            use windows_sys::Win32::UI::WindowsAndMessaging::{SetWindowPos, HWND_BOTTOM, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE};
            // SAFETY: the handle is this app's own window; a stale one makes the call fail, nothing more
            unsafe { SetWindowPos(hwnd as _, HWND_BOTTOM, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE) };
        };
        down();
        std::thread::spawn(move || for ms in [500u64, 1500] {
            std::thread::sleep(std::time::Duration::from_millis(ms));
            down();
        });
    }
    #[cfg(not(windows))]
    let _ = w;
}

fn take(app: &AppHandle, hot: &State<Hot>, label: &str) -> Result<(), String> {
    use tauri::Emitter;
    crate::desk::part_up(label, false);
    let _ = app.emit_to(label, "part-awake", false); // hidden, not reloaded: its page stops asking Windows things (src/part-awake.ts)
    let mut spots = hot.0.lock().map_err(|e| e.to_string())?;
    spots.remove(label);
    if label == LABEL {
        spots.remove(EDGE);
        AWAY.store(0, Ordering::SeqCst);
        COVERED.store(false, Ordering::SeqCst);
    }
    drop(spots);
    match app.get_webview_window(label) {
        Some(w) => w.hide().map_err(|e| e.to_string()),
        None => Ok(()),
    }
}

/// What the page hears when the pointer leaves a part: the dock listens for pointerleave on its stage (dock-magnify.ts), the
/// island's React handler for a pointerout that bubbles (React builds onPointerLeave from it). src/part-windows.test.tsx runs it.
const LEFT: &str = "{const s=document.querySelector('[data-stage]');s?.dispatchEvent(new PointerEvent('pointerleave'));s?.querySelectorAll('[data-part]').forEach(e=>e.dispatchEvent(new PointerEvent('pointerout',{bubbles:true})))}";

/// Where the pointer is, asked of Windows directly: Tauri's own way wakes the app's main thread, 33 times a second for every part.
#[cfg(windows)]
fn pointer(_: &AppHandle) -> Option<(f64, f64)> {
    let mut p = windows_sys::Win32::Foundation::POINT { x: 0, y: 0 };
    // SAFETY: `p` is a live local for the whole call
    (unsafe { windows_sys::Win32::UI::WindowsAndMessaging::GetCursorPos(&mut p) } != 0).then_some((p.x as f64, p.y as f64))
}
#[cfg(not(windows))]
fn pointer(app: &AppHandle) -> Option<(f64, f64)> {
    app.cursor_position().ok().map(|p| (p.x, p.y))
}

/// Whether the part's window is on the screen, asked of Windows directly, as `pointer` is.
#[cfg(windows)]
fn shown(w: &tauri::WebviewWindow) -> bool {
    // SAFETY: a plain question about this app's own window; one that's gone isn't visible
    w.hwnd().is_ok_and(|h| unsafe { windows_sys::Win32::UI::WindowsAndMessaging::IsWindowVisible(h.0 as _) } != 0)
}
#[cfg(not(windows))]
fn shown(_: &tauri::WebviewWindow) -> bool { true }

/// What the dock's page hears when the pointer touches the edge strip while the dock is slid away.
const TOUCHED: &str = "window.dispatchEvent(new CustomEvent('dock-edge'))";

/// Windows sends every click on a see-through web window to that window, so a watcher lets the pointer through
/// wherever the part isn't. Leaving, it tells the page, which gets no more pointer events once clicks go through.
fn watch(app: AppHandle, label: String, taking: bool) {
    std::thread::spawn(move || {
        let mut taking = taking;
        loop {
            std::thread::sleep(std::time::Duration::from_millis(30));
            let Some(w) = app.get_webview_window(&label) else { return };
            if !shown(&w) {
                std::thread::sleep(std::time::Duration::from_millis(250)); // put away: nothing to take, so it looks less often
                continue;
            }
            let (spot, edge) = app.state::<Hot>().0.lock().ok().map(|h| (h.get(&label).copied(), h.get(EDGE).copied().filter(|_| label == LABEL))).unwrap_or_default();
            let state = if label == LABEL { AWAY.load(Ordering::SeqCst) } else { 0 };
            let hit = |r: Option<[f64; 4]>| r.is_some_and(|[x, y, wd, ht]| pointer(&app).is_some_and(|(px, py)| px >= x && px < x + wd && py >= y && py < y + ht));
            // slid away, the dock's own place lets clicks through and only the strip at the edge takes the pointer
            let over = (state < 2 && hit(spot)) || (state > 0 && hit(edge));
            if over != taking {
                taking = over;
                if !over {
                    let _ = w.eval(LEFT);
                } else if label == LABEL {
                    crate::open_apps::note_front();
                    if state == 2 {
                        let _ = w.eval(TOUCHED);
                    }
                }
                let _ = w.set_ignore_cursor_events(!over);
            }
        }
    });
}

/// A window reaches the dock when their boxes (both in physical px) share some of the screen.
#[cfg(any(windows, test))]
fn reaches(win: [i32; 4], dock: [f64; 4]) -> bool {
    f64::from(win[0]) < dock[0] + dock[2] && f64::from(win[2]) > dock[0] && f64::from(win[1]) < dock[1] + dock[3] && f64::from(win[3]) > dock[1]
}

/// Once a second, from the full-screen watcher (desk.rs): does the window in front reach the dock? The page is told only when that
/// changes. Windows' own windows (the desktop, Start, Alt + Tab, the taskbar) and the app's own parts say nothing: what was stays,
/// except the desktop itself, which is clear.
// ponytail: only the window in front counts, once a second; a window behind it that reaches the dock waits for its turn in front
#[cfg(windows)]
pub fn watch_front(app: &AppHandle) {
    use windows_sys::Win32::Foundation::RECT;
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetClassNameW, GetForegroundWindow, GetWindowRect, IsIconic};
    let Some(dock) = app.state::<Hot>().0.lock().ok().and_then(|h| h.get(LABEL).copied()) else { return };
    // SAFETY: every pointer is to a live local with its own size; a window that just closed makes the calls fail, nothing more
    let now = unsafe {
        let h = GetForegroundWindow();
        let mut r = RECT { left: 0, top: 0, right: 0, bottom: 0 };
        let mut class = [0u16; 64];
        if h.is_null() || GetWindowRect(h, &mut r) == 0 {
            return;
        }
        let ours = [crate::taskbar::LABEL, LABEL, "island", "desk"].into_iter().filter_map(|l| app.get_webview_window(l)?.hwnd().ok()).any(|w| w.0 as isize == h as isize);
        let n = GetClassNameW(h, class.as_mut_ptr(), class.len() as i32).max(0) as usize;
        match String::from_utf16_lossy(&class[..n]).as_str() {
            "Progman" | "WorkerW" => false,
            "Shell_TrayWnd" | "Shell_SecondaryTrayWnd" | "XamlExplorerHostIslandWindow" | "MultitaskingViewFrame" | "Windows.UI.Core.CoreWindow" => return,
            _ if ours => return,
            _ => IsIconic(h) == 0 && reaches([r.left, r.top, r.right, r.bottom], dock),
        }
    };
    if COVERED.swap(now, Ordering::SeqCst) != now {
        if let Some(w) = app.get_webview_window(LABEL) {
            let _ = w.eval(format!("window.dispatchEvent(new CustomEvent('dock-front',{{detail:{now}}}))"));
        }
    }
}
/// The icon of the app in place `i` of the dock, as Explorer shows it, `size` px square at most: 8 bytes of width and height
/// (u32, little-endian), then the pixels as straight RGBA. Only apps the main window handed over (as launch_pin); reading an icon
/// starts nothing, and runs off the main thread so a slow drive can't freeze the app.
#[tauri::command]
pub async fn pin_icon(pins: State<'_, Pins>, i: usize, size: u32) -> Result<tauri::ipc::Response, String> {
    let path = pins.0.lock().map_err(|e| e.to_string())?.get(i).cloned().ok_or("no app pinned there")?;
    read_icon(path, size).await
}

/// The same for the main window, by path: its previews draw the dock before Apply hands any apps over.
#[tauri::command]
pub async fn app_icon(path: String, size: u32) -> Result<tauri::ipc::Response, String> {
    read_icon(path, size).await
}

async fn read_icon(path: String, size: u32) -> Result<tauri::ipc::Response, String> {
    if !pin_ok(&path) || !(16..=256).contains(&size) {
        return Err("not an app the dock can show".into());
    }
    let px = tauri::async_runtime::spawn_blocking(move || icon_px(&path, size as i32)).await.map_err(|e| e.to_string())??;
    Ok(tauri::ipc::Response::new(px))
}

#[cfg(windows)]
pub(crate) fn icon_px(path: &str, size: i32) -> Result<Vec<u8>, String> {
    use windows::core::HSTRING;
    use windows::Win32::Foundation::{HWND, SIZE};
    use windows::Win32::Graphics::Gdi::{DeleteObject, GetDC, GetDIBits, GetObjectW, ReleaseDC, BITMAP, BITMAPINFO, BITMAPINFOHEADER, BI_RGB, DIB_RGB_COLORS};
    use windows::Win32::System::Com::{CoInitializeEx, COINIT_APARTMENTTHREADED};
    use windows::Win32::UI::Shell::{IShellItemImageFactory, SHCreateItemFromParsingName, SIIGBF_BIGGERSIZEOK, SIIGBF_ICONONLY};
    // SAFETY: COM is started on this thread first; every pointer handed to GDI points at a live local of the size it says
    unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED); // already started on this thread is fine
        let f: IShellItemImageFactory = SHCreateItemFromParsingName(&HSTRING::from(path), None).map_err(|e| e.to_string())?;
        let hb = f.GetImage(SIZE { cx: size, cy: size }, SIIGBF_ICONONLY | SIIGBF_BIGGERSIZEOK).map_err(|e| e.to_string())?;
        let mut bm = BITMAP::default();
        GetObjectW(windows::Win32::Graphics::Gdi::HGDIOBJ::from(hb), std::mem::size_of::<BITMAP>() as i32, Some(&mut bm as *mut BITMAP as *mut _));
        let (w, h) = (bm.bmWidth, bm.bmHeight);
        let mut info = BITMAPINFO {
            bmiHeader: BITMAPINFOHEADER { biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32, biWidth: w, biHeight: -h, biPlanes: 1, biBitCount: 32, biCompression: BI_RGB.0, ..Default::default() },
            ..Default::default()
        };
        let mut px = vec![0u8; (w.max(0) * h.max(0) * 4) as usize];
        let dc = GetDC(HWND::default());
        let lines = GetDIBits(dc, hb, 0, h as u32, Some(px.as_mut_ptr() as *mut _), &mut info, DIB_RGB_COLORS);
        ReleaseDC(HWND::default(), dc);
        let _ = DeleteObject(windows::Win32::Graphics::Gdi::HGDIOBJ::from(hb));
        if lines == 0 || px.is_empty() {
            return Err("Windows gave no icon".into());
        }
        let solid = px.chunks_exact(4).all(|p| p[3] == 0); // an icon without see-through parts comes with every alpha at 0
        for p in px.chunks_exact_mut(4) {
            let a = if solid { 255 } else { p[3] as u32 };
            let un = |c: u8| if a == 0 { 0 } else { ((c as u32 * 255 + a / 2) / a).min(255) as u8 }; // Windows gives premultiplied colour
            let (b, g, r) = (p[0], p[1], p[2]);
            p[0] = if solid { r } else { un(r) };
            p[1] = if solid { g } else { un(g) };
            p[2] = if solid { b } else { un(b) };
            p[3] = a as u8;
        }
        let mut out = Vec::with_capacity(8 + px.len());
        out.extend((w as u32).to_le_bytes());
        out.extend((h as u32).to_le_bytes());
        out.extend(px);
        Ok(out)
    }
}
#[cfg(all(test, windows))]
#[test]
fn reads_a_real_apps_icon_as_rgba() {
    let px = icon_px(r"C:\Windows\notepad.exe", 64).expect("notepad has an icon");
    let (w, h) = (u32::from_le_bytes(px[0..4].try_into().unwrap()), u32::from_le_bytes(px[4..8].try_into().unwrap()));
    assert!(w >= 32 && h >= 32 && px.len() == 8 + (w * h * 4) as usize);
    assert!(px[8..].chunks_exact(4).any(|p| p[3] > 200), "some pixels are solid");
    assert!(px[8..].chunks_exact(4).any(|p| p[3] < 20), "the corners are see-through");
}

#[cfg(target_os = "macos")]
pub(crate) fn icon_px(path: &str, size: i32) -> Result<Vec<u8>, String> { crate::mac_apps::icon_px(path, size) }
#[cfg(all(not(windows), not(target_os = "macos")))]
pub(crate) fn icon_px(_: &str, _: i32) -> Result<Vec<u8>, String> { Err("app icons are read on Windows and Mac only".into()) }

/// Whether the pin is still there: a file on Windows, an .app (a folder) on a Mac.
pub(crate) fn is_app(path: &str) -> bool {
    let p = std::path::Path::new(path);
    if cfg!(target_os = "macos") { p.is_dir() } else { p.is_file() }
}

/// A click on the pinned app in place `i` of the dock: its window if it's open, or the app starts, as a double-click in Explorer would.
/// Async, and the work on a thread of its own: Explorer and the app being started can take their time, never the window's thread's.
#[tauri::command]
pub async fn launch_pin(app: AppHandle, pins: State<'_, Pins>, i: usize) -> Result<(), String> {
    let path = pins.0.lock().map_err(|e| e.to_string())?.get(i).cloned().ok_or("no app pinned there")?;
    tauri::async_runtime::spawn_blocking(move || {
        if !pin_ok(&path) || !is_app(&path) {
            return Err(format!("{path} isn't on this computer"));
        }
        if crate::open_apps::show_pinned(&app, &path) {
            return Ok(());
        }
        open(&path)
    }).await.map_err(|e| e.to_string())?
}

#[cfg(windows)]
pub(crate) fn open(path: &str) -> Result<(), String> {
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};
    let wide = |s: &str| s.encode_utf16().chain(Some(0)).collect::<Vec<u16>>();
    let (verb, file) = (wide("open"), wide(path));
    // SAFETY: COM first, as ShellExecute asks (already started on this thread is fine); both strings end in a 0 and outlive the call,
    // and the other arguments may be null
    let _ = unsafe { windows::Win32::System::Com::CoInitializeEx(None, windows::Win32::System::Com::COINIT_APARTMENTTHREADED) };
    let r = unsafe { ShellExecuteW(std::ptr::null_mut(), verb.as_ptr(), file.as_ptr(), std::ptr::null(), std::ptr::null(), SW_SHOWNORMAL) };
    // ShellExecute returns a number above 32 when it worked
    if r as isize > 32 { Ok(()) } else { Err(format!("Windows couldn't open {path}")) }
}

#[cfg(target_os = "macos")]
pub(crate) fn open(path: &str) -> Result<(), String> { crate::mac_apps::open(path) }

#[cfg(all(not(windows), not(target_os = "macos")))]
pub(crate) fn open(_: &str) -> Result<(), String> {
    Err("opening apps from the dock works on Windows and Mac only".into())
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_window_has_the_same_browser_settings() {
        let conf: serde_json::Value = serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        assert_eq!(conf["app"]["windows"][0]["additionalBrowserArgs"], super::BROWSER_ARGS);
    }

    use super::{mac_pin_ok, reaches, win_pin_ok};

    #[test]
    fn a_window_reaches_the_dock_only_where_their_boxes_share_screen() {
        let dock = [500.0, 1000.0, 600.0, 80.0]; // x, y, w, h in physical px
        assert!(reaches([-11, -11, 1931, 1019 + 80], dock)); // maximised: over the dock's rows too
        assert!(!reaches([-11, -11, 1931, 1000], dock)); // ends exactly where the dock starts
        assert!(!reaches([0, 0, 500, 1080], dock)); // ends where the dock begins, on its left
        assert!(reaches([400, 900, 600, 1100], dock)); // a window dragged over a part of it
        assert!(!reaches([1100, 0, 1900, 1080], dock)); // beside it
    }

    #[test]
    fn only_full_paths_to_apps_and_shortcuts() {
        for p in [r"C:\Windows\notepad.exe", r"D:\Apps\Notes.LNK", r"C:\Program Files\App\app.exe"] {
            assert!(win_pin_ok(p), "{p}");
        }
        for p in ["notepad.exe", r"C:notes.exe", r"C:\Windows\run.bat", r"C:\a\..\b.exe", "C:\\x\u{7}.exe", r"\\server\share\a.exe", r"C:\a.exe:stream", r"C:\.exe"] {
            assert!(!win_pin_ok(p), "{p}");
        }
    }

    #[test]
    fn only_absolute_paths_to_app_bundles_on_a_mac() {
        for p in ["/Applications/Safari.app", "/System/Applications/Utilities/Terminal.app", "/Users/me/Applications/My App 2.APP", "/Applications/Adobe/Illustrator.app"] {
            assert!(mac_pin_ok(p), "{p}");
        }
        let long = format!("/Applications/{}.app", "a".repeat(250));
        for p in ["", "Safari.app", "Applications/Safari.app", "/Applications/Safari", "/Applications/Safari.app/", "/Applications/.app", "/Applications/../tmp/x.app", "/Applications/x\u{7}.app", "/Applications/x\n.app", "/Applications/Safari.app/Contents/MacOS/Safari", "/Applications/A.app/Contents/Helper.app", "/Applications/run.command", r"C:\Windows\notepad.exe", &long] {
            assert!(!mac_pin_ok(p), "{p}");
        }
    }
}
