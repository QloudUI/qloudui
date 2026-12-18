//! The icons on the Windows desktop: how many files sit there, and whether their icons show. Before Apply, the app asks whether to
//! keep them; "hide" turns off the icons, the same as right-click on the desktop, View, Show desktop icons. The files never move.

use tauri::{AppHandle, Manager};

#[derive(serde::Serialize)]
pub struct DeskState {
    files: u32,
    shown: bool,
}

/// How many files and shortcuts are on the desktop (yours and every user's), and whether their icons show now. Async, as is
/// show_desktop_icons: reading the folders and asking Explorer can take a while, never on the window's thread.
#[tauri::command]
pub async fn desktop_state(app: AppHandle) -> Result<DeskState, String> {
    // before the folder is read: a Mac asks the person to allow that and the app stands still until they answer, all for icons it can't hide
    if !cfg!(windows) {
        return Err("hiding desktop icons works on Windows only".into());
    }
    let mine = app.path().desktop_dir().map_err(|e| e.to_string())?;
    let all = std::env::var_os("PUBLIC").map(|p| std::path::Path::new(&p).join("Desktop"));
    let files = [Some(mine), all].into_iter().flatten().filter_map(|d| std::fs::read_dir(d).ok())
        .flat_map(|items| items.flatten())
        .filter(|i| !i.file_name().eq_ignore_ascii_case("desktop.ini") && !hidden(i))
        .count() as u32;
    Ok(DeskState { files, shown: shown()? })
}

/// Hidden files never show on the desktop, so they don't count.
#[cfg(windows)]
fn hidden(i: &std::fs::DirEntry) -> bool {
    use std::os::windows::fs::MetadataExt;
    const FILE_ATTRIBUTE_HIDDEN: u32 = 2;
    i.metadata().is_ok_and(|m| m.file_attributes() & FILE_ATTRIBUTE_HIDDEN != 0)
}
#[cfg(not(windows))]
fn hidden(i: &std::fs::DirEntry) -> bool { i.file_name().to_string_lossy().starts_with('.') }

/// Shows or hides the desktop's icons. Explorer remembers the choice itself, as when it's made by hand.
#[tauri::command]
pub async fn show_desktop_icons(show: bool) -> Result<(), String> {
    if shown()? != show {
        toggle()?;
    }
    Ok(())
}

#[cfg(windows)]
pub(crate) mod win {
    use windows_sys::Win32::Foundation::{BOOL, HWND, LPARAM};
    use windows_sys::Win32::UI::WindowsAndMessaging::{EnumWindows, FindWindowExW, FindWindowW};

    pub fn wide(s: &str) -> Vec<u16> {
        s.encode_utf16().chain(Some(0)).collect()
    }
    /// The desktop's view: under Progman, or under one of the WorkerW windows when a wallpaper changer or a newer Windows moved it.
    pub fn view() -> HWND {
        let (progman, cls) = (wide("Progman"), wide("SHELLDLL_DefView"));
        // SAFETY: the class names are NUL-terminated and live for each call
        let v = unsafe { FindWindowExW(FindWindowW(progman.as_ptr(), std::ptr::null()), std::ptr::null_mut(), cls.as_ptr(), std::ptr::null()) };
        if !v.is_null() {
            return v;
        }
        unsafe extern "system" fn each(w: HWND, out: LPARAM) -> BOOL {
            let cls = wide("SHELLDLL_DefView");
            // SAFETY: w comes from EnumWindows, and out is the HWND that view() passed in
            unsafe {
                let v = FindWindowExW(w, std::ptr::null_mut(), cls.as_ptr(), std::ptr::null());
                if v.is_null() { return 1 }
                *(out as *mut HWND) = v;
            }
            0
        }
        let mut found: HWND = std::ptr::null_mut();
        // SAFETY: the callback only writes the HWND through the pointer, which outlives the call
        unsafe { EnumWindows(Some(each), &mut found as *mut HWND as LPARAM) };
        found
    }
}

#[cfg(windows)]
pub(crate) fn shown() -> Result<bool, String> {
    use windows_sys::Win32::UI::WindowsAndMessaging::{FindWindowExW, IsWindowVisible};
    let v = win::view();
    if v.is_null() {
        return Err("Windows' desktop wasn't found".into());
    }
    let list = win::wide("SysListView32");
    // SAFETY: v is a window handle and the class name is NUL-terminated
    let icons = unsafe { FindWindowExW(v, std::ptr::null_mut(), list.as_ptr(), std::ptr::null()) };
    Ok(!icons.is_null() && unsafe { IsWindowVisible(icons) } != 0)
}

/// Explorer's own "Show desktop icons" command: it flips the icons and saves the setting. A hung Explorer gets 2 seconds, then an error.
#[cfg(windows)]
fn toggle() -> Result<(), String> {
    use windows_sys::Win32::UI::WindowsAndMessaging::{SendMessageTimeoutW, SMTO_ABORTIFHUNG, WM_COMMAND};
    const SHOW_DESKTOP_ICONS: usize = 0x7402;
    let v = win::view();
    if v.is_null() {
        return Err("Windows' desktop wasn't found".into());
    }
    // SAFETY: v is a window handle; the message carries no pointers, and the answer is written to a live local
    let mut out = 0;
    if unsafe { SendMessageTimeoutW(v, WM_COMMAND, SHOW_DESKTOP_ICONS, 0, SMTO_ABORTIFHUNG, 2000, &mut out) } == 0 {
        return Err("Windows' desktop didn't answer".into());
    }
    Ok(())
}

#[cfg(not(windows))]
pub(crate) fn shown() -> Result<bool, String> { Ok(true) }
#[cfg(not(windows))]
fn toggle() -> Result<(), String> { Err("hiding desktop icons works on Windows only".into()) }
