//! How the theme's parts behave on the real screen, apart from how they look: live readings for the bar, stepping aside while
//! something is full screen, and starting with Windows. All of it is yours to switch in Settings; a theme file can't set any of it.

use serde::Serialize;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Instant;
use sysinfo::{Networks, System};
use tauri::{AppHandle, Emitter, Manager, State};

/// The readings from last time: the processor and the network are both measured between two looks.
pub struct Gauge(pub Mutex<Looked>);
type Looked = Option<(System, Networks, Instant, Option<Stats>)>;
/// The bar, the dock and each widget ask on their own. Two looks this close together measure next to nothing, so the second gets the first's answer.
const FRESH: std::time::Duration = std::time::Duration::from_millis(900);

#[derive(Debug, Clone, Copy, Serialize)]
pub struct Stats {
    cpu: u8,
    memory: u8,
    /// How full the system drive is, in percent. Only read when asked (0 otherwise), so nothing walks the drives unless a widget shows it.
    disk: u8,
    /// Bytes a second.
    down: u64,
    up: u64,
}

/// How busy this PC is, for the bar's readings. Nothing is kept and nothing leaves the PC. The first look only sets the start, so it says None.
#[tauri::command]
pub async fn pc_stats(gauge: State<'_, Gauge>, disk: Option<bool>) -> Result<Option<Stats>, String> {
    let mut g = gauge.0.lock().map_err(|e| e.to_string())?;
    look(&mut g, disk.unwrap_or(false))
}

fn look(g: &mut Looked, disk: bool) -> Result<Option<Stats>, String> {
    let first = g.is_none();
    if first {
        let said = |e| format!("Windows didn't say how busy it is ({e})");
        *g = Some((System::new().map_err(said)?, Networks::new_with_refreshed_list().map_err(said)?, Instant::now(), None));
    }
    let Some((sys, nets, at, last)) = g.as_mut() else { return Ok(None) };
    let drive = || if disk { system_drive_used() } else { 0 };
    if !first && at.elapsed() < FRESH {
        return Ok(last.map(|s| Stats { disk: drive(), ..s }));
    }
    sys.refresh_cpu_usage();
    sys.refresh_memory();
    nets.refresh(true);
    let secs = at.elapsed().as_secs_f64().max(0.2);
    *at = Instant::now();
    if first {
        return Ok(None);
    }
    // the busiest connection, not the sum: Windows lists one cable or antenna several times over (filters, virtual switches)
    let most = |f: fn(&sysinfo::NetworkData) -> u64| (nets.values().map(f).max().unwrap_or(0) as f64 / secs) as u64;
    *last = Some(Stats {
        cpu: sys.global_cpu_usage().round().clamp(0.0, 100.0) as u8,
        memory: share(sys.used_memory(), sys.total_memory()),
        disk: 0,
        down: most(|n| n.received()),
        up: most(|n| n.transmitted()),
    });
    Ok(last.map(|s| Stats { disk: drive(), ..s }))
}

/// How full the drive Windows lives on is (C:, or the biggest drive when there is no C:).
fn system_drive_used() -> u8 {
    // sysinfo 0.40 hands the drive list back as a Result.
    let Ok(disks) = sysinfo::Disks::new_with_refreshed_list() else { return 0 };
    let list: &[sysinfo::Disk] = &disks; // 0.40: Disks reads as a slice, there is no list()
    let pick = list.iter().find(|d| d.mount_point().to_string_lossy().to_uppercase().starts_with("C:")).or_else(|| list.iter().max_by_key(|d| d.total_space()));
    pick.map_or(0, |d| share(d.total_space().saturating_sub(d.available_space()), d.total_space()))
}

fn share(used: u64, total: u64) -> u8 {
    if total == 0 { 0 } else { (used as f64 / total as f64 * 100.0).round().clamp(0.0, 100.0) as u8 }
}

/// Whether the parts step aside, as Settings says.
static STEP_ASIDE: AtomicBool = AtomicBool::new(true);
/// The parts the theme has on the screen, whether they show right now or stepped aside: show and hide keep it, so a part taken down
/// during a game stays down after it, and closing the main window during one doesn't end the app.
static UP: Mutex<Vec<&'static str>> = Mutex::new(Vec::new());
const PARTS: [&str; 4] = [crate::taskbar::LABEL, crate::dock::LABEL, "island", "desk"];

pub fn part_up(label: &str, up: bool) {
    let (Some(l), Ok(mut on)) = (PARTS.into_iter().find(|p| *p == label), UP.lock()) else { return };
    on.retain(|x| *x != l);
    if up { on.push(l) }
}
fn parts_up() -> Vec<&'static str> {
    UP.lock().map(|u| u.clone()).unwrap_or_default()
}
pub fn any_up() -> bool {
    !parts_up().is_empty()
}
pub fn is_up(label: &str) -> bool {
    parts_up().contains(&label)
}

#[tauri::command]
pub fn set_aside(on: bool) {
    STEP_ASIDE.store(on, Ordering::SeqCst);
}

/// Hides the bar, the dock, the island and the desk while a game, a film or a slide show fills the screen, as Windows' own taskbar
/// does, and brings back the ones the theme still has after. Windows is asked once a second, and one put up during a game goes too.
#[cfg(windows)]
pub fn watch_full_screen(app: AppHandle) {
    use windows_sys::Win32::UI::WindowsAndMessaging::{IsWindowVisible, ShowWindowAsync, SW_HIDE, SW_SHOWNOACTIVATE};
    std::thread::spawn(move || {
        let (mut was, mut seen) = (false, false);
        // what recipes are told (events.rs): the same check, twice the same before it counts, and only while a recipe asks
        let (mut raw_seen, mut told) = (false, false);
        loop {
            std::thread::sleep(std::time::Duration::from_secs(1));
            crate::taskbar::keep_away();
            crate::dock::watch_front(&app);
            crate::live::watch(&app);
            // the screens changed or Explorer started again: put the parts up again, once nothing is full screen (a game may change the resolution)
            if !was && crate::taskbar::RELAY.swap(false, Ordering::SeqCst) {
                let _ = app.emit_to("main", "screens-changed", ());
            }
            let (aside, tell) = (STEP_ASIDE.load(Ordering::SeqCst), crate::events::TELL_FULL.load(Ordering::SeqCst));
            let raw = (aside || tell) && full_screen();
            if tell {
                if raw == raw_seen && raw != told {
                    told = raw;
                    crate::events::full_screen_changed(&app, raw);
                }
            } else {
                told = false;
            }
            raw_seen = raw;
            let now = aside && raw;
            // twice the same before anything moves: a screenshot tool isn't a film, and a quick Alt + Tab isn't the end of a game
            let steady = now == seen;
            seen = now;
            if !steady || (!now && !was) {
                continue;
            }
            let full = now;
            was = full;
            for label in parts_up() {
                let Some(w) = app.get_webview_window(label) else { continue };
                let Ok(h) = w.hwnd() else { continue };
                // SAFETY: plain calls on this app's own window; Async, so a busy window can't hold this thread up. Coming back
                // doesn't activate it, so the app you're in keeps the keyboard.
                unsafe {
                    if (IsWindowVisible(h.0 as _) != 0) == full {
                        ShowWindowAsync(h.0 as _, if full { SW_HIDE } else { SW_SHOWNOACTIVATE });
                    }
                }
                if !full && label == "desk" {
                    crate::dock::to_bottom(&w); // shown again, it would sit over your apps
                }
                let _ = app.emit_to(label, "part-awake", !full); // its page asks Windows nothing while it's away (src/part-awake.ts)
            }
        }
    });
}
#[cfg(not(windows))]
pub fn watch_full_screen(_: AppHandle) {}

/// A game, a film or a slide show has the main screen: the window in front covers all of it and has no frame. Windows' own word
/// (QUNS_BUSY) isn't enough: it also says so for a plain maximised window (seen on Windows 11, build 26300).
/// shortcut: a Store app's full screen may keep its frame and go unseen; ask Windows per app if someone reports one.
#[cfg(windows)]
fn full_screen() -> bool {
    use windows_sys::Win32::Foundation::RECT;
    use windows_sys::Win32::UI::Shell::{SHQueryUserNotificationState, QUNS_PRESENTATION_MODE, QUNS_RUNNING_D3D_FULL_SCREEN};
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetClassNameW, GetForegroundWindow, GetSystemMetrics, GetWindowLongW, GetWindowRect, GWL_STYLE, SM_CXSCREEN, SM_CYSCREEN, WS_CAPTION, WS_THICKFRAME};
    // SAFETY: every pointer is to a live local with its own size; a window that just closed makes the calls fail, nothing more
    unsafe {
        let mut s = 0;
        if SHQueryUserNotificationState(&mut s) == 0 && matches!(s, QUNS_RUNNING_D3D_FULL_SCREEN | QUNS_PRESENTATION_MODE) {
            return true;
        }
        let h = GetForegroundWindow();
        let (mut r, mut class) = (RECT { left: 0, top: 0, right: 0, bottom: 0 }, [0u16; 64]);
        if h.is_null() || GetWindowRect(h, &mut r) == 0 {
            return false;
        }
        let n = GetClassNameW(h, class.as_mut_ptr(), class.len() as i32).max(0) as usize;
        // a maximised app that draws its own title bar still has the edges you resize it by; a full-screen one gives up both
        let style = GetWindowLongW(h, GWL_STYLE) as u32;
        let framed = style & WS_CAPTION == WS_CAPTION || style & WS_THICKFRAME != 0;
        fills([r.left, r.top, r.right, r.bottom], framed, &String::from_utf16_lossy(&class[..n]), (GetSystemMetrics(SM_CXSCREEN), GetSystemMetrics(SM_CYSCREEN)))
    }
}

/// The main screen starts at 0, 0. The desktop, Alt + Tab, Start and search cover it too, but they're Windows itself.
#[cfg(any(windows, test))]
fn fills(r: [i32; 4], framed: bool, class: &str, screen: (i32, i32)) -> bool {
    const WINDOWS: [&str; 5] = ["Progman", "WorkerW", "XamlExplorerHostIslandWindow", "MultitaskingViewFrame", "Windows.UI.Core.CoreWindow"];
    !framed && !WINDOWS.contains(&class) && r[0] <= 0 && r[1] <= 0 && r[2] >= screen.0 && r[3] >= screen.1
}

/// Windows starts the app with this: no window, only the parts you applied.
pub const QUIET: &str = "--quiet";
/// Tauri's uninstaller takes out the start-up entry with this name (the product's), so it must stay the same.
#[cfg(windows)]
const NAME: &str = "QloudUI";

#[cfg(windows)]
mod run_key {
    use windows_sys::Win32::System::Registry::{RegDeleteKeyValueW, RegGetValueW, RegSetKeyValueW, HKEY_CURRENT_USER, REG_SZ, RRF_RT_REG_BINARY, RRF_RT_REG_SZ};
    const KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
    /// Where Task Manager and Windows' Settings note an entry they switched off, leaving the entry itself in place.
    const SWITCHED: &str = r"Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run";
    fn wide(s: &str) -> Vec<u16> { s.encode_utf16().chain(Some(0)).collect() }

    #[cfg(test)]
    pub fn switch_off(name: &str) {
        let (key, name, note) = (wide(SWITCHED), wide(name), [3u8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
        // SAFETY: as in `set`
        unsafe { RegSetKeyValueW(HKEY_CURRENT_USER, key.as_ptr(), name.as_ptr(), windows_sys::Win32::System::Registry::REG_BINARY, note.as_ptr() as _, 12) };
    }
    /// There, and not switched off in Task Manager or Windows' Settings: an odd first byte there means off.
    pub fn has(name: &str) -> bool {
        let (key, switched, name) = (wide(KEY), wide(SWITCHED), wide(name));
        let (mut note, mut size) = ([0u8; 12], 12u32);
        // SAFETY: the strings end in a 0 and outlive the calls; `size` is the buffer's own, and a longer note is refused, not cut
        unsafe {
            RegGetValueW(HKEY_CURRENT_USER, key.as_ptr(), name.as_ptr(), RRF_RT_REG_SZ, std::ptr::null_mut(), std::ptr::null_mut(), std::ptr::null_mut()) == 0
                && !(RegGetValueW(HKEY_CURRENT_USER, switched.as_ptr(), name.as_ptr(), RRF_RT_REG_BINARY, std::ptr::null_mut(), note.as_mut_ptr() as _, &mut size) == 0 && note[0] & 1 == 1)
        }
    }
    pub fn set(name: &str, value: Option<&str>) -> Result<(), String> {
        let (key, switched, name) = (wide(KEY), wide(SWITCHED), wide(name));
        // SAFETY: the strings end in a 0 and outlive the calls; the size given is the value's own, in bytes
        let r = unsafe {
            RegDeleteKeyValueW(HKEY_CURRENT_USER, switched.as_ptr(), name.as_ptr()); // no note means on; often there's none to remove
            match value.map(wide) {
                Some(v) => RegSetKeyValueW(HKEY_CURRENT_USER, key.as_ptr(), name.as_ptr(), REG_SZ, v.as_ptr() as _, (v.len() * 2) as u32),
                None => RegDeleteKeyValueW(HKEY_CURRENT_USER, key.as_ptr(), name.as_ptr()),
            }
        };
        if r == 0 { Ok(()) } else { Err(format!("Windows didn't save it (error {r})")) }
    }
}

/// Opening at login on a Mac: a file in the person's own LaunchAgents folder that macOS reads at login. There means on, gone means off.
// shortcut: macOS' own switch for it (System Settings, General, Login Items) isn't read back; ask SMAppService if people mix the two up
#[cfg(any(target_os = "macos", test))]
mod agent {
    use std::path::Path;
    pub const FILE: &str = "Library/LaunchAgents/dev.crackedui.desktop.plist";

    /// Interactive: without it macOS holds the app back as background work.
    fn text(exe: &str) -> String {
        let exe = exe.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;");
        format!(r#"<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key>
	<string>dev.crackedui.desktop</string>
	<key>ProgramArguments</key>
	<array>
		<string>{exe}</string>
		<string>{}</string>
	</array>
	<key>RunAtLoad</key>
	<true/>
	<key>ProcessType</key>
	<string>Interactive</string>
</dict>
</plist>
"#, super::QUIET)
    }
    /// False for a place that's gone at the next login: the disk image the app came on, or the temporary one macOS runs an app from
    /// until it's moved out of Downloads.
    fn stays(exe: &str) -> bool {
        !exe.starts_with("/Volumes/") && !exe.contains("/AppTranslocation/") && !exe.contains(char::is_control)
    }
    /// The file is there and starts this very app, not a copy that has moved since.
    pub fn has(file: &Path, exe: &str) -> bool {
        std::fs::read_to_string(file).is_ok_and(|s| s == text(exe))
    }
    pub fn set(file: &Path, exe: &str, on: bool) -> Result<(), String> {
        if !on {
            return match std::fs::remove_file(file) {
                Err(e) if e.kind() != std::io::ErrorKind::NotFound => Err(e.to_string()),
                _ => Ok(()),
            };
        }
        if !stays(exe) {
            return Err("QloudUI isn't in the Applications folder yet".into());
        }
        if let Some(dir) = file.parent() { std::fs::create_dir_all(dir).map_err(|e| e.to_string())?; }
        std::fs::write(file, text(exe)).map_err(|e| e.to_string())
    }
    #[cfg(target_os = "macos")]
    pub fn here() -> Option<(std::path::PathBuf, String)> {
        Some((Path::new(&std::env::var_os("HOME")?).join(FILE), std::env::current_exe().ok()?.to_str()?.to_string()))
    }
}

/// Whether Windows starts QloudUI when you sign in, read from Windows' own list, with what you switched off in Task Manager. On a
/// Mac, whether it opens at login.
#[tauri::command(async)] // Windows may take a moment to answer for the Store copy
pub fn starts_with_windows() -> bool {
    #[cfg(windows)]
    return if crate::store::here() { crate::store::starts() } else { run_key::has(NAME) };
    #[cfg(target_os = "macos")]
    return agent::here().is_some_and(|(file, exe)| agent::has(&file, &exe));
    #[cfg(not(any(windows, target_os = "macos")))]
    false
}

#[tauri::command(async)]
pub fn start_with_windows(on: bool) -> Result<(), String> {
    #[cfg(windows)]
    {
        if crate::store::here() {
            return crate::store::start(on);
        }
        if !on && !run_key::has(NAME) {
            return Ok(());
        }
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        run_key::set(NAME, on.then(|| format!("\"{}\" {QUIET}", exe.display())).as_deref())
    }
    #[cfg(target_os = "macos")]
    {
        let (file, exe) = agent::here().ok_or("couldn't tell where QloudUI is")?;
        agent::set(&file, &exe, on)
    }
    #[cfg(not(any(windows, target_os = "macos")))]
    Err(format!("starting by itself works on Windows and Mac only ({on})"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn memory_is_a_share_of_the_whole() {
        assert_eq!((share(8, 16), share(0, 16), share(16, 16), share(20, 16), share(1, 0)), (50, 0, 100, 100, 0));
    }

    #[test]
    fn two_parts_asking_at_once_get_the_same_reading() {
        let mut g = None;
        assert!(look(&mut g, false).unwrap().is_none()); // the first look only sets the start
        assert!(look(&mut g, true).unwrap().is_none()); // a second widget, right after: nothing measured yet, so nothing is said
        std::thread::sleep(FRESH);
        let (bar, dock) = (look(&mut g, false).unwrap().unwrap(), look(&mut g, true).unwrap().unwrap());
        assert_eq!((bar.cpu, bar.memory, bar.down, bar.up), (dock.cpu, dock.memory, dock.down, dock.up));
        assert!(bar.memory > 0 && bar.disk == 0 && dock.disk > 0);
    }

    #[cfg(windows)]
    #[test]
    fn the_start_up_entry_goes_in_and_comes_out() {
        let name = "QloudUI test entry"; // never the real one
        assert!(!run_key::has(name));
        run_key::set(name, Some("\"C:\\nowhere\\app.exe\" --quiet")).unwrap();
        assert!(run_key::has(name));
        run_key::switch_off(name); // as Task Manager does
        assert!(!run_key::has(name));
        run_key::set(name, Some("\"C:\\nowhere\\app.exe\" --quiet")).unwrap(); // on again, from here
        assert!(run_key::has(name));
        run_key::set(name, None).unwrap();
        assert!(!run_key::has(name));
    }

    #[test]
    fn opening_at_login_on_a_mac_is_one_file_that_comes_and_goes() {
        let home = std::env::temp_dir().join(format!("qloudui-agent-{}", std::process::id())); // never the real one
        let (file, exe) = (home.join(agent::FILE), "/Applications/Tom & <Jerry>/QloudUI.app/Contents/MacOS/crackedui-desktop");
        assert!(!agent::has(&file, exe));
        agent::set(&file, exe, false).unwrap(); // off when it's off already is fine
        agent::set(&file, exe, true).unwrap(); // makes the folder too: a new Mac has none
        assert!(agent::has(&file, exe));
        assert!(!agent::has(&file, "/Applications/QloudUI.app/Contents/MacOS/crackedui-desktop")); // the app has moved since
        let text = std::fs::read_to_string(&file).unwrap();
        assert!(text.contains("<string>/Applications/Tom &amp; &lt;Jerry&gt;/QloudUI.app/Contents/MacOS/crackedui-desktop</string>\n\t\t<string>--quiet</string>"));
        #[cfg(target_os = "macos")] // Apple's own reader takes it
        assert!(std::process::Command::new("plutil").arg("-lint").arg(&file).status().unwrap().success());
        agent::set(&file, exe, false).unwrap();
        assert!(!file.exists());
        for gone in ["/Volumes/QloudUI/QloudUI.app/Contents/MacOS/x", "/private/var/folders/a/T/AppTranslocation/B/d/QloudUI.app/Contents/MacOS/x", "/Applications/a\nb"] {
            assert!(agent::set(&file, gone, true).is_err() && !file.exists(), "{gone}");
        }
        std::fs::remove_dir_all(&home).unwrap();
    }

    #[test]
    fn only_a_window_over_the_whole_screen_without_a_frame_is_full_screen() {
        let screen = (1920, 1080);
        assert!(fills([0, 0, 1920, 1080], false, "Chrome_WidgetWin_1", screen)); // a film in the browser
        assert!(!fills([-11, -11, 1931, 1019], true, "Chrome_WidgetWin_1", screen)); // maximised, as measured on a real PC
        assert!(!fills([-11, -11, 1931, 1091], true, "Chrome_WidgetWin_1", screen)); // maximised over a taskbar that hides itself
        assert!(!fills([0, 0, 1920, 1080], false, "WorkerW", screen)); // the desktop
        assert!(!fills([1920, 0, 3840, 1080], false, "UnityWndClass", screen)); // a game on the second screen
    }

    #[test]
    fn a_part_taken_down_stays_down_and_only_the_themes_parts_count() {
        part_up("dock", true); part_up("desk", true); part_up("dock", true); part_up("main", true);
        assert_eq!(parts_up(), ["desk", "dock"]);
        part_up("dock", false);
        assert_eq!(parts_up(), ["desk"]);
        assert!(any_up());
        part_up("desk", false);
        assert!(!any_up());
    }
}
