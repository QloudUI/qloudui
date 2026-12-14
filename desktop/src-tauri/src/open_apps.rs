//! The apps open on this PC, for the theme's taskbar (src/taskbar-window.tsx). The bar's page sees each app's name and icon and can
//! bring one forward. It names an app only by a window from the last list, so it can't reach any other window. Nothing leaves the PC.

use serde::Serialize;
use std::sync::{atomic::Ordering, Mutex};
use tauri::{AppHandle, State};

/// What the bar was last told, in its order: the app's key (its .exe, or a Store app's place in Windows' app list) and its windows.
pub struct Open(pub Mutex<Vec<App>>);

#[derive(Debug, PartialEq)]
pub struct App {
    key: String,
    name: String,
    wins: Vec<isize>,
    front: bool,
}

/// One window that belongs on a taskbar.
struct Win {
    id: isize,
    key: String,
    name: String,
}

#[derive(Serialize)]
pub struct OpenApp {
    id: isize,
    key: String,
    name: String,
    front: bool,
}

/// The windows, front to back, as one entry per app. Apps keep the place they had, so icons don't jump around when you switch; new ones go last.
/// `front` is the window in front, or None while one of our own bars is: the app you were in then stays marked.
fn group(before: &[App], wins: Vec<Win>, front: Option<isize>) -> Vec<App> {
    let was = |key: &str| before.iter().position(|b| b.key.eq_ignore_ascii_case(key));
    let mut apps: Vec<App> = Vec::new();
    for w in wins {
        match apps.iter_mut().find(|a| a.key.eq_ignore_ascii_case(&w.key)) {
            Some(a) => a.wins.push(w.id),
            None => apps.push(App { key: w.key, name: w.name, wins: vec![w.id], front: false }),
        }
    }
    for a in &mut apps {
        a.front = front.map_or_else(|| was(&a.key).is_some_and(|i| before[i].front), |f| a.wins.contains(&f));
    }
    apps.sort_by_key(|a| was(&a.key).unwrap_or(usize::MAX));
    apps
}

#[tauri::command]
pub async fn open_apps(app: AppHandle, open: State<'_, Open>) -> Result<Vec<OpenApp>, String> {
    let (wins, front) = list(&app);
    let mut last = open.0.lock().map_err(|e| e.to_string())?;
    *last = group(&last, wins, front);
    Ok(last.iter().map(|a| OpenApp { id: a.wins[0], key: a.key.clone(), name: a.name.clone(), front: a.front }).collect())
}

#[tauri::command]
pub async fn open_app_icon(open: State<'_, Open>, id: isize, size: u32) -> Result<tauri::ipc::Response, String> {
    if !(16..=256).contains(&size) {
        return Err("no icon that size".into());
    }
    let key = open.0.lock().map_err(|e| e.to_string())?.iter().find(|a| a.wins.contains(&id)).map(|a| a.key.clone()).ok_or("that app isn't open")?;
    let px = tauri::async_runtime::spawn_blocking(move || crate::dock::icon_px(&key, size as i32)).await.map_err(|e| e.to_string())??;
    Ok(tauri::ipc::Response::new(px))
}

/// Closes an app the way its own close button does (WM_CLOSE: it may still ask to save). Only a window from the last list can be named.
#[tauri::command]
pub fn close_app(open: State<Open>, id: isize) -> Result<(), String> {
    open.0.lock().map_err(|e| e.to_string())?.iter().find(|a| a.wins.contains(&id)).ok_or("that app isn't open")?;
    close(id)
}
#[cfg(windows)]
fn close(id: isize) -> Result<(), String> {
    use windows_sys::Win32::UI::WindowsAndMessaging::{PostMessageW, WM_CLOSE};
    // SAFETY: a plain post to a window handle; Windows turns down one that's gone. Posted, so an app that hangs can't hang this one.
    if unsafe { PostMessageW(id as windows_sys::Win32::Foundation::HWND, WM_CLOSE, 0, 0) } != 0 { Ok(()) } else { Err("Windows didn't pass the close on".into()) }
}
#[cfg(not(windows))]
fn close(_: isize) -> Result<(), String> { Err("closing apps from the taskbar works on Windows only".into()) }

/// The name of the app a window from the last list belongs to, for the taskbar's previews.
pub fn name_of(open: &Open, id: isize) -> Result<String, String> {
    open.0.lock().map_err(|e| e.to_string())?.iter().find(|a| a.wins.contains(&id)).map(|a| a.name.clone()).ok_or_else(|| "that app isn't open".into())
}

/// Brings an app's window forward, out of the taskbar first if it was minimised. The app already in front goes down to the
/// taskbar instead, so a second click puts it away, as on Windows' own taskbar. With `raise` it only ever brings forward: the
/// preview uses that, so clicking the picture of the app already in front doesn't put it away.
#[tauri::command]
pub fn focus_app(open: State<Open>, id: isize, raise: Option<bool>) -> Result<(), String> {
    let front = open.0.lock().map_err(|e| e.to_string())?.iter().find(|a| a.wins.contains(&id)).ok_or("that app isn't open")?.front;
    if front && raise != Some(true) { lower(id) } else { self::raise(id) }
}

#[cfg(windows)]
fn lower(id: isize) -> Result<(), String> {
    use windows_sys::Win32::UI::WindowsAndMessaging::{ShowWindowAsync, SW_MINIMIZE};
    // SAFETY: a plain call on a window handle; Windows turns down one that's gone. Async, so an app that hangs can't hang this one.
    unsafe { ShowWindowAsync(id as windows_sys::Win32::Foundation::HWND, SW_MINIMIZE) };
    Ok(())
}
#[cfg(not(windows))]
fn lower(_: isize) -> Result<(), String> { Err("opening apps from the taskbar works on Windows only".into()) }

#[cfg(windows)]
fn raise(id: isize) -> Result<(), String> {
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetLastActivePopup, IsIconic, SetForegroundWindow, ShowWindowAsync, SW_RESTORE};
    let h = id as windows_sys::Win32::Foundation::HWND;
    // SAFETY: plain calls on a window handle; Windows turns down one that's gone. Async, so an app that hangs can't hang this one.
    unsafe {
        if IsIconic(h) != 0 {
            ShowWindowAsync(h, SW_RESTORE);
        }
        // an app waiting on a dialog of its own gets the dialog, the way Windows' taskbar does it
        if SetForegroundWindow(GetLastActivePopup(h)) != 0 { Ok(()) } else { Err("Windows didn't bring it forward".into()) }
    }
}

/// What a pin on the dock starts: its program, the id Windows groups that app's windows under (often none), and whether it starts
/// the program in a way of its own, such as one web app inside Chrome.
#[derive(Debug, PartialEq)]
pub struct Starts { exe: String, id: String, own: bool }

/// The open window that belongs to a pin, the one used last when there are several. The windows come front to back, each with its
/// program and its own id. The id decides first. Then the program: a browser's window carries its profile's id ("Chrome.UserData.Profile1"),
/// never the pin's plain "Chrome". A web app's window ("_crx_") runs in the browser too, but isn't the browser.
fn pinned(pin: &Starts, wins: &[(isize, String, String)]) -> Option<isize> {
    let by_id = wins.iter().find(|(_, _, id)| !pin.id.is_empty() && id.eq_ignore_ascii_case(&pin.id));
    by_id.or_else(|| wins.iter().find(|(_, exe, id)| !pin.own && exe.eq_ignore_ascii_case(&pin.exe) && !id.contains("_crx_"))).map(|w| w.0)
}

/// Words a shortcut may add that still mean "the app itself": where the shortcut sits, and an updater starting the app it keeps.
fn own_way(args: &str) -> bool {
    let mut words = args.split_whitespace();
    while let Some(w) = words.next() {
        if w == "--processStart" { words.next(); } else if !w.starts_with("--source-shortcut-location=") { return true }
    }
    false
}

/// The window in front as the pointer came onto the dock, or the one a dock click brought up since. The click itself puts the dock in
/// front, and the order of the windows can't tell an app you're in from one left behind by a click on the desktop.
static BEFORE: std::sync::atomic::AtomicIsize = std::sync::atomic::AtomicIsize::new(0);

/// Whether a dock click puts the app's window away: only when it was the one in front. A minimised one always comes back up, also when it
/// was in front as the pointer last came onto the dock.
fn goes_down(id: isize, front: Option<isize>, before: isize, minimised: bool) -> bool { !minimised && front.unwrap_or(before) == id }

/// The pointer came onto the dock (dock::watch).
#[cfg(windows)]
pub fn note_front() {
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetAncestor, GetForegroundWindow, GA_ROOTOWNER};
    // SAFETY: plain calls; no window in front gives 0, which is no app's
    BEFORE.store(unsafe { GetAncestor(GetForegroundWindow(), GA_ROOTOWNER) } as isize, Ordering::SeqCst);
}
#[cfg(not(windows))]
pub fn note_front() {}

/// A click on a pinned app that's already open: its window comes forward, or goes down when it was the one in front, as on Windows'
/// own taskbar. False when it isn't open, so the dock starts it.
#[cfg(windows)]
pub fn show_pinned(app: &AppHandle, path: &str) -> bool {
    let (wins, front) = list(app);
    let all: Vec<_> = wins.iter().map(|w| {
        let id = store_app(w.id).map(|s| s.trim_start_matches("shell:AppsFolder\\").to_string()).unwrap_or_default();
        (w.id, w.key.clone(), id)
    }).collect();
    let Some(id) = pinned(&starts(path), &all) else { return false };
    // SAFETY: a plain call on a window handle; one that's gone isn't minimised
    let minimised = unsafe { windows_sys::Win32::UI::WindowsAndMessaging::IsIconic(id as _) } != 0;
    let down = goes_down(id, front, BEFORE.load(Ordering::SeqCst), minimised);
    BEFORE.store(if down { 0 } else { id }, Ordering::SeqCst); // what's in front after this click, for the next one
    // Windows may refuse to bring it forward; it's open all the same, so never start a second one
    let _ = if down { lower(id) } else { raise(id) };
    true
}
#[cfg(not(windows))]
pub fn show_pinned(_: &AppHandle, _: &str) -> bool { false }

/// Reads what a shortcut or program starts, from Windows' own record of it. Nothing is started.
#[cfg(windows)]
fn starts(path: &str) -> Starts {
    use windows::core::{GUID, HSTRING};
    use windows::Win32::System::Com::{CoInitializeEx, COINIT_APARTMENTTHREADED};
    use windows::Win32::UI::Shell::PropertiesSystem::PROPERTYKEY;
    use windows::Win32::UI::Shell::{IShellItem2, SHCreateItemFromParsingName};
    const TARGET: PROPERTYKEY = PROPERTYKEY { fmtid: GUID::from_u128(0xb9b4b3fc_2b51_4a42_b5d8_324146afcf25), pid: 2 };
    const ARGS: PROPERTYKEY = PROPERTYKEY { fmtid: GUID::from_u128(0x436f2667_14e2_4feb_b30a_146c53b5b674), pid: 100 };
    // SAFETY: COM is started on this thread first; already started is fine
    let item: Option<IShellItem2> = unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        SHCreateItemFromParsingName(&HSTRING::from(path), None).ok()
    };
    // SAFETY: a plain call on the item above
    let read = |key| item.as_ref().and_then(|i| unsafe { i.GetProperty(&key) }.ok()).map(|v| v.to_string()).unwrap_or_default();
    let (id, target) = (read(APP_ID), read(TARGET));
    let exe = if id == "Microsoft.Windows.Explorer" {
        // File Explorer's shortcut names a place in Windows, not a program
        format!("{}\\explorer.exe", std::env::var("WINDIR").unwrap_or_else(|_| "C:\\Windows".into()))
    } else if target.is_empty() { path.to_string() } else { target };
    Starts { exe, id, own: own_way(&read(ARGS)) }
}

/// The windows Windows' own taskbar would show, front to back, and the one in front (None: one of our own bars). Of QloudUI's, only
/// the main one: the bar, the dock and the clock aren't apps.
#[cfg(windows)]
fn list(app: &AppHandle) -> (Vec<Win>, Option<isize>) {
    use tauri::Manager;
    use windows_sys::Win32::Foundation::{BOOL, HWND, LPARAM};
    use windows_sys::Win32::UI::WindowsAndMessaging::{EnumWindows, GetAncestor, GetForegroundWindow, GA_ROOTOWNER};
    unsafe extern "system" fn add(h: HWND, all: LPARAM) -> BOOL {
        // SAFETY: `all` is the list below, which is alive for the whole call
        unsafe { (*(all as *mut Vec<isize>)).push(h as isize) };
        1
    }
    let mut all: Vec<isize> = Vec::new();
    // SAFETY: `all` outlives the call, which is done with it when it returns
    unsafe { EnumWindows(Some(add), &mut all as *mut Vec<isize> as LPARAM) };
    let ours: Vec<isize> = app.webview_windows().iter().filter(|(l, _)| l.as_str() != "main").filter_map(|(_, w)| w.hwnd().ok().map(|h| h.0 as isize)).collect();
    let wins: Vec<Win> = all.into_iter().filter(|h| !ours.contains(h)).filter_map(window).collect();
    // SAFETY: plain calls; a window that's gone gives 0, which is no app's
    let (at, owner) = unsafe { let h = GetForegroundWindow(); (h as isize, GetAncestor(h, GA_ROOTOWNER) as isize) };
    // a dialog counts as the app it belongs to
    let front = if ours.contains(&at) { None } else if wins.iter().any(|w| w.id == at) { Some(at) } else { Some(owner) };
    (wins, front)
}

/// The window, if it belongs on a taskbar: on screen, with a title, not a tool window, a window's own pop-up or one Windows keeps hidden.
#[cfg(windows)]
fn window(id: isize) -> Option<Win> {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
    use windows_sys::Win32::System::Threading::{OpenProcess, QueryFullProcessImageNameW, PROCESS_QUERY_LIMITED_INFORMATION};
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetWindow, GetWindowLongW, GetWindowTextW, GetWindowThreadProcessId, IsWindowVisible, GWL_EXSTYLE, GW_OWNER, WS_EX_APPWINDOW, WS_EX_NOACTIVATE, WS_EX_TOOLWINDOW};
    let h = id as windows_sys::Win32::Foundation::HWND;
    // SAFETY: every pointer is to a live local of the size given, and the process handle is closed
    unsafe {
        let ex = GetWindowLongW(h, GWL_EXSTYLE) as u32;
        let alone = GetWindow(h, GW_OWNER).is_null() && ex & WS_EX_NOACTIVATE == 0;
        if IsWindowVisible(h) == 0 || ex & WS_EX_TOOLWINDOW != 0 || (!alone && ex & WS_EX_APPWINDOW == 0) {
            return None;
        }
        let mut cloaked = 0u32;
        DwmGetWindowAttribute(h, DWMWA_CLOAKED as u32, &mut cloaked as *mut u32 as *mut _, 4);
        let mut title = [0u16; 256];
        let n = GetWindowTextW(h, title.as_mut_ptr(), title.len() as i32);
        if cloaked != 0 || n <= 0 {
            return None;
        }
        let mut pid = 0u32;
        GetWindowThreadProcessId(h, &mut pid);
        let p = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if p.is_null() {
            return None;
        }
        let (mut path, mut len) = ([0u16; 1024], 1024u32);
        let ok = QueryFullProcessImageNameW(p, 0, path.as_mut_ptr(), &mut len);
        CloseHandle(p);
        if ok == 0 {
            return None;
        }
        let exe = String::from_utf16_lossy(&path[..len as usize]);
        // Store apps such as Settings all run inside one Windows program, so their own id tells them apart
        let key = if exe.to_ascii_lowercase().ends_with("\\applicationframehost.exe") { store_app(id)? } else { exe };
        Some(Win { id, key, name: String::from_utf16_lossy(&title[..n as usize]) })
    }
}

/// The id an app gives itself (System.AppUserModel.ID), on its windows and on its shortcuts.
#[cfg(windows)]
const APP_ID: windows::Win32::UI::Shell::PropertiesSystem::PROPERTYKEY = windows::Win32::UI::Shell::PropertiesSystem::PROPERTYKEY { fmtid: windows::core::GUID::from_u128(0x9f4c2855_9f79_4b39_a8d0_e1d42de1d5f3), pid: 5 };

/// A Store app's place in Windows' list of apps, which Windows can draw an icon for.
#[cfg(windows)]
fn store_app(id: isize) -> Option<String> {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::System::Com::{CoInitializeEx, COINIT_APARTMENTTHREADED};
    use windows::Win32::UI::Shell::PropertiesSystem::{IPropertyStore, SHGetPropertyStoreForWindow};
    // SAFETY: COM is started on this thread first
    let id = unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED); // already started on this thread is fine
        let s: IPropertyStore = SHGetPropertyStoreForWindow(HWND(id as *mut _)).ok()?;
        s.GetValue(&APP_ID).ok()?.to_string()
    };
    if id.is_empty() { None } else { Some(format!("shell:AppsFolder\\{id}")) }
}

#[cfg(not(windows))]
fn raise(_: isize) -> Result<(), String> { Err("opening apps from the taskbar works on Windows only".into()) }
#[cfg(not(windows))]
fn list(_: &AppHandle) -> (Vec<Win>, Option<isize>) { (Vec::new(), None) }

#[cfg(test)]
mod tests {
    use super::*;

    fn win(id: isize, key: &str) -> Win { Win { id, key: key.into(), name: format!("window {id}") } }
    fn keys(apps: &[App]) -> Vec<&str> { apps.iter().map(|a| a.key.as_str()).collect() }

    #[test]
    fn an_app_with_several_windows_is_one_entry_led_by_its_front_window() {
        let apps = group(&[], vec![win(1, "C:\\a.exe"), win(2, "C:\\b.exe"), win(3, "C:\\A.EXE")], Some(1));
        assert_eq!(keys(&apps), ["C:\\a.exe", "C:\\b.exe"]);
        assert_eq!(apps[0].wins, [1, 3]);
    }

    #[test]
    fn apps_keep_their_place_when_you_switch_and_new_ones_go_last() {
        let before = group(&[], vec![win(1, "a"), win(2, "b"), win(3, "c")], Some(1));
        let after = group(&before, vec![win(9, "new"), win(3, "c"), win(1, "a")], Some(9));
        assert_eq!(keys(&after), ["a", "c", "new"]);
    }

    #[test]
    fn the_app_in_front_stays_marked_while_the_bar_itself_is_clicked() {
        let front = |apps: &[App]| apps.iter().filter(|a| a.front).map(|a| a.key.clone()).collect::<Vec<_>>();
        let before = group(&[], vec![win(1, "a"), win(2, "b")], Some(2));
        assert_eq!(front(&before), ["b"]);
        assert_eq!(front(&group(&before, vec![win(1, "a"), win(2, "b")], None)), ["b"]); // None: one of our own bars is in front
        assert!(front(&group(&before, vec![win(1, "a"), win(2, "b")], Some(77))).is_empty()); // the desktop, or Start
    }

    #[test]
    fn a_pin_finds_its_apps_open_window() {
        let pin = |exe: &str, id: &str, own| Starts { exe: exe.into(), id: id.into(), own };
        let wins = |w: &[(isize, &str, &str)]| w.iter().map(|(i, e, d)| (*i, e.to_string(), d.to_string())).collect::<Vec<_>>();
        let open = wins(&[(1, "C:\\chrome.exe", "Chrome._crx_notes"), (2, "C:\\Chrome.exe", "Chrome.UserData.Profile1"), (3, "C:\\chrome.exe", "Chrome"), (4, "C:\\notes.exe", "")]);
        assert_eq!(pinned(&pin("C:\\chrome.exe", "Chrome", false), &open), Some(3)); // its own id wins over the window in front of it
        assert_eq!(pinned(&pin("C:\\chrome.exe", "Chrome", false), &open[..2]), Some(2)); // another profile of the same browser, not the web app
        assert_eq!(pinned(&pin("C:\\chrome.exe", "Chrome", false), &open[..1]), None); // only a web app is open: the browser still has to start
        assert_eq!(pinned(&pin("C:\\chrome_proxy.exe", "Chrome._crx_notes", true), &open), Some(1)); // and the web app's own pin finds it
        assert_eq!(pinned(&pin("C:\\chrome.exe", "Chrome._crx_mail", true), &open), None); // a web app that isn't open never brings up the browser
        assert_eq!(pinned(&pin("c:\\NOTES.exe", "", false), &open), Some(4));
        assert_eq!(pinned(&pin("C:\\paint.exe", "", false), &open), None); // a pin without an id never matches windows without one
    }

    #[test]
    fn a_dock_click_puts_away_only_the_window_that_was_in_front() {
        assert!(goes_down(5, None, 5, false)); // the dock has the focus, and this was in front before
        assert!(!goes_down(5, None, 5, true)); // minimised since
        assert!(!goes_down(5, None, 9, false)); // another app was, or the desktop
        assert!(!goes_down(5, Some(9), 5, false)); // another app came in front since
    }

    #[test]
    fn a_shortcut_with_words_of_its_own_is_its_own_thing() {
        for a in ["", "--source-shortcut-location=taskbar", "--processStart Discord.exe"] { assert!(!own_way(a), "{a}"); }
        for a in ["--app-id=abc", "-settings", "--source-shortcut-location=taskbar --app=https://x"] { assert!(own_way(a), "{a}"); }
    }

    #[cfg(windows)]
    #[test]
    fn a_program_pinned_by_itself_starts_itself() {
        let s = starts("C:\\Windows\\notepad.exe");
        assert_eq!((s.exe.to_lowercase().as_str(), s.own), ("c:\\windows\\notepad.exe", false));
    }
}
