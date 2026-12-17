mod bridge;
mod desk;
mod desk_icons;
mod desk_tidy;
mod discord;
mod events;
mod dock;
mod keychain;
mod launcher;
#[cfg(target_os = "macos")]
mod mac_apps;
#[cfg(target_os = "macos")]
mod mac_widgets;
mod live;
pub mod helper;
mod lock;
mod media;
mod open_apps;
mod preview;
mod taskbar;
mod update;
pub mod look;
pub mod screens;

use bridge::{DesktopBridge, WindowsBridge};
use serde::Serialize;
use std::sync::Mutex;
use tauri::{Emitter, Manager};

#[derive(Serialize)]
struct SystemInfo {
    os: String,
    arch: &'static str,
    webview: String,
    app: String,
}

/// The Dashboard's system check. Its real job in Milestone 1 is proving the UI can reach the Rust core.
#[tauri::command]
fn system_check(app: tauri::AppHandle) -> SystemInfo {
    SystemInfo {
        os: WindowsBridge.os_version(),
        arch: std::env::consts::ARCH,
        webview: tauri::webview_version().unwrap_or_else(|_| "not found".into()),
        app: app.package_info().version.to_string(),
    }
}

fn open_main(app: &tauri::AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show(); // closed with the theme on the screen, it was only hidden
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

fn quit(app: &tauri::AppHandle) {
    taskbar::close(app);
    app.exit(0);
}

/// Something of the theme is on the screen, or a hotkey away: closing the main window must leave it there.
fn in_use(app: &tauri::AppHandle) -> bool {
    desk::any_up() || launcher::waiting(app)
}

const TRAY: &str = "qloudui";
/// The icon by the clock: the way back to the window once it's closed, and the way to quit.
fn tray(app: &tauri::App) -> tauri::Result<()> {
    use tauri::menu::{Menu, MenuItem};
    use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
    let open = MenuItem::with_id(app, "open", "Open QloudUI", true, None::<&str>)?;
    let end = MenuItem::with_id(app, "quit", "Quit (takes the bar, dock and widgets away)", true, None::<&str>)?;
    let mut icon = TrayIconBuilder::with_id(TRAY).tooltip("QloudUI").menu(&Menu::with_items(app, &[&open, &end])?).show_menu_on_left_click(false);
    if let Some(i) = app.default_window_icon() {
        icon = icon.icon(i.clone());
    }
    icon.on_menu_event(|app, e| if e.id() == "quit" { quit(app) } else { open_main(app) })
        .on_tray_icon_event(|t, e| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = e {
                open_main(t.app_handle());
            }
        })
        .build(app)?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let updated = std::env::args().any(|a| a == update::UPDATED);
    tauri::Builder::default()
        // first: a theme file opened while the app runs goes to this window instead of starting a second app
        .plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            if let Some(p) = helper::theme_arg(argv) {
                if let Ok(mut o) = app.state::<helper::Opened>().0.lock() {
                    *o = Some(p);
                }
                let _ = app.emit("theme-opened", ());
            }
            open_main(app);
        }))
        .plugin(tauri_plugin_updater::Builder::new().build()) // src/update.rs
        .plugin(tauri_plugin_store::Builder::new().build()) // Settings: theme mode in settings.json
        // the launcher's hotkey, registered on Apply (src/launcher.rs); only the theme's own hotkeys can be registered
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, key, e| {
                    if e.state() == tauri_plugin_global_shortcut::ShortcutState::Pressed {
                        // a key a recipe waits for is told to the page that runs recipes; any other is the launcher's
                        match events::key_of(key) {
                            Some(k) => events::hotkey(app, k),
                            None => launcher::toggle(app),
                        }
                    }
                })
                .build(),
        )
        .manage(dock::Pins(Mutex::new(Vec::new())))
        .manage(dock::Hot(Mutex::new(Default::default())))
        .manage(launcher::Apps(Mutex::new(Vec::new())))
        .manage(open_apps::Open(Mutex::new(Vec::new())))
        .manage(desk::Gauge(Mutex::new(None)))
        .manage(helper::Opened(Mutex::new(if updated { None } else { helper::theme_arg(std::env::args_os()) }))) // an update starts the app with its old arguments
        .manage(update::Found(Mutex::new(None)))
        .invoke_handler(tauri::generate_handler![system_check, helper::opened_theme, helper::opened_theme_bytes, helper::find_design, helper::forget_theme, helper::apply_look, helper::apply_lock, helper::other_screens, helper::apply_screen, helper::has_old_look, helper::restore_look, helper::look_drift, helper::look_fix, helper::look_accept, dock::work_area, dock::dock_room, dock::apple_widgets, dock::wallpaper_cover, dock::show_dock, dock::hide_dock, dock::dock_away, dock::dock_front, dock::show_part, dock::hide_part, dock::launch_pin, dock::pin_icon, dock::app_icon, taskbar::show_bar, taskbar::hide_bar, taskbar::press_shell, open_apps::open_apps, open_apps::open_app_icon, open_apps::focus_app, launcher::set_launcher, launcher::hide_launcher, launcher::find_apps, launcher::start_apps, launcher::taskbar_pins, desk_icons::desktop_state, desk_icons::show_desktop_icons, desk_tidy::tidy_desktop, desk_tidy::untidy_desktop, desk_tidy::desk_tidied, live::desk_live, launcher::open_app, launcher::found_icon, launcher::set_start, launcher::search_web, keychain::session_get, keychain::session_set, keychain::session_remove, media::media_now, media::media_act, media::volume_now, media::volume_act, desk::pc_stats, desk::set_aside, desk::starts_with_windows, desk::start_with_windows, discord::discord_link, discord::discord_cancel, discord::open_link, events::keep_awake, events::set_recipe_keys, events::watch_fullscreen, media::volume_set, open_apps::close_app, launcher::open_slot, preview::show_preview, preview::hide_preview, preview::preview_now, update::find_update, update::install_update])
        .setup(move |app| {
            taskbar::recover(app.handle()); // after a crash, Windows' own taskbar is still set to hide
            // on Windows the app draws its own top bar (src/win-bar.tsx); the window is still hidden, so nothing flashes
            #[cfg(windows)]
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.set_decorations(false);
            }
            let icon = tray(app); // without its icon the app still works: closing the window quits, as below
            // started by Windows: only the parts come up, and the window waits behind the icon. Without an icon there'd be no way to it.
            if update::just_updated(app.handle()) || icon.is_err() || updated || !std::env::args().any(|a| a == desk::QUIET) {
                open_main(app.handle());
            }
            desk::watch_full_screen(app.handle().clone());
            Ok(())
        })
        // the theme's parts are this app's windows, so they need it running: closing the main window hides it while any part is up.
        // With nothing up, or no icon by the clock to quit from, closing quits.
        .on_window_event(|w, e| {
            if w.label() == "main" {
                match e {
                    tauri::WindowEvent::CloseRequested { api, .. } if w.app_handle().tray_by_id(TRAY).is_some() && in_use(w.app_handle()) => {
                        api.prevent_close();
                        let _ = w.hide();
                    }
                    tauri::WindowEvent::Destroyed => quit(w.app_handle()),
                    _ => {}
                }
            }
            // Alt + F4 on a part would end its window until the next Apply: the launcher and the Start panel only go away, the rest stay
            if let (true, tauri::WindowEvent::CloseRequested { api, .. }) = (w.label() != "main", e) {
                api.prevent_close();
                if [launcher::LABEL, launcher::START].contains(&w.label()) {
                    let _ = w.hide();
                }
            }
            if let (taskbar::LABEL, tauri::WindowEvent::Moved(to)) = (w.label(), e) {
                taskbar::moved(w.app_handle(), *to);
            }
            // the launcher and the Start panel go away when you click anywhere else, as Windows' own do; done here, it works mid-load too
            if [launcher::LABEL, launcher::START].contains(&w.label()) && matches!(e, tauri::WindowEvent::Focused(false)) {
                launcher::left(w);
            }
        })
        .build(tauri::generate_context!())
        .expect("error while running tauri application")
        .run(|app, e| {
            // Windows shutting down, or an installer closing the app, ends it without the window ever closing
            if matches!(e, tauri::RunEvent::Exit) {
                taskbar::close(app);
            }
            // opened again from Finder or the Dock while it runs with its window away, as after opening at login
            #[cfg(target_os = "macos")]
            if matches!(e, tauri::RunEvent::Reopen { .. }) {
                open_main(app);
            }
            // a Mac hands over a double-clicked theme file this way, at start and while the app runs; Windows passes it as an argument
            #[cfg(target_os = "macos")]
            if let tauri::RunEvent::Opened { urls } = &e {
                if let Some(p) = urls.iter().filter_map(|u| u.to_file_path().ok()).find(|p| helper::is_theme(p)) {
                    if let Ok(mut o) = app.state::<helper::Opened>().0.lock() {
                        *o = Some(p);
                    }
                    let _ = app.emit("theme-opened", ());
                    open_main(app);
                }
            }
        });
}
