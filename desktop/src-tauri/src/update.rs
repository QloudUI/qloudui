//! Updates: finds a newer release of the app on GitHub (tauri.conf.json, plugins.updater) and puts it in place of this one.
//! A download is used only when it's signed with our key, for the version it says it is. The page can ask for both steps, but never
//! choose where an update comes from.
use std::sync::Mutex;
use tauri::{AppHandle, State, ipc::Channel};
use tauri_plugin_updater::{Update, UpdaterExt};

/// The app was started again by an update: its window opens, even when the old one had been started quietly by Windows.
pub const UPDATED: &str = "--updated";
pub struct Found(pub Mutex<Option<Update>>);

/// The icon by the clock: an app that ends at once would leave it there, dead, until the pointer passes over it.
fn icon(app: &AppHandle, on: bool) {
    if let Some(t) = app.tray_by_id(crate::TRAY) {
        let _ = t.set_visible(on);
    }
}

/// The newer version there is, if any.
#[tauri::command]
pub async fn find_update(app: AppHandle, found: State<'_, Found>) -> Result<Option<String>, String> {
    // the Microsoft Store updates its own copy (docs/release-options.md); ours would install a second app beside it
    if std::env::current_exe().is_ok_and(|p| p.components().any(|c| c.as_os_str() == "WindowsApps")) {
        return Ok(None);
    }
    let a = app.clone();
    let up = app
        .updater_builder()
        .installer_arg(UPDATED) // the installer hands its last arguments to the app it starts
        // on Windows the app ends the moment the installer starts, with none of its usual goodbyes: Windows gets its own taskbar back
        // here. Nothing else is taken down, because an installer that Windows blocks leaves this app running
        .on_before_exit(move || {
            crate::taskbar::close(&a);
            icon(&a, false);
        })
        .build()
        .map_err(|e| e.to_string())?
        .check()
        .await
        .map_err(|e| e.to_string())?;
    let version = up.as_ref().map(|u| u.version.clone());
    *found.0.lock().map_err(|e| e.to_string())? = up;
    Ok(version)
}

/// Downloads the update find_update found, telling the page how far it is in percent, then installs it and starts the new app.
/// An error that begins with "install" came after the download: trying again won't help.
#[tauri::command]
pub async fn install_update(app: AppHandle, found: State<'_, Found>, on: Channel<u64>) -> Result<(), String> {
    let up = found.0.lock().map_err(|e| e.to_string())?.clone().ok_or("there's no update to install")?;
    let (mut had, mut said) = (0, 0);
    let file = up
        .download(
            |n, all| {
                had += n as u64;
                let now = all.filter(|a| *a > 0).map_or(0, |a| (had * 100 / a).min(100));
                if now > said {
                    said = now;
                    let _ = on.send(now);
                }
            },
            || {},
        )
        .await
        .map_err(|e| e.to_string())?;
    if let Err(e) = up.install(file) {
        icon(&app, true); // the page brings the theme's bar back (update.tsx)
        return Err(format!("install: {e}"));
    }
    if let Some(f) = marker(&app) {
        let _ = std::fs::write(f, b"");
    }
    app.restart() // a Mac; on Windows the app has ended by now
}

/// A Mac starts the app again with its old arguments, also the one that means "no window", and can't be given UPDATED. So the old app
/// leaves a file, and the new one takes it away.
fn marker(app: &AppHandle) -> Option<std::path::PathBuf> {
    use tauri::Manager;
    app.path().app_local_data_dir().ok().map(|d| d.join("just-updated"))
}
pub fn just_updated(app: &AppHandle) -> bool {
    marker(app).is_some_and(|f| std::fs::remove_file(f).is_ok())
}
