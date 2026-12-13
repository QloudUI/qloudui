//! The theme's taskbar on the real screen (src/taskbar-window.tsx draws it). Its window spans the main screen's top or bottom edge
//! and is registered as an app bar, the same Windows feature its own taskbar and bars like it use, so maximised windows stop at
//! its edge instead of sliding under it. Windows takes the space back when the bar is hidden or the app closes.
//! The bar's page can open a few parts of Windows, by pressing the keys a person would, and see and bring forward the open apps
//! (src/open_apps.rs).

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{AppHandle, Manager, PhysicalPosition, PhysicalSize, WebviewUrl, WebviewWindowBuilder};

pub const LABEL: &str = "taskbar";
static REGISTERED: AtomicBool = AtomicBool::new(false);
/// Windows' own taskbar setting (auto-hide or not) from before the theme's bar went up, so it can be put back exactly.
static WIN_BAR: std::sync::Mutex<Option<u32>> = std::sync::Mutex::new(None);

/// The bar's strip of the main screen in physical px: `[left, top, right, bottom]`, `height` logical px tall at the top or bottom.
pub fn strip(screen: [i32; 4], top: bool, height: f64, scale: f64) -> [i32; 4] {
    let h = (height * scale).round() as i32;
    let [l, t, r, b] = screen;
    if top { [l, t, r, t + h] } else { [l, b - h, r, b] }
}

#[tauri::command]
pub async fn show_bar(app: AppHandle, top: bool, height: f64) -> Result<(), String> {
    if !height.is_finite() || !(24.0..=96.0).contains(&height) {
        return Err("the taskbar's height doesn't fit".into());
    }
    let m = app.primary_monitor().map_err(|e| e.to_string())?.ok_or("no screen found")?;
    let (p, s) = (m.position(), m.size());
    let want = strip([p.x, p.y, p.x + s.width as i32, p.y + s.height as i32], top, height, m.scale_factor());
    let w = match app.get_webview_window(LABEL) {
        Some(w) => { w.eval("location.reload()").map_err(|e| e.to_string())?; w }
        None => WebviewWindowBuilder::new(&app, LABEL, WebviewUrl::App("index.html".into()))
            .title("QloudUI taskbar")
            .transparent(true)
            .decorations(false)
            .shadow(false)
            .always_on_top(true)
            .skip_taskbar(true)
            .resizable(false)
            .focused(false)
            .visible(false)
            .additional_browser_args(crate::dock::BROWSER_ARGS)
            .build()
            .map_err(|e| e.to_string())?,
    };
    let got = reserve(&w, top, want)?;
    let up = w.set_position(PhysicalPosition::new(got[0], got[1]))
        .and_then(|_| w.set_size(PhysicalSize::new((got[2] - got[0]).max(1) as u32, (got[3] - got[1]).max(1) as u32)))
        .and_then(|_| w.show());
    if up.is_ok() {
        windows_bar(true); // the theme's bar takes over: Windows' own one hides itself until pointed at
        // Windows moves the work area a moment after the strip is reserved, and pushes every window out of it, this bar too
        // (measured on a 1920x1080 screen at 150%: about 270 ms, the bar then sat one bar height too low). Put it back after.
        // ponytail: fixed delays; listen for ABN_POSCHANGED from the app bar if a slow PC ever needs longer than 2 s
        let (w, at) = (w.clone(), PhysicalPosition::new(got[0], got[1]));
        std::thread::spawn(move || for ms in [400u64, 1000, 2000] {
            std::thread::sleep(std::time::Duration::from_millis(ms));
            let _ = w.set_position(at);
        });
    }
    up.map_err(|e| {
        release(&w); // no bar, so no empty strip either
        let _ = w.hide();
        e.to_string()
    })
}

/// Before the app closes: gives Windows the bar's strip back, so no empty band stays at the screen's edge.
pub fn close(app: &AppHandle) {
    if let Some(w) = app.get_webview_window(LABEL) {
        release(&w);
    }
    windows_bar(false);
}

/// Takes the bar away, for "Put my old look back" or a theme with no taskbar, and gives Windows its space back.
#[tauri::command]
pub fn hide_bar(app: AppHandle) -> Result<(), String> {
    windows_bar(false);
    let Some(w) = app.get_webview_window(LABEL) else { return Ok(()) };
    release(&w);
    let _ = w.eval("location.reload()"); // its theme is gone by now, so the page stops asking Windows which apps are open
    w.hide().map_err(|e| e.to_string())
}

/// The keys that open each part of Windows the bar has a button for: the Windows key, or it with A, S or N.
fn combo(key: &str) -> Option<&'static [u16]> {
    const WIN: u16 = 0x5B;
    match key {
        "start" => Some(&[WIN]),
        "tray" => Some(&[WIN, b'A' as u16]),
        "search" => Some(&[WIN, b'S' as u16]),
        "notifications" => Some(&[WIN, b'N' as u16]),
        _ => None,
    }
}

/// Opens Windows' own Start, Quick settings, Search or notifications, as its shortcut would, or its language settings.
#[tauri::command]
pub fn press_shell(key: String) -> Result<(), String> {
    if key == "language" {
        return crate::dock::open("ms-settings:regionlanguage");
    }
    keys(combo(&key).ok_or("no such button")?)
}

#[cfg(windows)]
fn bar_data(w: &tauri::WebviewWindow) -> Result<windows_sys::Win32::UI::Shell::APPBARDATA, String> {
    let hwnd = w.hwnd().map_err(|e| e.to_string())?;
    // SAFETY: APPBARDATA is plain data; all zeros is a valid start
    let mut d: windows_sys::Win32::UI::Shell::APPBARDATA = unsafe { std::mem::zeroed() };
    d.cbSize = std::mem::size_of_val(&d) as u32;
    d.hWnd = hwnd.0 as _;
    Ok(d)
}

/// Registers the window as an app bar on the edge and asks Windows for the strip; returns the strip Windows gave.
#[cfg(windows)]
fn reserve(w: &tauri::WebviewWindow, top: bool, want: [i32; 4]) -> Result<[i32; 4], String> {
    use windows_sys::Win32::UI::Shell::{SHAppBarMessage, ABE_BOTTOM, ABE_TOP, ABM_NEW, ABM_QUERYPOS, ABM_SETPOS};
    let mut d = bar_data(w)?;
    // SAFETY: d is a valid APPBARDATA for this window for every call below
    if !REGISTERED.load(Ordering::SeqCst) {
        if unsafe { SHAppBarMessage(ABM_NEW, &mut d) } == 0 {
            return Err("Windows didn't make room for the taskbar".into());
        }
        REGISTERED.store(true, Ordering::SeqCst);
    }
    let h = want[3] - want[1];
    d.uEdge = if top { ABE_TOP } else { ABE_BOTTOM };
    d.rc.left = want[0]; d.rc.top = want[1]; d.rc.right = want[2]; d.rc.bottom = want[3];
    unsafe { SHAppBarMessage(ABM_QUERYPOS, &mut d) }; // Windows moves the strip clear of other bars, its own taskbar too
    // A top bar stays on the screen's top edge: Windows may still count a strip left behind by a copy of the app that was
    // closed without giving it back (an update, a crash) and would push the bar down by that much. Left and right keep
    // Windows' answer, so a Windows taskbar on the side still has its room.
    if top { d.rc.top = want[1]; d.rc.bottom = want[1] + h } else { d.rc.top = d.rc.bottom - h }
    unsafe { SHAppBarMessage(ABM_SETPOS, &mut d) };
    Ok([d.rc.left, d.rc.top, d.rc.right, d.rc.bottom])
}

/// Windows' own taskbar: `true` sets it to hide itself (the auto-hide switch in Windows' settings) and remembers how it was,
/// `false` puts back what it was. Nothing to put back, nothing happens, so a person's own auto-hide is never undone.
// ponytail: the old setting lives in memory only; if the app is killed, Windows' taskbar stays on auto-hide until switched back
#[cfg(windows)]
fn windows_bar(hide: bool) {
    use windows_sys::Win32::UI::Shell::{SHAppBarMessage, ABM_GETSTATE, ABM_SETSTATE, ABS_AUTOHIDE, APPBARDATA};
    use windows_sys::Win32::UI::WindowsAndMessaging::FindWindowW;
    let Ok(mut old) = WIN_BAR.lock() else { return };
    let class: Vec<u16> = "Shell_TrayWnd\0".encode_utf16().collect();
    // SAFETY: APPBARDATA is plain data; the class name is a valid null-terminated UTF-16 string
    let mut d: APPBARDATA = unsafe { std::mem::zeroed() };
    d.cbSize = std::mem::size_of_val(&d) as u32;
    d.hWnd = unsafe { FindWindowW(class.as_ptr(), std::ptr::null()) };
    if hide {
        let was = old.get_or_insert_with(|| unsafe { SHAppBarMessage(ABM_GETSTATE, &mut d) } as u32);
        d.lParam = (*was | ABS_AUTOHIDE) as _;
    } else {
        let Some(was) = old.take() else { return };
        d.lParam = was as _;
    }
    unsafe { SHAppBarMessage(ABM_SETSTATE, &mut d) };
}
#[cfg(not(windows))]
fn windows_bar(_: bool) {}

#[cfg(windows)]
fn release(w: &tauri::WebviewWindow) {
    use windows_sys::Win32::UI::Shell::{SHAppBarMessage, ABM_REMOVE};
    if REGISTERED.swap(false, Ordering::SeqCst) {
        if let Ok(mut d) = bar_data(w) {
            // SAFETY: d is a valid APPBARDATA for this window
            unsafe { SHAppBarMessage(ABM_REMOVE, &mut d) };
        }
    }
}

/// Presses the keys in order, then lets them go in reverse, as one input Windows can't split.
#[cfg(windows)]
fn keys(vks: &[u16]) -> Result<(), String> {
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_KEYUP};
    let key = |vk: u16, up: bool| INPUT { r#type: INPUT_KEYBOARD, Anonymous: INPUT_0 { ki: KEYBDINPUT { wVk: vk, wScan: 0, dwFlags: if up { KEYEVENTF_KEYUP } else { 0 }, time: 0, dwExtraInfo: 0 } } };
    let all: Vec<INPUT> = vks.iter().map(|&k| key(k, false)).chain(vks.iter().rev().map(|&k| key(k, true))).collect();
    // SAFETY: the slice is valid for its length and INPUT's size is the one Windows expects
    let sent = unsafe { SendInput(all.len() as u32, all.as_ptr(), std::mem::size_of::<INPUT>() as i32) };
    if sent as usize == all.len() { Ok(()) } else { Err("Windows didn't take the key press".into()) }
}

#[cfg(not(windows))]
fn reserve(_: &tauri::WebviewWindow, _: bool, want: [i32; 4]) -> Result<[i32; 4], String> { Ok(want) }
#[cfg(not(windows))]
fn release(_: &tauri::WebviewWindow) {}
#[cfg(not(windows))]
fn keys(_: &[u16]) -> Result<(), String> { Err("the taskbar's buttons work on Windows only".into()) }

#[cfg(test)]
mod tests {
    use super::strip;

    #[test]
    fn the_strip_sits_on_the_chosen_edge_at_the_screens_scale() {
        assert_eq!(strip([0, 0, 1920, 1080], true, 40.0, 1.0), [0, 0, 1920, 40]);
        assert_eq!(strip([0, 0, 2880, 1620], false, 40.0, 1.5), [0, 1560, 2880, 1620]);
    }

    #[test]
    fn each_button_presses_windows_own_shortcut_and_nothing_else() {
        assert_eq!(super::combo("start"), Some(&[0x5B][..]));
        assert_eq!(super::combo("tray"), Some(&[0x5B, 0x41][..]));
        assert_eq!(super::combo("search"), Some(&[0x5B, 0x53][..]));
        assert_eq!(super::combo("notifications"), Some(&[0x5B, 0x4E][..]));
        assert_eq!(super::combo("language"), None); // Win + Space would change the keyboard at once, so this one opens Settings
        assert!(super::press_shell("delete".into()).is_err());
    }
}
