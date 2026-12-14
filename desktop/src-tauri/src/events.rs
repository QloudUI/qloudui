//! The small native layer plugin recipes share (docs/catalogue-plan.md, sections 7 and 9). Each thing a recipe can ask of Windows is
//! one fixed command here or in media.rs, open_apps.rs and launcher.rs; no recipe supplies a path, a command line or a window. Windows
//! only: elsewhere the commands answer that they don't work there, so the app still builds and runs on a Mac or Linux.
//!  - keep the PC awake (a thread that holds Windows' "system required" state for as long as it is asked to)
//!  - the keys a recipe may wait for: Ctrl + Alt + 1 to 9, kept apart from the launcher's own key
//!  - whether to tell the pages when a full-screen app starts or ends (the check itself is desk.rs, once a second as before)

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{AppHandle, Emitter};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut};

/// The keys a recipe may ask for (the same list as src/schema/catalogue.ts, HOTKEYS).
pub const KEYS: [&str; 9] = [
    "ctrl+alt+1", "ctrl+alt+2", "ctrl+alt+3", "ctrl+alt+4", "ctrl+alt+5", "ctrl+alt+6", "ctrl+alt+7", "ctrl+alt+8", "ctrl+alt+9",
];
const DIGITS: [Code; 9] = [Code::Digit1, Code::Digit2, Code::Digit3, Code::Digit4, Code::Digit5, Code::Digit6, Code::Digit7, Code::Digit8, Code::Digit9];

pub fn recipe_shortcut(key: &str) -> Option<Shortcut> {
    let i = KEYS.iter().position(|k| *k == key)?;
    Some(Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), DIGITS[i]))
}
/// Which recipe key this is, or None when it is the launcher's.
pub fn key_of(s: &Shortcut) -> Option<&'static str> {
    KEYS.into_iter().find(|k| recipe_shortcut(k).as_ref() == Some(s))
}
/// A recipe key was pressed: the main window, which runs the recipes, is told which.
pub fn hotkey(app: &AppHandle, key: &str) {
    let _ = app.emit("qloud-hotkey", key);
}

/// Waits for exactly these keys (none: gives them all back). Keys that aren't on the list are refused; one Windows or another app
/// already holds is said, and the others still work.
#[tauri::command]
pub async fn set_recipe_keys(app: AppHandle, keys: Vec<String>) -> Result<(), String> {
    let g = app.global_shortcut();
    let mut said = Vec::new();
    for s in KEYS.into_iter().filter_map(recipe_shortcut) {
        if g.is_registered(s) {
            let _ = g.unregister(s);
        }
    }
    for k in keys.iter().take(KEYS.len()) {
        let Some(s) = recipe_shortcut(k) else {
            said.push(format!("{k} isn't a key recipes may use"));
            continue;
        };
        if let Err(e) = g.register(s) {
            said.push(format!("couldn't take {k}: Windows or another app uses it ({e})"));
        }
    }
    if said.is_empty() { Ok(()) } else { Err(said.join("; ")) }
}

/// Whether the pages are told when a full-screen app starts or ends. Off, the check in desk.rs only runs for stepping aside.
pub static TELL_FULL: AtomicBool = AtomicBool::new(false);
#[tauri::command]
pub fn watch_fullscreen(on: bool) {
    TELL_FULL.store(on, Ordering::SeqCst);
}
/// A full-screen app started or ended (called from desk.rs, once per change).
pub fn full_screen_changed(app: &AppHandle, full: bool) {
    let _ = app.emit("qloud-fullscreen", full);
}

/// Keeps the PC and its screen awake while on, until off or the app ends. Windows holds the state for the thread that set it, so one
/// thread sets and clears it, and sleeps between asks.
#[tauri::command]
pub fn keep_awake(on: bool) -> Result<(), String> {
    #[cfg(windows)]
    {
        awake::set(on);
        Ok(())
    }
    #[cfg(not(windows))]
    Err(format!("keeping the PC awake works on Windows only ({on})"))
}

#[cfg(windows)]
mod awake {
    use std::sync::{Condvar, Mutex, Once};
    use windows_sys::Win32::System::Power::{SetThreadExecutionState, ES_CONTINUOUS, ES_DISPLAY_REQUIRED, ES_SYSTEM_REQUIRED};

    static WANT: (Mutex<bool>, Condvar) = (Mutex::new(false), Condvar::new());
    static START: Once = Once::new();

    pub fn set(on: bool) {
        START.call_once(|| {
            std::thread::spawn(worker);
        });
        *WANT.0.lock().unwrap_or_else(|e| e.into_inner()) = on;
        WANT.1.notify_all();
    }

    fn worker() {
        let mut held = false;
        let mut want = WANT.0.lock().unwrap_or_else(|e| e.into_inner());
        loop {
            if *want != held {
                held = *want;
                // SAFETY: a plain call that sets this thread's own state; ES_CONTINUOUS keeps it until the next call or the thread ends
                unsafe { SetThreadExecutionState(if held { ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED } else { ES_CONTINUOUS }) };
            }
            want = WANT.1.wait(want).unwrap_or_else(|e| e.into_inner());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_nine_keys_on_the_list_are_recipe_keys() {
        for k in KEYS {
            let s = recipe_shortcut(k).expect(k);
            assert_eq!(key_of(&s), Some(k));
        }
        assert!(recipe_shortcut("ctrl+alt+0").is_none());
        assert!(recipe_shortcut("alt+space").is_none());
        // the launcher's own keys are never taken for a recipe's
        assert!(["alt+space", "ctrl+space", "ctrl+alt+space", "win+shift+space"].into_iter().filter_map(crate::launcher::shortcut).all(|s| key_of(&s).is_none()));
    }
}
