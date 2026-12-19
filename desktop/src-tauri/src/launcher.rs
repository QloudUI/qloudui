//! The launcher on the real screen (docs/plans/native-apply.md, order of work, step 4): the theme's hotkey opens a search box
//! that finds the apps on your PC and opens the one you pick. Its window (label "launcher") may call only the commands below
//! (capabilities/launcher.json). It opens apps by their place in the list it was given, never by a path it sends.
//! The theme's Start panel (label "start", src/start-window.tsx) works the same way, opened by the Start button on the theme's bar.

use crate::dock::{self, Hot, Place};
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{Duration, Instant};
use tauri::{AppHandle, Manager, State, WebviewWindow};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut};

pub const LABEL: &str = "launcher";

/// The label of the theme's Start panel.
pub const START: &str = "start";

/// The apps on this PC, in the order find_apps returned their names: each name, with a place in Windows' own list of apps or a shortcut's path.
pub struct Apps(pub Mutex<Vec<(String, String)>>);

/// When a click elsewhere last put the Start panel away.
static START_LEFT: Mutex<Option<Instant>> = Mutex::new(None);

/// The hotkeys a theme may pick (the same list as src/schema/theme.ts, LauncherHotkey).
pub fn shortcut(key: &str) -> Option<Shortcut> {
    let m = match key {
        "alt+space" => Modifiers::ALT,
        "ctrl+space" => Modifiers::CONTROL,
        "ctrl+alt+space" => Modifiers::CONTROL | Modifiers::ALT,
        "win+shift+space" => Modifiers::SUPER | Modifiers::SHIFT,
        _ => return None,
    };
    Some(Shortcut::new(Some(m), Code::Space))
}

/// The launcher waits for its hotkey: it can open at any moment.
pub fn waiting(app: &AppHandle) -> bool {
    ["alt+space", "ctrl+space", "ctrl+alt+space", "win+shift+space"].into_iter().filter_map(shortcut).any(|s| app.global_shortcut().is_registered(s))
}

/// Sets the launcher's hotkey and where its window goes, or takes both away (hotkey None). Called by the main window on Apply.
#[tauri::command]
pub async fn set_launcher(app: AppHandle, hot: State<'_, Hot>, hotkey: Option<String>, place: Option<Place>) -> Result<(), String> {
    let keys = app.global_shortcut();
    // only the launcher's own keys: the keys a recipe waits for (events.rs) stay as they are
    for s in ["alt+space", "ctrl+space", "ctrl+alt+space", "win+shift+space"].into_iter().filter_map(shortcut) {
        if keys.is_registered(s) {
            keys.unregister(s).map_err(|e| e.to_string())?;
        }
    }
    let (Some(key), Some(place)) = (hotkey, place) else {
        return hide(&app, LABEL);
    };
    let s = shortcut(&key).ok_or("that hotkey isn't one a theme may use")?;
    // the window is made now, hidden, so the hotkey shows it at once
    dock::put(&app, &hot, LABEL, place, Some(Place { x: 0.0, y: 0.0, w: place.w, h: place.h }), true)?;
    hide(&app, LABEL)?;
    keys.register(s).map_err(|e| format!("couldn't take {key}: {} or another app uses it ({e})", if cfg!(target_os = "macos") { "macOS" } else { "Windows" }))
}

/// The hotkey was pressed: the launcher shows, empty and ready to type into; pressed again it goes away. One that's up but lost
/// the keyboard (Windows can refuse the focus) gets it back instead. The page stays loaded, so nothing typed at once is lost.
pub fn toggle(app: &AppHandle) {
    let Some(w) = app.get_webview_window(LABEL) else { return };
    if w.is_visible().unwrap_or(false) && w.is_focused().unwrap_or(false) {
        let _ = w.hide();
        return;
    }
    let _ = w.eval("window.launcherReset?.()"); // src/launcher-window.tsx: an empty search, the app list read again
    let _ = w.show();
    let _ = w.set_focus();
}

fn hide(app: &AppHandle, label: &str) -> Result<(), String> {
    match app.get_webview_window(label) {
        Some(w) => w.hide().map_err(|e| e.to_string()),
        None => Ok(()),
    }
}

/// The launcher or the Start panel puts itself away.
#[tauri::command]
pub fn hide_launcher(window: WebviewWindow) -> Result<(), String> {
    window.hide().map_err(|e| e.to_string())
}

/// Where the theme's Start panel opens, or None for a theme without one: the bar's Start button then opens Windows' own. Called by
/// the main window on Apply; the window is made now, hidden, so the button shows it at once.
#[tauri::command]
pub async fn set_start(app: AppHandle, hot: State<'_, Hot>, place: Option<Place>) -> Result<(), String> {
    let Some(place) = place else {
        hot.0.lock().map_err(|e| e.to_string())?.remove(START);
        return hide(&app, START);
    };
    dock::put(&app, &hot, START, place, Some(Place { x: 0.0, y: 0.0, w: place.w, h: place.h }), true)?;
    hide(&app, START)
}

/// The bar's Start button: the theme's Start panel opens, or goes away when it's up. False when the theme has none.
pub fn press_start(app: &AppHandle) -> bool {
    let set = app.state::<Hot>().0.lock().is_ok_and(|h| h.contains_key(START));
    let Some(w) = app.get_webview_window(START).filter(|_| set) else { return false };
    // pressing the button already took the panel away, because the click landed outside it: that press was to close it
    let just_left = START_LEFT.lock().ok().and_then(|mut l| l.take()).is_some_and(|t| t.elapsed() < Duration::from_millis(600));
    if w.is_visible().unwrap_or(false) {
        let _ = w.hide();
    } else if !just_left {
        let _ = w.eval("window.startReset?.()"); // src/start-window.tsx: an empty search, the app list read again
        let _ = w.show();
        let _ = w.set_focus();
    }
    true
}

/// A click anywhere else puts the launcher or the Start panel away, as Windows' own do.
pub fn left(w: &tauri::Window) {
    if w.label() == START && w.is_visible().unwrap_or(false) {
        if let Ok(mut l) = START_LEFT.lock() { *l = Some(Instant::now()) }
    }
    let _ = w.hide();
}

/// The names of the apps on this PC, A to Z.
// async, so reading a long list never stalls the other windows
#[tauri::command]
pub async fn find_apps(apps: State<'_, Apps>) -> Result<Vec<String>, String> {
    let mut found = all_apps();
    if found.is_empty() {
        found = start_menu().into_iter().map(|(n, p)| (n, p.to_string_lossy().into_owned())).collect();
    }
    let names = found.iter().map(|(n, _)| n.clone()).collect();
    *apps.0.lock().map_err(|e| e.to_string())? = found;
    Ok(names)
}

/// The icon of an app of the last find_apps list, as dock::pin_icon gives the dock's. By name, not place: the pages ask for icons
/// one after another, and the list may be read again meanwhile.
#[tauri::command]
pub async fn found_icon(apps: State<'_, Apps>, name: String, size: u32) -> Result<tauri::ipc::Response, String> {
    if !(16..=256).contains(&size) {
        return Err("no icon that size".into());
    }
    let at = apps.0.lock().map_err(|e| e.to_string())?.iter().find(|(n, _)| *n == name).map(|(_, at)| at.clone()).ok_or("no app there")?;
    let px = tauri::async_runtime::spawn_blocking(move || dock::icon_px(&at, size as i32)).await.map_err(|e| e.to_string())??;
    Ok(tauri::ipc::Response::new(px))
}

/// What open_app says when the app has been uninstalled since the list was read.
const GONE: &str = if cfg!(target_os = "macos") { "that app isn't on this Mac any more" } else { "that app isn't in the Start menu any more" };

const STORE: &str = r"shell:AppsFolder\";

/// Windows' own list of every app, the one its Start menu shows, Store apps too: names A to Z, one per name, each with its place in
/// that list, which opens it. Links to web pages and manuals that came with a program are left out.
#[cfg(windows)]
fn all_apps() -> Vec<(String, String)> {
    use windows::core::HSTRING;
    use windows::Win32::System::Com::{CoInitializeEx, CoTaskMemFree, COINIT_APARTMENTTHREADED};
    use windows::Win32::UI::Shell::{BHID_EnumItems, IEnumShellItems, IShellItem, SHCreateItemFromParsingName, SIGDN, SIGDN_NORMALDISPLAY, SIGDN_PARENTRELATIVEPARSING};
    let mut found = Vec::new();
    // SAFETY: COM is started on this thread first; every name Windows hands over is freed after it's copied
    unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED); // already started on this thread is fine
        let name = |i: &IShellItem, how: SIGDN| i.GetDisplayName(how).ok().map(|p| { let s = p.to_string().unwrap_or_default(); CoTaskMemFree(Some(p.0 as *const _)); s }).filter(|s| !s.is_empty());
        let Ok(folder) = SHCreateItemFromParsingName::<_, _, IShellItem>(&HSTRING::from("shell:AppsFolder"), None) else { return found };
        let Ok(items) = folder.BindToHandler::<_, IEnumShellItems>(None, &BHID_EnumItems) else { return found };
        loop {
            let mut one = [None];
            if items.Next(&mut one, None).is_err() { break }
            let Some(i) = one[0].take() else { break };
            if let (Some(n), Some(at)) = (name(&i, SIGDN_NORMALDISPLAY), name(&i, SIGDN_PARENTRELATIVEPARSING)) {
                if app_not_page(&n, &at) { found.push((n, format!("{STORE}{at}"))) }
            }
        }
    }
    found.sort_by_key(|(n, _)| n.to_lowercase());
    found.dedup_by(|a, b| a.0.eq_ignore_ascii_case(&b.0));
    found
}
#[cfg(target_os = "macos")]
fn all_apps() -> Vec<(String, String)> { crate::mac_apps::all_apps() }
#[cfg(all(not(windows), not(target_os = "macos")))]
fn all_apps() -> Vec<(String, String)> { Vec::new() }

#[cfg(any(windows, test))]
fn app_not_page(name: &str, at: &str) -> bool {
    let at = at.to_ascii_lowercase();
    !name.to_lowercase().starts_with("uninstall") && !at.starts_with("http") && ![".html", ".htm", ".chm", ".pdf", ".txt", ".url"].iter().any(|e| at.ends_with(e))
}

/// The Start menu's apps, yours and the ones for everyone on this PC, A to Z, one per name.
fn start_menu() -> Vec<(String, PathBuf)> {
    let mut found: Vec<(String, PathBuf)> = Vec::new();
    for root in ["ProgramData", "APPDATA"].iter().filter_map(|v| std::env::var_os(v)) {
        walk(&Path::new(&root).join(r"Microsoft\Windows\Start Menu\Programs"), 0, &mut found);
    }
    found.sort_by_key(|(n, _)| n.to_lowercase());
    found.dedup_by(|a, b| a.0.eq_ignore_ascii_case(&b.0));
    found
}

#[derive(serde::Serialize)]
pub struct StartApp {
    name: String,
    path: String,
}

/// For the main window's dock settings: the apps to pin with their paths (the Start menu's shortcuts, or a Mac's .app folders), so the
/// person can pin them. Only paths the dock would open (dock::pin_ok) are offered.
#[tauri::command]
pub async fn start_apps() -> Result<Vec<StartApp>, String> {
    Ok(pinnable()
        .into_iter()
        .map(|(name, p)| StartApp { name, path: p.to_string_lossy().into_owned() })
        .filter(|a| dock::pin_ok(&a.path))
        .collect())
}
#[cfg(target_os = "macos")]
fn pinnable() -> Vec<(String, PathBuf)> { all_apps().into_iter().map(|(n, p)| (n, PathBuf::from(p))).collect() }
#[cfg(not(target_os = "macos"))]
fn pinnable() -> Vec<(String, PathBuf)> { start_menu() }

/// The apps pinned to Windows' own taskbar, or in a Mac's own Dock, so Apply can put them on the dock too. Same checks as start_apps.
#[tauri::command]
pub async fn taskbar_pins(app: AppHandle) -> Result<Vec<StartApp>, String> {
    pinned_by_the_system(&app)
}
#[cfg(target_os = "macos")]
fn pinned_by_the_system(_: &AppHandle) -> Result<Vec<StartApp>, String> {
    Ok(crate::mac_apps::dock_pins().into_iter().map(|(name, path)| StartApp { name, path }).filter(|a| dock::pin_ok(&a.path)).collect())
}
#[cfg(not(target_os = "macos"))]
fn pinned_by_the_system(app: &AppHandle) -> Result<Vec<StartApp>, String> {
    let dir = app.path().data_dir().map_err(|e| e.to_string())?.join(r"Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar");
    let mut found = Vec::new();
    walk(&dir, 3, &mut found); // the pins sit right in the folder; nothing below it
    Ok(found.into_iter().map(|(name, p)| StartApp { name, path: p.to_string_lossy().into_owned() }).filter(|a| dock::pin_ok(&a.path)).collect())
}

fn walk(dir: &Path, depth: u8, found: &mut Vec<(String, PathBuf)>) {
    let Ok(items) = std::fs::read_dir(dir) else { return };
    for item in items.flatten() {
        let p = item.path();
        if p.is_dir() && depth < 3 {
            walk(&p, depth + 1, found);
        } else if p.extension().is_some_and(|e| e.eq_ignore_ascii_case("lnk")) {
            let name = p.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default();
            // "Uninstall X" shortcuts, not apps such as Revo Uninstaller
            if !name.is_empty() && !name.to_lowercase().starts_with("uninstall") {
                found.push((name, p));
            }
        }
    }
}

/// Opens the app in place `i` of the last find_apps list, and puts the window that asked away.
#[tauri::command]
pub async fn open_app(window: WebviewWindow, apps: State<'_, Apps>, i: usize) -> Result<(), String> {
    let (_, at) = apps.0.lock().map_err(|e| e.to_string())?.get(i).cloned().ok_or("no app there")?;
    start(at).await?;
    hide_launcher(window)
}

/// Starts an app from the list, on a thread of its own: Windows may take its time, never the window's thread's.
async fn start(at: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        if !at.starts_with(STORE) && !dock::is_app(&at) {
            return Err(GONE.into());
        }
        dock::open(&at)
    }).await.map_err(|e| e.to_string())?
}

/// Opens the app in place `i` of the last find_apps list for a recipe's app slot. The place comes from a name the person picked
/// from their own list; a recipe itself holds only the slot number. Unlike open_app, no window is put away.
#[tauri::command]
pub async fn open_slot(apps: State<'_, Apps>, i: usize) -> Result<(), String> {
    let (_, at) = apps.0.lock().map_err(|e| e.to_string())?.get(i).cloned().ok_or("no app there")?;
    start(at).await
}

/// Opens the app of that name in the last find_apps list, for the desk's Quick Launch widget: by name, as found_icon finds icons, so the
/// list being read again by another window meanwhile can never make it open a different app. The name is one the person picked.
#[tauri::command]
pub async fn open_found(apps: State<'_, Apps>, name: String) -> Result<(), String> {
    let at = apps.0.lock().map_err(|e| e.to_string())?.iter().find(|(n, _)| *n == name).map(|(_, at)| at.clone()).ok_or("no app there")?;
    start(at).await
}

/// Searches the web for what was typed, in the default browser, on one fixed search page. Only when the theme turns it on.
#[tauri::command]
pub async fn search_web(window: WebviewWindow, q: String) -> Result<(), String> {
    let q = q.trim();
    if q.is_empty() || q.chars().count() > 200 {
        return Err("type up to 200 characters to search for".into());
    }
    let at = format!("https://www.bing.com/search?q={}", encode(q));
    tauri::async_runtime::spawn_blocking(move || dock::open(&at)).await.map_err(|e| e.to_string())??;
    hide_launcher(window)
}

/// Percent-encodes everything but letters, digits and -_.~, so the typed words can only ever be the search words.
fn encode(s: &str) -> String {
    s.bytes().map(|b| if b.is_ascii_alphanumeric() || b"-_.~".contains(&b) { (b as char).to_string() } else { format!("%{b:02X}") }).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_themes_hotkeys() {
        for k in ["alt+space", "ctrl+space", "ctrl+alt+space", "win+shift+space"] {
            assert!(shortcut(k).is_some(), "{k}");
        }
        assert!(shortcut("ctrl+alt+delete").is_none());
    }

    #[test]
    fn typed_words_stay_search_words() {
        assert_eq!(encode("cats & dogs?#x=1"), "cats%20%26%20dogs%3F%23x%3D1");
        assert_eq!(encode("città"), "citt%C3%A0");
    }

    // reads this PC's real Start menu: on GitHub's Windows machines it has apps in it
    #[cfg(windows)]
    #[test]
    fn the_apps_to_pin_are_sorted_shortcuts_the_dock_opens() {
        let apps = tauri::async_runtime::block_on(start_apps()).unwrap();
        assert!(!apps.is_empty());
        assert!(apps.iter().all(|a| dock::pin_ok(&a.path) && a.path.to_lowercase().ends_with(".lnk")));
        assert!(apps.windows(2).all(|w| w[0].name.to_lowercase() <= w[1].name.to_lowercase()), "A to Z");
    }

    // reads this Mac's real apps: every Mac has Finder, an .app the dock opens
    #[cfg(target_os = "macos")]
    #[test]
    fn the_apps_to_pin_are_sorted_app_bundles_the_dock_opens() {
        let apps = tauri::async_runtime::block_on(start_apps()).unwrap();
        assert!(apps.iter().any(|a| a.name == "Finder"));
        assert!(apps.iter().all(|a| dock::pin_ok(&a.path) && a.path.ends_with(".app")));
        assert!(apps.windows(2).all(|w| w[0].name.to_lowercase() <= w[1].name.to_lowercase()), "A to Z");
    }

    #[test]
    fn manuals_and_web_links_are_not_apps() {
        assert!(app_not_page("Discord", "com.squirrel.Discord.Discord"));
        assert!(app_not_page("HTML Editor", "C:\\editor.exe"));
        for (n, at) in [("Git FAQs", "https://gitforwindows.org/faq"), ("Python Manuals", "C:\\py\\Doc\\index.HTML"), ("Uninstall Thing", "C:\\thing.exe")] {
            assert!(!app_not_page(n, at), "{n}");
        }
    }

    // reads this PC's real list of apps: every Windows has Settings in it, a Store app no shortcut leads to
    #[cfg(windows)]
    #[test]
    fn windows_own_list_has_store_apps_with_icons() {
        let apps = all_apps();
        assert!(apps.windows(2).all(|w| w[0].0.to_lowercase() <= w[1].0.to_lowercase()), "A to Z");
        let (_, at) = apps.iter().find(|(_, at)| at.contains("windows.immersivecontrolpanel")).expect("Settings is there");
        assert!(dock::icon_px(at, 48).is_ok());
    }
}
