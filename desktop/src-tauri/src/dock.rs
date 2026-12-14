//! The dock, the helper's first part of its own (docs/plans/native-apply.md, order of work, step 2).
//! A small see-through window that stays on top, drawn by the app's own page (src/dock-window.tsx) where the theme puts the
//! dock, inside the part of the main screen the Windows taskbar leaves free. It shows while QloudUI runs.
//! The dock window can do one thing: open a pinned app, picked by its place in the list the main window handed over on Apply.
//! Pins from a theme file someone else made never get here: imports leave them out (src/import-review.ts, src/apply-here.tsx).

use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tauri::{AppHandle, LogicalPosition, LogicalSize, Manager, State, WebviewUrl, WebviewWindowBuilder};

pub const LABEL: &str = "dock";

/// The pinned apps the dock may open, in dock order.
pub struct Pins(pub Mutex<Vec<String>>);

/// Where each part takes the pointer, in physical px, by window label: for the dock, the dock and the room its icons grow into.
/// Everywhere else in its window, clicks go through to what's underneath.
pub struct Hot(pub Mutex<std::collections::HashMap<String, [f64; 4]>>);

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

/// A full path like C:\Apps\notes.exe to an .exe or .lnk file: the theme rules already checked more, this is the last guard.
pub fn pin_ok(p: &str) -> bool {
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
pub async fn show_dock(app: AppHandle, pins: State<'_, Pins>, hot: State<'_, Hot>, list: Vec<String>, place: Place, inside: Place) -> Result<(), String> {
    if list.len() > 24 || !list.iter().all(|p| pin_ok(p)) {
        return Err("a pinned app isn't a full path to an .exe or .lnk file".into());
    }
    *pins.0.lock().map_err(|e| e.to_string())? = list;
    put(&app, &hot, LABEL, place, Some(inside), true)
}

/// Takes the dock away, for "Put my old look back".
#[tauri::command]
pub fn hide_dock(app: AppHandle, pins: State<Pins>, hot: State<Hot>) -> Result<(), String> {
    pins.0.lock().map_err(|e| e.to_string())?.clear();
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
    crate::desk::part_up(label, false);
    hot.0.lock().map_err(|e| e.to_string())?.remove(label);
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

/// Windows sends every click on a see-through web window to that window, so a watcher lets the pointer through
/// wherever the part isn't. Leaving, it tells the page, which gets no more pointer events once clicks go through.
fn watch(app: AppHandle, label: String, taking: bool) {
    std::thread::spawn(move || {
        let mut taking = taking;
        loop {
            std::thread::sleep(std::time::Duration::from_millis(30));
            let Some(w) = app.get_webview_window(&label) else { return };
            let spot = app.state::<Hot>().0.lock().ok().and_then(|h| h.get(&label).copied());
            let over = spot.is_some_and(|[x, y, wd, ht]| pointer(&app).is_some_and(|(px, py)| px >= x && px < x + wd && py >= y && py < y + ht));
            if over != taking {
                taking = over;
                if !over {
                    let _ = w.eval(LEFT);
                } else if label == LABEL {
                    crate::open_apps::note_front();
                }
                let _ = w.set_ignore_cursor_events(!over);
            }
        }
    });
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

#[cfg(not(windows))]
pub(crate) fn icon_px(_: &str, _: i32) -> Result<Vec<u8>, String> { Err("app icons are read on Windows only".into()) }

/// A click on the pinned app in place `i` of the dock: its window if it's open, or the app starts, as a double-click in Explorer would.
#[tauri::command]
pub fn launch_pin(app: AppHandle, pins: State<Pins>, i: usize) -> Result<(), String> {
    let path = pins.0.lock().map_err(|e| e.to_string())?.get(i).cloned().ok_or("no app pinned there")?;
    if !pin_ok(&path) || !std::path::Path::new(&path).is_file() {
        return Err(format!("{path} isn't on this computer"));
    }
    if crate::open_apps::show_pinned(&app, &path) {
        return Ok(());
    }
    open(&path)
}

#[cfg(windows)]
pub(crate) fn open(path: &str) -> Result<(), String> {
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};
    let wide = |s: &str| s.encode_utf16().chain(Some(0)).collect::<Vec<u16>>();
    let (verb, file) = (wide("open"), wide(path));
    // SAFETY: both strings end in a 0 and outlive the call; the other arguments may be null
    let r = unsafe { ShellExecuteW(std::ptr::null_mut(), verb.as_ptr(), file.as_ptr(), std::ptr::null(), std::ptr::null(), SW_SHOWNORMAL) };
    // ShellExecute returns a number above 32 when it worked
    if r as isize > 32 { Ok(()) } else { Err(format!("Windows couldn't open {path}")) }
}

#[cfg(not(windows))]
pub(crate) fn open(_: &str) -> Result<(), String> {
    Err("opening apps from the dock works on Windows only".into())
}

#[cfg(test)]
mod tests {
    #[test]
    fn every_window_has_the_same_browser_settings() {
        let conf: serde_json::Value = serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        assert_eq!(conf["app"]["windows"][0]["additionalBrowserArgs"], super::BROWSER_ARGS);
    }

    use super::pin_ok;

    #[test]
    fn only_full_paths_to_apps_and_shortcuts() {
        for p in [r"C:\Windows\notepad.exe", r"D:\Apps\Notes.LNK", r"C:\Program Files\App\app.exe"] {
            assert!(pin_ok(p), "{p}");
        }
        for p in ["notepad.exe", r"C:notes.exe", r"C:\Windows\run.bat", r"C:\a\..\b.exe", "C:\\x\u{7}.exe", r"\\server\share\a.exe", r"C:\a.exe:stream", r"C:\.exe"] {
            assert!(!pin_ok(p), "{p}");
        }
    }
}
