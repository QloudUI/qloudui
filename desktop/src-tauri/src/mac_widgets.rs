//! On a Mac: while a theme's own widgets are up, Apple's widgets on the desktop hide, so two styles don't sit side by side. It is the same
//! switch as System Settings, Desktop & Dock, "Show Widgets: On Desktop". Nothing is removed: Apple keeps every widget and its place, and
//! they show again when the theme's widgets go, when the app quits and, after a crash, when it next starts.

use std::path::{Path, PathBuf};
use std::process::Command;
use tauri::{AppHandle, Manager};

const KEY: [&str; 2] = ["com.apple.WindowManager", "StandardHideWidgets"];

/// The KEPT file's place, noted the first time it's worked out, for the panic hook, which can't ask Tauri (`restore_kept`).
static FILE: std::sync::OnceLock<PathBuf> = std::sync::OnceLock::new();

fn kept(app: &AppHandle) -> Result<PathBuf, String> {
    let f = app.path().app_local_data_dir().map_err(|e| e.to_string())?.join("mac-widgets.txt");
    Ok(FILE.get_or_init(|| f).clone())
}

/// What the switch is set to: Some("1"), Some("0"), or None when it was never set.
fn now() -> Result<Option<String>, String> {
    let o = Command::new("defaults").arg("read").args(KEY).output().map_err(|e| e.to_string())?;
    read(o.status.success(), &String::from_utf8_lossy(&o.stdout), &String::from_utf8_lossy(&o.stderr))
}
fn read(ok: bool, out: &str, err: &str) -> Result<Option<String>, String> {
    match out.trim() {
        v @ ("0" | "1") if ok => Ok(Some(v.into())),
        _ if !ok && err.contains("does not exist") => Ok(None),
        _ => Err("the Mac's widget setting couldn't be read".into()),
    }
}

/// The arguments `defaults` gets to put the switch to what the file holds: "0", "1" or "unset". Anything else is no instruction.
fn back(saved: &str) -> Option<Vec<&'static str>> {
    Some(match saved.trim() {
        "0" => vec!["write", KEY[0], KEY[1], "-bool", "false"],
        "1" => vec!["write", KEY[0], KEY[1], "-bool", "true"],
        "unset" => vec!["delete", KEY[0], KEY[1]],
        _ => return None,
    })
}

fn run(args: &[&str]) -> Result<(), String> {
    let o = Command::new("defaults").args(args).output().map_err(|e| e.to_string())?;
    if o.status.success() { Ok(()) } else { Err(String::from_utf8_lossy(&o.stderr).trim().to_string()) }
}

/// Puts the switch back as it was before the first hide. Nothing kept: nothing to do.
fn show(file: &Path) -> Result<(), String> {
    let Ok(saved) = std::fs::read_to_string(file) else { return Ok(()) };
    if let Some(args) = back(&saved) { run(&args)? }
    std::fs::remove_file(file).map_err(|e| e.to_string())
}

/// For the app's start and end, which have nobody to tell: a failure keeps the file, so the next start tries again.
pub fn restore(app: &AppHandle) {
    if let Ok(f) = kept(app) { let _ = show(&f); }
}

/// The same, from the panic hook (taskbar::give_back).
pub fn restore_kept() {
    if let Some(f) = FILE.get() { let _ = show(f); }
}

pub fn set(app: &AppHandle, hide: bool) -> Result<(), String> {
    let file = kept(app)?;
    if !hide { return show(&file) }
    if file.exists() { return Ok(()) } // hidden already: what was there before stays kept
    let was = now()?;
    if was.as_deref() == Some("1") { return Ok(()) } // the person hides them already
    if let Some(d) = file.parent() { std::fs::create_dir_all(d).map_err(|e| e.to_string())? }
    std::fs::write(&file, was.as_deref().unwrap_or("unset")).map_err(|e| e.to_string())?; // first, so a crash can't leave them hidden for good
    run(&back("1").unwrap()).inspect_err(|_| { let _ = std::fs::remove_file(&file); })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_switch_goes_back_to_exactly_what_it_was() {
        assert_eq!(read(true, "0\n", ""), Ok(Some("0".into())));
        assert_eq!(read(false, "", "The domain/default pair of (com.apple.WindowManager, StandardHideWidgets) does not exist"), Ok(None));
        assert!(read(true, "maybe", "").is_err() && read(false, "", "broken").is_err());
        assert_eq!(back("0").unwrap().last(), Some(&"false"));
        assert_eq!(back("unset").unwrap()[0], "delete");
        assert_eq!(back("rm -rf"), None);
        assert!(["0", "1", "unset"].iter().all(|s| back(s).unwrap()[1..3] == KEY), "only ever this one setting");
    }
}
