//! How the theme's parts behave on the real screen, apart from how they look: live readings for the bar, stepping aside while
//! something is full screen, and starting with Windows. All of it is yours to switch in Settings; a theme file can't set any of it.

use serde::Serialize;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Instant;
use sysinfo::{Networks, System};
use tauri::{AppHandle, Manager, State};

/// The readings from last time: the processor and the network are both measured between two looks.
pub struct Gauge(pub Mutex<Option<(System, Networks, Instant)>>);

#[derive(Debug, Serialize)]
pub struct Stats {
    cpu: u8,
    memory: u8,
    /// Bytes a second.
    down: u64,
    up: u64,
}

/// How busy this PC is, for the bar's readings. Nothing is kept and nothing leaves the PC. The first look only sets the start, so it says None.
#[tauri::command]
pub async fn pc_stats(gauge: State<'_, Gauge>) -> Result<Option<Stats>, String> {
    let mut g = gauge.0.lock().map_err(|e| e.to_string())?;
    let first = g.is_none();
    if first {
        let said = |e| format!("Windows didn't say how busy it is ({e})");
        *g = Some((System::new().map_err(said)?, Networks::new_with_refreshed_list().map_err(said)?, Instant::now()));
    }
    let Some((sys, nets, at)) = g.as_mut() else { return Ok(None) };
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
    Ok(Some(Stats {
        cpu: sys.global_cpu_usage().round().clamp(0.0, 100.0) as u8,
        memory: share(sys.used_memory(), sys.total_memory()),
        down: most(|n| n.received()),
        up: most(|n| n.transmitted()),
    }))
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
        let mut was = false;
        loop {
            std::thread::sleep(std::time::Duration::from_secs(1));
            let full = STEP_ASIDE.load(Ordering::SeqCst) && full_screen();
            if !full && !was {
                continue;
            }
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
            }
        }
    });
}
#[cfg(not(windows))]
pub fn watch_full_screen(_: AppHandle) {}

/// Windows' own word for it: a full-screen app, a full-screen game, or presentation mode.
#[cfg(windows)]
fn full_screen() -> bool {
    use windows_sys::Win32::UI::Shell::{SHQueryUserNotificationState, QUNS_BUSY, QUNS_PRESENTATION_MODE, QUNS_RUNNING_D3D_FULL_SCREEN};
    let mut s = 0;
    // SAFETY: `s` is a live local for the whole call
    unsafe { SHQueryUserNotificationState(&mut s) == 0 && matches!(s, QUNS_BUSY | QUNS_RUNNING_D3D_FULL_SCREEN | QUNS_PRESENTATION_MODE) }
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

/// Whether Windows starts QloudUI when you sign in, read from Windows' own list, with what you switched off in Task Manager.
#[tauri::command]
pub fn starts_with_windows() -> bool {
    #[cfg(windows)]
    return run_key::has(NAME);
    #[cfg(not(windows))]
    false
}

#[tauri::command]
pub fn start_with_windows(on: bool) -> Result<(), String> {
    #[cfg(windows)]
    {
        if !on && !run_key::has(NAME) {
            return Ok(());
        }
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        run_key::set(NAME, on.then(|| format!("\"{}\" {QUIET}", exe.display())).as_deref())
    }
    #[cfg(not(windows))]
    Err(format!("starting by itself works on Windows only ({on})"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn memory_is_a_share_of_the_whole() {
        assert_eq!((share(8, 16), share(0, 16), share(16, 16), share(20, 16), share(1, 0)), (50, 0, 100, 100, 0));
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
