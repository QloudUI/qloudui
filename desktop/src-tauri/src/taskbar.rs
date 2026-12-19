//! The theme's taskbar on the real screen (src/taskbar-window.tsx draws it). Its window spans the main screen's top or bottom edge,
//! or, when a taskbar look stands the bar up, the full height of its left edge. It is registered as an app bar, the same Windows
//! feature its own taskbar and bars like it use, so maximised windows stop at its edge instead of sliding under it. Windows takes
//! the space back when the bar is hidden or the app closes.
//! The bar's page can open a few parts of Windows, by pressing the keys a person would, and see and bring forward the open apps
//! (src/open_apps.rs).

use std::sync::atomic::{AtomicBool, AtomicIsize, Ordering};
use tauri::{AppHandle, Manager, PhysicalPosition, PhysicalSize, WebviewUrl, WebviewWindowBuilder};

pub const LABEL: &str = "taskbar";
static REGISTERED: AtomicBool = AtomicBool::new(false);
/// The bar's window while it's registered, for `give_back`, which can't ask Tauri for it.
static BAR: AtomicIsize = AtomicIsize::new(0);
/// The screens changed (another resolution, scale or monitor) or Explorer started again: the parts are put up again on the next
/// quiet second (desk::watch_full_screen tells the main window, which runs the same steps as at start, src/main.tsx).
pub static RELAY: AtomicBool = AtomicBool::new(false);
/// The uninstaller starts the app with this (windows/hooks.nsh): a running copy quits, and the app itself only gives the OS shell back and ends.
pub const RESTORE: &str = "--restore-shell";
/// Where that setting is kept while the bar is up.
static KEPT: std::sync::OnceLock<std::path::PathBuf> = std::sync::OnceLock::new();
/// The edge of the main screen the bar sits on: the theme's top or bottom, or the left when a taskbar look asks for it.
#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Side { Bottom, Top, Left }
/// Where the bar belongs while it's up: its corner in physical px, and what it was measured for. `height` is its thickness: its
/// height on the top or bottom edge, its width on the left one.
#[derive(Clone, Copy, PartialEq, Debug)]
struct Spot { at: (i32, i32), screen: Screen, side: Side, height: f64 }
/// The main screen: `[left, top, right, bottom]` in physical px, and its scale.
type Screen = ([i32; 4], f64);
static SPOT: std::sync::Mutex<Option<Spot>> = std::sync::Mutex::new(None);
/// Windows' own taskbar setting (auto-hide or not) from before the theme's bar went up, so it can be put back exactly.
static WIN_BAR: std::sync::Mutex<Option<u32>> = std::sync::Mutex::new(None);

/// The bar's strip of the main screen in physical px: `[left, top, right, bottom]`, `height` logical px thick: tall at the top or
/// bottom, wide (and the screen's full height) on the left.
pub fn strip(screen: [i32; 4], side: Side, height: f64, scale: f64) -> [i32; 4] {
    let h = (height * scale).round() as i32;
    let [l, t, r, b] = screen;
    match side { Side::Top => [l, t, r, t + h], Side::Bottom => [l, b - h, r, b], Side::Left => [l, t, l + h, b] }
}

/// Where the bar is, for the previews beside its icons: its edge, its strip and the screen (both `[left, top, right, bottom]` in
/// physical px) and the screen's scale. None while no bar is up.
pub fn edge() -> Option<(Side, [i32; 4], [i32; 4], f64)> {
    let s = SPOT.lock().ok().and_then(|s| *s)?;
    Some((s.side, strip(s.screen.0, s.side, s.height, s.screen.1), s.screen.0, s.screen.1))
}

#[tauri::command]
pub async fn show_bar(app: AppHandle, top: bool, height: f64, left: Option<bool>) -> Result<(), String> {
    if !height.is_finite() || !(24.0..=96.0).contains(&height) {
        return Err("the taskbar's height doesn't fit".into());
    }
    // `left` is sent only when a taskbar look stands the bar up; left out, it's the top or bottom as always
    let side = if left == Some(true) { Side::Left } else if top { Side::Top } else { Side::Bottom };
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
    let up = lay(&app, &w, side, height).and_then(|_| w.show().map_err(|e| e.to_string()));
    if up.is_ok() {
        crate::desk::part_up(LABEL, true);
        windows_bar(true); // the theme's bar takes over: Windows' own one hides itself until pointed at
    }
    up.inspect_err(|_| {
        release(&w); // no bar, so no empty strip either
        crate::desk::part_up(LABEL, false);
        let _ = w.hide();
    })
}

fn screen(app: &AppHandle) -> Result<Screen, String> {
    let m = app.primary_monitor().map_err(|e| e.to_string())?.ok_or("no screen found")?;
    let (p, s) = (m.position(), m.size());
    Ok(([p.x, p.y, p.x + s.width as i32, p.y + s.height as i32], m.scale_factor()))
}

/// Reserves the bar's strip of the main screen and puts the bar in it.
fn lay(app: &AppHandle, w: &tauri::WebviewWindow, side: Side, height: f64) -> Result<(), String> {
    let on = screen(app)?;
    if let Ok(mut s) = SPOT.lock() { *s = None } // a move while Windows makes room must not start this again
    let got = reserve(w, side, strip(on.0, side, height, on.1))?;
    if let Ok(mut s) = SPOT.lock() { *s = Some(Spot { at: (got[0], got[1]), screen: on, side, height }) }
    w.set_position(PhysicalPosition::new(got[0], got[1]))
        .and_then(|_| w.set_size(PhysicalSize::new((got[2] - got[0]).max(1) as u32, (got[3] - got[1]).max(1) as u32)))
        .map_err(|e| e.to_string())
}

/// At start: if the app was killed while the bar was up, Windows' own taskbar is still set to hide. Puts it back as it was; a theme
/// with a bar hides it again a moment later (restoreBar, src/main.tsx).
#[cfg(not(target_os = "macos"))]
pub fn recover(app: &AppHandle) {
    let Ok(d) = app.path().app_local_data_dir() else { return };
    KEPT.get_or_init(|| d.join("windows-taskbar.txt"));
    let Some(was) = read_kept() else { return };
    if let Ok(mut old) = WIN_BAR.lock() { *old = Some(was) }
    windows_bar(false);
}

/// Windows' taskbar setting from before the bar went up, as the KEPT file holds it while the bar is up.
#[cfg(not(target_os = "macos"))]
fn read_kept() -> Option<u32> {
    std::fs::read_to_string(KEPT.get()?).ok()?.trim().parse().ok()
}

/// The app is going down with a panic. Release builds then abort (Cargo.toml), past every goodbye, so the OS shell is given back
/// here first: Windows' taskbar and its auto-hide setting, or on a Mac the Dock, menu bar and widgets, as they were before.
pub fn on_panic() {
    let before = std::panic::take_hook();
    std::panic::set_hook(Box::new(move |info| {
        give_back();
        before(info);
    }));
}

/// On a Mac, for the panic hook: the Dock and menu bar as they were (from memory, or else the KEPT file) and Apple's widgets. No lock
/// is waited on, as the panic may hold one.
#[cfg(target_os = "macos")]
fn give_back() {
    let was = MAC_WAS.try_lock().ok().and_then(|w| *w).or_else(|| KEPT.get().and_then(|p| std::fs::read_to_string(p).ok()).and_then(|s| parse_was(&s)));
    if let Some(w) = was && put_back(w) && let Some(p) = KEPT.get() { let _ = std::fs::remove_file(p); }
    crate::mac_widgets::restore_kept();
}

/// At start, on a Mac: if the app was killed while the bar was up, the Dock and menu bar are still set to hide. Puts them back.
#[cfg(target_os = "macos")]
pub fn recover(app: &AppHandle) {
    crate::mac_widgets::restore(app);
    let Ok(d) = app.path().app_local_data_dir() else { return };
    let p = KEPT.get_or_init(|| d.join("mac-dock.txt"));
    let Some(was) = std::fs::read_to_string(p).ok().and_then(|s| parse_was(&s)) else { return };
    if put_back(was) { let _ = std::fs::remove_file(p); }
}

/// The bar was moved. Windows does that whenever the work area changes: it pushes every window out of the strip, this bar too, about
/// 270 ms after it's reserved and again whenever its own taskbar hides or comes back. The bar then sat one bar height too low, over
/// the app's window. So it goes straight back; its own move ends here, because it's then where it belongs. When the screen itself
/// changed (another monitor, size or scale), its old place means nothing and it's measured again.
pub fn moved(app: &AppHandle, to: PhysicalPosition<i32>) {
    let spot = SPOT.lock().ok().and_then(|s| *s);
    let (Some(spot), Some(w), Ok(now)) = (spot, app.get_webview_window(LABEL), screen(app)) else { return };
    match homeward(spot, (to.x, to.y), now) {
        Home::There => {}
        Home::Back => { let _ = w.set_position(PhysicalPosition::new(spot.at.0, spot.at.1)); }
        Home::Measure => { let _ = lay(app, &w, spot.side, spot.height); }
    }
}

#[derive(PartialEq, Debug)]
enum Home { There, Back, Measure }
fn homeward(spot: Spot, to: (i32, i32), now: Screen) -> Home {
    if spot.screen != now { Home::Measure } else if spot.at == to { Home::There } else { Home::Back }
}

/// Before the app closes: gives Windows the bar's strip back, so no empty band stays at the screen's edge.
pub fn close(app: &AppHandle) {
    if let Some(w) = app.get_webview_window(LABEL) {
        release(&w);
    }
    windows_bar(false);
    #[cfg(target_os = "macos")]
    {
        crate::mac_widgets::restore(app);
        DOCK_UP.store(false, Ordering::SeqCst);
        mac_run(); // the app is ending: this one waits, so the Dock and menu bar are back before it's gone
    }
}

/// Takes the bar away, for "Put my old look back" or a theme with no taskbar, and gives Windows its space back.
/// Async: giving Windows its taskbar back waits on Explorer, never on the window's thread.
#[tauri::command]
pub async fn hide_bar(app: AppHandle) -> Result<(), String> {
    crate::desk::part_up(LABEL, false);
    windows_bar(false);
    let Some(w) = app.get_webview_window(LABEL) else { return Ok(()) };
    release(&w);
    let _ = w.eval("location.reload()"); // its theme is gone by now, so the page stops asking Windows which apps are open
    w.hide().map_err(|e| e.to_string())
}

/// The keys that open each part of Windows the bar has a button for: the Windows key, or it with A, S or N, and Task Manager's own.
fn combo(key: &str) -> Option<&'static [u16]> {
    const WIN: u16 = 0x5B;
    match key {
        "start" => Some(&[WIN]),
        "tray" => Some(&[WIN, b'A' as u16]),
        "search" => Some(&[WIN, b'S' as u16]),
        "notifications" => Some(&[WIN, b'N' as u16]),
        "stats" => Some(&[0x11, 0x10, 0x1B]), // Ctrl + Shift + Esc: Task Manager, for the bar's readings
        _ => None,
    }
}

/// The address of each part of Windows that has no shortcut: Windows' own small Wi-Fi, Bluetooth and sound panels (what Quick
/// settings' arrows open), and for the rest its page in Settings. A fixed list: the bar's page names a button, never an address.
/// Language is here too, because Win + Space would change the keyboard at once.
fn address(key: &str) -> Option<&'static str> {
    match key {
        "wifi" => Some("ms-availablenetworks:"),
        "bluetooth" => Some("ms-actioncenter:controlcenter/bluetooth"),
        "volume" => Some("ms-actioncenter:controlcenter/volume"),
        "brightness" => Some("ms-settings:display"),
        "night-light" => Some("ms-settings:nightlight"),
        "focus" => Some("ms-settings:quiethours"),
        "battery" => Some("ms-settings:powersleep"),
        "language" => Some("ms-settings:regionlanguage"),
        _ => None,
    }
}

/// Opens the one part of Windows a button on the bar stands for.
/// Async, and Windows' part opened on a thread of its own: a busy Explorer never holds up a window's thread.
#[tauri::command]
pub async fn press_shell(app: AppHandle, key: String) -> Result<(), String> {
    if key == "start" && crate::launcher::press_start(&app) {
        return Ok(()); // the theme has a Start panel of its own
    }
    tauri::async_runtime::spawn_blocking(move || open_shell(key)).await.map_err(|e| e.to_string())?
}

fn open_shell(key: String) -> Result<(), String> {
    if key == "power" {
        // on its own thread: should Windows wait for the box to close, the bar and the app must not wait with it
        std::thread::spawn(power);
        return Ok(());
    }
    if let Some(at) = address(&key) {
        return crate::dock::open(at);
    }
    keys(combo(&key).ok_or("no such button")?)
}

/// Windows' own "Shut down Windows" box (Alt + F4 on the desktop). Nothing happens until you pick something in it and press OK.
#[cfg(windows)]
fn power() -> Result<(), String> {
    use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED};
    use windows::Win32::UI::Shell::{IShellDispatch, Shell};
    // SAFETY: COM is started on this thread first; already started is fine
    unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        let shell: IShellDispatch = CoCreateInstance(&Shell, None, CLSCTX_INPROC_SERVER).map_err(|e| e.to_string())?;
        shell.ShutdownWindows().map_err(|e| e.to_string())
    }
}
#[cfg(not(windows))]
fn power() -> Result<(), String> { Err("the taskbar's buttons work on Windows only".into()) }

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
fn reserve(w: &tauri::WebviewWindow, side: Side, want: [i32; 4]) -> Result<[i32; 4], String> {
    use windows_sys::Win32::UI::Shell::{SHAppBarMessage, ABE_BOTTOM, ABE_LEFT, ABE_TOP, ABM_NEW, ABM_QUERYPOS, ABM_SETPOS};
    let mut d = bar_data(w)?;
    // SAFETY: d is a valid APPBARDATA for this window for every call below
    if !REGISTERED.load(Ordering::SeqCst) {
        if unsafe { SHAppBarMessage(ABM_NEW, &mut d) } == 0 {
            return Err("Windows didn't make room for the taskbar".into());
        }
        BAR.store(d.hWnd as isize, Ordering::SeqCst);
        REGISTERED.store(true, Ordering::SeqCst);
    }
    let (h, wide) = (want[3] - want[1], want[2] - want[0]);
    d.uEdge = match side { Side::Top => ABE_TOP, Side::Bottom => ABE_BOTTOM, Side::Left => ABE_LEFT };
    d.rc.left = want[0]; d.rc.top = want[1]; d.rc.right = want[2]; d.rc.bottom = want[3];
    unsafe { SHAppBarMessage(ABM_QUERYPOS, &mut d) }; // Windows moves the strip clear of other bars, its own taskbar too
    // The bar stays on the screen's own edge, top or bottom. At the top, Windows may still count a strip left behind by a copy
    // of the app that was closed without giving it back (an update, a crash). At the bottom, Windows answers with the strip
    // above its own taskbar, which hides itself a moment later: the bar was left floating over an empty strip. On the left, the bar
    // keeps Windows' answer for its own edge (so another bar on that side still has its room, and the bar sits clear of it), but
    // the screen's full height, for the same reason: Windows' taskbar, at the bottom, would otherwise cut it short.
    match side {
        Side::Top => { d.rc.top = want[1]; d.rc.bottom = want[1] + h }
        Side::Bottom => { d.rc.bottom = want[3]; d.rc.top = want[3] - h }
        Side::Left => { d.rc.right = d.rc.left + wide; d.rc.top = want[1]; d.rc.bottom = want[3] }
    }
    unsafe { SHAppBarMessage(ABM_SETPOS, &mut d) };
    Ok([d.rc.left, d.rc.top, d.rc.right, d.rc.bottom])
}

/// Windows' own taskbar: `true` sets it to hide itself (the auto-hide switch in Windows' settings) and remembers how it was,
/// `false` puts back what it was. Nothing to put back, nothing happens, so a person's own auto-hide is never undone.
/// The old setting is on disk too while the bar is up, so `recover` can put it back after a crash.
#[cfg(windows)]
fn windows_bar(hide: bool) {
    use windows_sys::Win32::UI::Shell::{ABM_GETSTATE, ABS_AUTOHIDE};
    let Ok(mut old) = WIN_BAR.lock() else { return };
    if hide {
        let was = *old.get_or_insert_with(|| tray_state(ABM_GETSTATE, 0));
        if let Some(p) = KEPT.get() { let _ = std::fs::write(p, was.to_string()); }
        tray_state(windows_sys::Win32::UI::Shell::ABM_SETSTATE, was | ABS_AUTOHIDE);
        trays(false); // set to hide, it still slides up when the pointer reaches its edge: two taskbars. So it's put away until the bar goes
    } else if let Some(was) = old.take() {
        put_back_bar(was);
    }
}

/// Windows' taskbar setting as it was, and the taskbar shown; then the KEPT file goes, only once it's really back.
#[cfg(windows)]
fn put_back_bar(was: u32) {
    tray_state(windows_sys::Win32::UI::Shell::ABM_SETSTATE, was);
    trays(true);
    if let Some(p) = KEPT.get() { let _ = std::fs::remove_file(p); }
}

/// Asks (ABM_GETSTATE) or sets (ABM_SETSTATE, to `to`) Windows' own taskbar setting: auto-hide or not. Documented, and the same switch as
/// in Settings, so it applies to the taskbar on every screen.
#[cfg(windows)]
fn tray_state(msg: u32, to: u32) -> u32 {
    use windows_sys::Win32::UI::Shell::{SHAppBarMessage, APPBARDATA};
    use windows_sys::Win32::UI::WindowsAndMessaging::FindWindowW;
    let class: Vec<u16> = "Shell_TrayWnd\0".encode_utf16().collect();
    // SAFETY: APPBARDATA is plain data; the class name is a valid null-terminated UTF-16 string
    unsafe {
        let mut d: APPBARDATA = std::mem::zeroed();
        d.cbSize = std::mem::size_of_val(&d) as u32;
        d.hWnd = FindWindowW(class.as_ptr(), std::ptr::null());
        d.lParam = to as _;
        SHAppBarMessage(msg, &mut d) as u32
    }
}

/// For the panic hook: no locks waited on (the panic may hold one) and nothing asked of Tauri. The bar's strip is given back and
/// Windows' taskbar comes back as it was, from memory or else from the KEPT file.
#[cfg(windows)]
fn give_back() {
    use windows_sys::Win32::UI::Shell::{SHAppBarMessage, ABM_REMOVE, APPBARDATA};
    let bar = BAR.load(Ordering::SeqCst);
    if bar != 0 && REGISTERED.swap(false, Ordering::SeqCst) {
        // SAFETY: APPBARDATA is plain data; a window that's already gone makes the call fail, nothing more
        unsafe {
            let mut d: APPBARDATA = std::mem::zeroed();
            d.cbSize = std::mem::size_of_val(&d) as u32;
            d.hWnd = bar as _;
            SHAppBarMessage(ABM_REMOVE, &mut d);
        }
    }
    if let Some(was) = WIN_BAR.try_lock().ok().and_then(|mut w| w.take()).or_else(read_kept) {
        put_back_bar(was);
    }
}
#[cfg(all(not(windows), not(target_os = "macos")))]
fn give_back() {}

/// Until when the bar's menu has Windows' own taskbar showing, so its tray icons can be reached (`peek_tray`).
#[cfg(windows)]
static PEEK: std::sync::Mutex<Option<std::time::Instant>> = std::sync::Mutex::new(None);

/// "Show Windows' tray icons" in the bar's menu: Windows' own taskbar shows for 20 seconds, and Win + B (Windows' documented shortcut for
/// its notification area) brings it up with the keyboard in its tray, so another app's tray icon is a click or an arrow key away.
/// shortcut: a fixed 20 s; follow the tray's own flyout instead if people lose it mid-click.
#[cfg(windows)]
pub fn peek_tray() {
    if WIN_BAR.lock().map(|w| w.is_none()).unwrap_or(true) {
        let _ = keys(&[0x5B, b'B' as u16]); // the bar isn't up: Windows' own taskbar is there already
        return;
    }
    if let Ok(mut p) = PEEK.lock() { *p = Some(std::time::Instant::now() + std::time::Duration::from_secs(20)) }
    trays(true);
    let _ = keys(&[0x5B, b'B' as u16]);
}
#[cfg(not(windows))]
pub fn peek_tray() {}

/// Explorer started again (it was restarted, or crashed): it forgot the bar's strip and shows its own taskbar. The strip is asked for
/// again and the parts put back on the next quiet second (RELAY); keep_away puts Windows' taskbar away again.
pub fn explorer_restarted() {
    REGISTERED.store(false, Ordering::SeqCst);
    RELAY.store(true, Ordering::SeqCst);
}

/// Hears, on the main window, what Windows says to every app's top window: Explorer started again ("TaskbarCreated", the message
/// Windows documents for this) and the screens changed (WM_DISPLAYCHANGE). The main window is there, hidden, for as long as the app runs.
#[cfg(windows)]
pub fn listen_for_shell(app: &AppHandle) {
    use windows_sys::Win32::Foundation::{HWND, LPARAM, LRESULT, WPARAM};
    use windows_sys::Win32::UI::Shell::{DefSubclassProc, SetWindowSubclass};
    use windows_sys::Win32::UI::WindowsAndMessaging::{RegisterWindowMessageW, WM_DISPLAYCHANGE};
    static CREATED: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(0);
    unsafe extern "system" fn heard(w: HWND, msg: u32, wp: WPARAM, lp: LPARAM, _: usize, _: usize) -> LRESULT {
        let created = CREATED.load(Ordering::SeqCst);
        if created != 0 && msg == created {
            explorer_restarted();
        } else if msg == WM_DISPLAYCHANGE {
            RELAY.store(true, Ordering::SeqCst);
        }
        // SAFETY: passes the message on to the window's own handling, as every subclass must
        unsafe { DefSubclassProc(w, msg, wp, lp) }
    }
    let Some(Ok(h)) = app.get_webview_window("main").map(|w| w.hwnd()) else { return };
    let name: Vec<u16> = "TaskbarCreated\0".encode_utf16().collect();
    // SAFETY: the name is a valid null-terminated UTF-16 string; the subclass is set on the thread that owns the window (setup runs
    // on the main thread), and the callback is a plain function that lives as long as the program
    unsafe {
        CREATED.store(RegisterWindowMessageW(name.as_ptr()), Ordering::SeqCst);
        SetWindowSubclass(h.0 as _, Some(heard), 0x51_6C, 0);
    }
}
#[cfg(not(windows))]
pub fn listen_for_shell(_: &AppHandle) {}

/// Windows brings its taskbar back by itself when its Start menu or search opens, so while the theme's bar is up it's put away again.
/// Asked once a second (desk::watch_full_screen). Not while Start or search is open: they'd lose the place they grow from.
#[cfg(windows)]
pub fn keep_away() {
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetClassNameW, GetForegroundWindow, IsWindowVisible};
    if let Ok(mut p) = PEEK.lock() {
        if p.is_some_and(|until| std::time::Instant::now() < until) { return } // shown from the bar's menu, for its tray icons
        *p = None;
    }
    let Ok(up) = WIN_BAR.lock() else { return };
    if up.is_none() { return }
    let mut front = [0u16; 64];
    // SAFETY: plain calls on window handles, and the buffer is as long as it says
    let (shown, n) = unsafe { (tray_windows(false).iter().any(|&w| IsWindowVisible(w as _) != 0), GetClassNameW(GetForegroundWindow(), front.as_mut_ptr(), 64)) };
    if shown && String::from_utf16_lossy(&front[..n.max(0) as usize]) != "Windows.UI.Core.CoreWindow" { trays(false) }
}

/// Windows' own taskbar on the main screen, and with `others` each other monitor's too. The theme's bar is drawn on the main
/// screen only, so only that one is put away: the other monitors keep theirs (still set to auto-hide, a setting Windows shares).
/// Showing takes them all, so a copy of the app from before this also gets theirs back.
#[cfg(windows)]
fn tray_windows(others: bool) -> Vec<isize> {
    use windows_sys::Win32::UI::WindowsAndMessaging::FindWindowExW;
    let mut found = Vec::new();
    for class in ["Shell_TrayWnd\0", "Shell_SecondaryTrayWnd\0"].into_iter().take(if others { 2 } else { 1 }) {
        let class: Vec<u16> = class.encode_utf16().collect();
        let mut after = std::ptr::null_mut();
        loop {
            // SAFETY: the class name is a valid null-terminated UTF-16 string
            after = unsafe { FindWindowExW(std::ptr::null_mut(), after, class.as_ptr(), std::ptr::null()) };
            if after.is_null() { break }
            found.push(after as isize);
        }
    }
    found
}

/// Shows or hides them. Should the app be killed while they're hidden, `recover` shows them at the next start, and restarting Explorer
/// brings them back too. Async and always so: a busy Explorer can't hold this app up, and the calls still reach it in order.
#[cfg(windows)]
fn trays(show: bool) {
    use windows_sys::Win32::UI::WindowsAndMessaging::{ShowWindowAsync, SW_HIDE, SW_SHOWNOACTIVATE};
    for w in tray_windows(show) {
        // SAFETY: a plain call on a window handle; Windows turns down one that's gone
        unsafe { ShowWindowAsync(w as _, if show { SW_SHOWNOACTIVATE } else { SW_HIDE }) };
    }
}
#[cfg(all(not(windows), not(target_os = "macos")))]
fn windows_bar(_: bool) {}

/// On a Mac the same call hides the Dock and menu bar while the bar is up (System Events, which asks the person once to allow it).
/// osascript may wait on that question, so it runs on its own thread; the last wish (`UP`) is what the thread acts on.
#[cfg(target_os = "macos")]
fn windows_bar(hide: bool) {
    UP.store(hide, Ordering::SeqCst);
    std::thread::spawn(mac_run);
}

/// Whether the bar is wanted up, for `mac_run`.
#[cfg(target_os = "macos")]
static UP: AtomicBool = AtomicBool::new(false);
/// Whether QloudUI's own dock is wanted up, for `mac_run`.
#[cfg(target_os = "macos")]
static DOCK_UP: AtomicBool = AtomicBool::new(false);
/// The Dock's and menu bar's settings from before the bar or dock went up; `Some` while they're hidden by this app.
#[cfg(target_os = "macos")]
static MAC_WAS: std::sync::Mutex<Option<Was>> = std::sync::Mutex::new(None);

/// What the Dock and menu bar were set to: their auto-hide, and how long the Dock waits before it slides out (`autohide-delay`).
/// `delay`: None when it wasn't looked at (a file from an older version: left alone), Some(None) when it wasn't set at all.
#[cfg(target_os = "macos")]
#[derive(Clone, Copy, PartialEq, Debug)]
struct Was { dock: bool, menu: bool, delay: Option<Option<f64>> }

/// While QloudUI's dock or bar is up, Apple's Dock waits this long (seconds) before it slides out: it never does, so it can't slide over ours.
#[cfg(target_os = "macos")]
const HIDDEN_DELAY: f64 = 1000.0;

/// "true false" or "true false 0.5" or "true false unset", as the KEPT file holds it (the first two words alone are the old format).
#[cfg(target_os = "macos")]
fn parse_was(s: &str) -> Option<Was> {
    let mut w = s.split_whitespace();
    let (dock, menu) = (w.next()?.parse().ok()?, w.next()?.parse().ok()?);
    let delay = match w.next() {
        None => None,
        Some("unset") => Some(None),
        Some(v) => Some(Some(v.parse::<f64>().ok().filter(|n| n.is_finite())?)),
    };
    if w.next().is_some() { return None }
    Some(Was { dock, menu, delay })
}

#[cfg(target_os = "macos")]
fn was_text(w: Was) -> String {
    match w.delay {
        None => format!("{} {}", w.dock, w.menu),
        Some(None) => format!("{} {} unset", w.dock, w.menu),
        Some(Some(d)) => format!("{} {} {d}", w.dock, w.menu),
    }
}

/// What `defaults read com.apple.dock autohide-delay` said: Some(Some(n)) a number, Some(None) "does not exist", None anything else.
#[cfg(target_os = "macos")]
fn delay_read(ok: bool, out: &str, err: &str) -> Option<Option<f64>> {
    if ok { out.trim().parse::<f64>().ok().filter(|n| n.is_finite()).map(Some) } else if err.contains("does not exist") { Some(None) } else { None }
}

/// The arguments `defaults` gets to set the Dock's delay to `want`, or to take the setting away (None).
#[cfg(target_os = "macos")]
fn delay_args(want: Option<f64>) -> Vec<String> {
    let mut a: Vec<String> = ["com.apple.dock", "autohide-delay"].map(String::from).into();
    match want {
        Some(v) => { a.insert(0, "write".into()); a.extend(["-float".to_string(), v.to_string()]) }
        None => a.insert(0, "delete".into()),
    }
    a
}

#[cfg(target_os = "macos")]
fn read_delay() -> Option<Option<f64>> {
    let o = std::process::Command::new("defaults").args(["read", "com.apple.dock", "autohide-delay"]).output().ok()?;
    delay_read(o.status.success(), &String::from_utf8_lossy(&o.stdout), &String::from_utf8_lossy(&o.stderr))
}

/// Sets the Dock's delay, and restarts the Dock only when the value really changes: macOS reads the setting when the Dock starts.
/// Waits until the Dock is back, so what measures the screen next sees it settled. False if it couldn't be read or set.
#[cfg(target_os = "macos")]
fn set_delay(want: Option<f64>) -> bool {
    let Some(now) = read_delay() else { return false };
    if now == want { return true }
    let ran = |cmd: &str, args: &[String]| std::process::Command::new(cmd).args(args).output().is_ok_and(|o| o.status.success());
    if !ran("defaults", &delay_args(want)) { return false }
    let _ = ran("killall", &["Dock".to_string()]);
    std::thread::sleep(std::time::Duration::from_millis(300));
    let t = std::time::Instant::now();
    while t.elapsed().as_secs() < 3 && !ran("pgrep", &["-x".to_string(), "Dock".to_string()]) {
        std::thread::sleep(std::time::Duration::from_millis(100));
    }
    std::thread::sleep(std::time::Duration::from_millis(500)); // it is running, but still drawing itself
    true
}

/// Reads what the Dock and menu bar are set to now.
#[cfg(target_os = "macos")]
fn read_was() -> Option<Was> {
    let (dock, menu) = {
        let s = osascript("tell application \"System Events\" to tell dock preferences to return ((autohide as text) & \" \" & (autohide menu bar as text))")?;
        let mut w = s.split_whitespace().map(|v| v.parse::<bool>().ok());
        (w.next()??, w.next()??)
    };
    Some(Was { dock, menu, delay: read_delay() })
}

/// Puts the Dock and menu bar to `w`: auto-hide first (System Events), then the delay (which restarts the Dock). False if either failed.
#[cfg(target_os = "macos")]
fn put_back(w: Was) -> bool {
    mac_set((w.dock, w.menu)) & w.delay.is_none_or(set_delay)
}

/// Runs one AppleScript through System Events. A refused permission or any other failure is logged and gives `None`, never a crash.
#[cfg(target_os = "macos")]
pub(crate) fn osascript(script: &str) -> Option<String> {
    match std::process::Command::new("osascript").args(["-e", script]).output() {
        Ok(o) if o.status.success() => Some(String::from_utf8_lossy(&o.stdout).trim().to_string()),
        Ok(o) => { eprintln!("osascript: {}", String::from_utf8_lossy(&o.stderr).trim()); None }
        Err(e) => { eprintln!("osascript: {e}"); None }
    }
}

#[cfg(target_os = "macos")]
fn mac_set((dock, menu): (bool, bool)) -> bool {
    osascript(&format!("tell application \"System Events\" to tell dock preferences\nset autohide to {dock}\nset autohide menu bar to {menu}\nend tell")).is_some()
}

/// What the Dock and menu bar are set to while this app wants them out of the way: the Dock hides, and waits `HIDDEN_DELAY` before it would
/// slide out, when the bar or QloudUI's own dock is up; the menu bar hides only for the bar. Whatever the person had hidden before stays hidden.
#[cfg(target_os = "macos")]
fn wanted(old: Was, bar: bool, dock: bool) -> Was {
    Was { dock: old.dock || bar || dock, menu: old.menu || bar, delay: old.delay.map(|d| if bar || dock { Some(HIDDEN_DELAY) } else { d }) }
}

/// Brings the Dock and menu bar to what `UP` (the bar) and `DOCK_UP` (QloudUI's dock) say: hidden while either is up (the old settings
/// kept in memory and in the KEPT file), the old settings back once neither is. If the settings can't be read or changed, nothing
/// is touched and nothing is kept.
#[cfg(target_os = "macos")]
fn mac_run() {
    let Ok(mut was) = MAC_WAS.lock() else { return };
    let (bar, dock) = (UP.load(Ordering::SeqCst), DOCK_UP.load(Ordering::SeqCst));
    if bar || dock {
        let old = match *was {
            Some(o) => o,
            None => {
                let Some(now) = read_was() else { return };
                if let Some(p) = KEPT.get() { let _ = std::fs::write(p, was_text(now)); }
                now
            }
        };
        let want = wanted(old, bar, dock);
        if mac_set((want.dock, want.menu)) {
            *was = Some(old);
            if let Some(d) = want.delay { let _ = set_delay(d); } // if it can't be set, the Dock still hides, as before
        } else if was.is_none() { if let Some(p) = KEPT.get() { let _ = std::fs::remove_file(p); } }
    } else if let Some(old) = *was {
        if put_back(old) { *was = None; if let Some(p) = KEPT.get() { let _ = std::fs::remove_file(p); } } // the file stays if it didn't go back, for the next start
    }
}

/// QloudUI's dock is about to go up: as `dock_up(true)`, but done when this returns.
#[cfg(target_os = "macos")]
pub fn dock_up_now() {
    DOCK_UP.store(true, Ordering::SeqCst);
    mac_run();
}

/// QloudUI's own dock went up or came down. On a Mac, Apple's Dock then hides while it's up and comes back after, the same way
/// as for the bar, so the two never sit on top of each other. Windows' taskbar stays: its work area already leaves it out.
pub fn dock_up(up: bool) {
    #[cfg(target_os = "macos")]
    {
        DOCK_UP.store(up, Ordering::SeqCst);
        std::thread::spawn(mac_run);
    }
    #[cfg(not(target_os = "macos"))]
    let _ = up;
}

#[cfg(windows)]
fn release(w: &tauri::WebviewWindow) {
    if let Ok(mut s) = SPOT.lock() { *s = None }
    use windows_sys::Win32::UI::Shell::{SHAppBarMessage, ABM_REMOVE};
    if REGISTERED.swap(false, Ordering::SeqCst) && let Ok(mut d) = bar_data(w) {
        // SAFETY: d is a valid APPBARDATA for this window
        unsafe { SHAppBarMessage(ABM_REMOVE, &mut d) };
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
fn reserve(_: &tauri::WebviewWindow, _: Side, want: [i32; 4]) -> Result<[i32; 4], String> { Ok(want) }
#[cfg(not(windows))]
fn release(_: &tauri::WebviewWindow) {}
#[cfg(not(windows))]
fn keys(_: &[u16]) -> Result<(), String> { Err("the taskbar's buttons work on Windows only".into()) }

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_moved_bar_goes_back_and_is_measured_again_on_another_screen() {
        let here: Screen = ([0, 0, 1920, 1080], 1.5);
        let s = Spot { at: (0, 0), screen: here, side: Side::Top, height: 60.0 };
        assert_eq!(homeward(s, (0, 0), here), Home::There);
        assert_eq!(homeward(s, (0, 90), here), Home::Back);
        assert_eq!(homeward(s, (0, 0), ([0, 0, 3840, 2160], 2.0)), Home::Measure);
        assert_eq!(homeward(s, (0, 0), (here.0, 1.25)), Home::Measure);
    }

    #[cfg(target_os = "macos")]
    #[test]
    fn apples_dock_hides_for_the_bar_or_our_dock_and_the_menu_bar_only_for_the_bar() {
        let was = |dock, menu, delay| Was { dock, menu, delay };
        assert_eq!(wanted(was(false, false, None), false, true), was(true, false, None)); // an old file: the delay is left alone
        assert_eq!(wanted(was(false, false, Some(None)), true, false), was(true, true, Some(Some(HIDDEN_DELAY))));
        assert_eq!(wanted(was(false, true, Some(Some(0.5))), false, true), was(true, true, Some(Some(HIDDEN_DELAY)))); // what the person had hidden already stays hidden
        assert_eq!(wanted(was(false, false, Some(Some(0.5))), false, false), was(false, false, Some(Some(0.5)))); // nothing up: as it was
    }

    #[cfg(target_os = "macos")]
    #[test]
    fn the_saved_settings_read_back_in_the_old_and_the_new_format() {
        let was = |dock, menu, delay| Some(Was { dock, menu, delay });
        assert_eq!(parse_was("true false\n"), was(true, false, None));
        assert_eq!(parse_was("false true unset"), was(false, true, Some(None)));
        assert_eq!(parse_was("true true 0.5"), was(true, true, Some(Some(0.5))));
        for bad in ["true", "yes no", "true false soon", "true false 1 2", "true false NaN", ""] { assert_eq!(parse_was(bad), None, "{bad}"); }
        for w in [was(true, false, None), was(false, false, Some(None)), was(true, true, Some(Some(1000.0))), was(true, true, Some(Some(0.25)))] {
            assert_eq!(parse_was(&was_text(w.unwrap())), w);
        }
    }

    #[cfg(target_os = "macos")]
    #[test]
    fn the_docks_delay_is_read_and_written_as_defaults_wants_it() {
        assert_eq!(delay_read(true, "0.5\n", ""), Some(Some(0.5)));
        assert_eq!(delay_read(true, "1000", ""), Some(Some(1000.0)));
        assert_eq!(delay_read(false, "", "The domain/default pair of (com.apple.dock, autohide-delay) does not exist"), Some(None));
        assert_eq!(delay_read(false, "", "something else broke"), None);
        assert_eq!(delay_read(true, "soon", ""), None);
        assert_eq!(delay_args(Some(1000.0)), ["write", "com.apple.dock", "autohide-delay", "-float", "1000"]);
        assert_eq!(delay_args(Some(0.5)), ["write", "com.apple.dock", "autohide-delay", "-float", "0.5"]);
        assert_eq!(delay_args(None), ["delete", "com.apple.dock", "autohide-delay"]);
    }

    #[test]
    fn the_strip_sits_on_the_chosen_edge_at_the_screens_scale() {
        assert_eq!(strip([0, 0, 1920, 1080], Side::Top, 40.0, 1.0), [0, 0, 1920, 40]);
        assert_eq!(strip([0, 0, 2880, 1620], Side::Bottom, 40.0, 1.5), [0, 1560, 2880, 1620]);
        assert_eq!(strip([0, 0, 2880, 1620], Side::Left, 64.0, 1.5), [0, 0, 96, 1620]); // the screen's full height, the bar's width
        assert_eq!(strip([-1920, 0, 0, 1080], Side::Left, 64.0, 1.0), [-1920, 0, -1856, 1080]); // on a screen left of the main one
    }

    #[test]
    fn each_button_presses_windows_own_shortcut_and_nothing_else() {
        assert_eq!(super::combo("start"), Some(&[0x5B][..]));
        assert_eq!(super::combo("tray"), Some(&[0x5B, 0x41][..]));
        assert_eq!(super::combo("search"), Some(&[0x5B, 0x53][..]));
        assert_eq!(super::combo("notifications"), Some(&[0x5B, 0x4E][..]));
        for (key, at) in [("wifi", "ms-availablenetworks:"), ("bluetooth", "ms-actioncenter:controlcenter/bluetooth"), ("volume", "ms-actioncenter:controlcenter/volume")] {
            assert_eq!((super::address(key), super::combo(key)), (Some(at), None)); // its own panel, not all of Quick settings
        }
        // every icon a theme can put on the bar opens something (src/schema/theme.ts, TrayToggle)
        for key in ["wifi", "bluetooth", "volume", "brightness", "night-light", "focus", "battery", "notifications", "language", "power"] {
            assert!(key == "power" || super::address(key).is_some() || super::combo(key).is_some(), "{key}");
        }
        assert!(super::open_shell("ms-settings:display".into()).is_err()); // a button's name, never an address
        assert!(super::open_shell("delete".into()).is_err());
    }
}
