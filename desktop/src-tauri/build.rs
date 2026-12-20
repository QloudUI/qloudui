// The app's own commands are listed here, so each one is allowed only where a capability file grants it
// (capabilities/default.json), instead of to every window and page by default.
const COMMANDS: &[&str] = &["system_check", "bar_menu", "opened_theme", "opened_theme_bytes", "find_design", "forget_theme", "apply_look", "apply_lock", "other_screens", "apply_screen", "has_old_look", "restore_look", "look_drift", "look_fix", "look_accept", "cursor_file", "apply_cursors", "cursors_on", "restore_cursors", "work_area", "dock_room", "apple_widgets", "wallpaper_cover", "show_dock", "hide_dock", "dock_away", "dock_front", "show_part", "hide_part", "launch_pin", "pin_icon", "app_icon", "show_bar", "hide_bar", "press_shell", "open_apps", "open_app_icon", "focus_app", "set_launcher", "hide_launcher", "find_apps", "start_apps", "taskbar_pins", "desktop_state", "show_desktop_icons", "tidy_desktop", "untidy_desktop", "desk_tidied", "desk_live", "open_app", "found_icon", "set_start", "search_web", "session_get", "session_set", "session_remove", "media_now", "media_act", "volume_now", "volume_act", "pc_stats", "set_aside", "starts_with_windows", "start_with_windows", "discord_link", "discord_cancel", "open_link", "keep_awake", "set_recipe_keys", "watch_fullscreen", "volume_set", "close_app", "open_slot", "open_found", "show_preview", "hide_preview", "preview_now", "find_update", "install_update"];

fn main() {
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(tauri_build::AppManifest::new().commands(COMMANDS)))
        .expect("failed to run tauri-build");
}
