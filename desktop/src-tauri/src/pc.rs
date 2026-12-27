//! The This PC page (src/pc-page.tsx): switches in Windows' own settings, the ones Settings itself writes for the person signed in.
//! They belong to this computer, not to a theme, so they're never in a theme file. The page names a switch and a small number, never
//! a registry path. What each one was before its first change is kept, so one button puts
//! them back. Light or dark is the exception: see MODES.

use std::collections::BTreeMap;
use std::path::Path;
use std::sync::{Mutex, MutexGuard};
use tauri::Manager;

/// What was there before, by switch. None: Windows had no value yet, so putting it back takes the value out again.
type Kept = BTreeMap<String, Option<u32>>;
const BEFORE: &str = "pc-before.json";
/// One change at a time: each reads what was kept, asks Windows, then writes it again, and Windows can take a second.
static ONE: Mutex<()> = Mutex::new(());
fn alone() -> MutexGuard<'static, ()> { ONE.lock().unwrap_or_else(|e| e.into_inner()) }
/// The two a theme changes as well, and its old look (helper.rs) already keeps them. Kept here a second time, the two undo buttons each
/// had their own "before" and could lose the real one. They are one press to flip back, so here they are only set.
const MODES: [&str; 2] = ["windows-light", "apps-light"];

#[derive(Clone, Copy, PartialEq, Debug)]
enum Place {
    /// key, value name
    Registry(&'static str, &'static str),
    /// Windows' "Animation effects", which has a call of its own
    Motion,
}
struct Switch { id: &'static str, at: Place, usual: u32, most: u32 }

const PERSONALIZE: &str = r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize";
const DWM: &str = r"Software\Microsoft\Windows\DWM";
const ADVANCED: &str = r"Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced";
const fn reg(id: &'static str, key: &'static str, name: &'static str, usual: u32, most: u32) -> Switch { Switch { id, at: Place::Registry(key, name), usual, most } }
/// `usual` is what Windows does while there's no value; `most` is the largest number the switch knows.
const SWITCHES: [Switch; 10] = [
    reg("windows-light", PERSONALIZE, "SystemUsesLightTheme", 1, 1),
    reg("apps-light", PERSONALIZE, "AppsUseLightTheme", 1, 1),
    reg("glass", PERSONALIZE, "EnableTransparency", 1, 1),
    reg("bar-colour", PERSONALIZE, "ColorPrevalence", 0, 1),
    reg("title-colour", DWM, "ColorPrevalence", 0, 1),
    reg("centre", ADVANCED, "TaskbarAl", 1, 1),
    reg("task-view", ADVANCED, "ShowTaskViewButton", 1, 1),
    reg("seconds", ADVANCED, "ShowSecondsInSystemClock", 0, 1),
    reg("names", ADVANCED, "TaskbarGlomLevel", 0, 2), // 0: icons only, 1: names while there's room, 2: always names
    Switch { id: "motion", at: Place::Motion, usual: 1, most: 1 },
];

fn find(id: &str, value: u32) -> Result<&'static Switch, String> {
    SWITCHES.iter().find(|s| s.id == id && value <= s.most).ok_or_else(|| "there's no such switch".into())
}

/// A file that is there but can't be read stops everything: taken for an empty one, it would be written over.
fn read(d: &Path) -> Result<Kept, String> {
    match std::fs::read(d.join(BEFORE)) {
        Ok(b) => Ok(serde_json::from_slice(&b).unwrap_or_default()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(Kept::new()),
        Err(_) => Err("what was there before couldn't be read, so nothing was changed. Try once more".into()),
    }
}
/// Beside it first, then in its place: a crash or a power cut halfway must not cost what was kept.
fn write(d: &Path, k: &Kept) -> Result<(), String> {
    let (new, json) = (d.join("pc-before.new"), serde_json::to_vec(k).map_err(|e| e.to_string())?);
    std::fs::File::create(&new)
        .and_then(|mut f| std::io::Write::write_all(&mut f, &json).and_then(|_| f.sync_all()))
        .and_then(|_| std::fs::rename(&new, d.join(BEFORE)))
        .map_err(|_| "what was there before couldn't be saved, so nothing was changed".into())
}

/// Changes one switch: `was`, what it had before QloudUI, is kept first, once. Flipped back to that, it gets exactly that again (no
/// value, when there was none), and there's nothing left to put back.
fn change(d: &Path, s: &Switch, value: u32, was: Option<u32>, set: impl FnOnce(Option<u32>) -> Result<(), String>) -> Result<(), String> {
    if MODES.contains(&s.id) { return set(Some(value)) }
    let mut kept = read(d)?;
    if !kept.contains_key(s.id) {
        kept.insert(s.id.into(), was);
        write(d, &kept)?;
    }
    let first = kept[s.id];
    if first.unwrap_or(s.usual) != value { return set(Some(value)) }
    set(first)?;
    kept.remove(s.id);
    let _ = write(d, &kept); // not saved, the same value stays kept: harmless, and tidy takes it out later
    Ok(())
}

/// Takes out what is back at its old value some other way: in Settings.
fn tidy(d: &Path, now: impl Fn(&Switch) -> Option<u32>) -> Result<Kept, String> {
    let mut kept = read(d)?;
    let all = kept.len();
    kept.retain(|id, was| SWITCHES.iter().find(|s| s.id == id.as_str()).is_some_and(|s| now(s).is_none_or(|v| v != was.unwrap_or(s.usual))));
    if kept.len() != all { let _ = write(d, &kept); }
    Ok(kept)
}
/// A switch as Windows has it; None when Windows won't tell.
fn value(s: &Switch) -> Option<u32> { os::get(s).ok().map(|v| v.unwrap_or(s.usual)) }

/// Puts every changed switch back, and goes on when one fails: that one stays kept for another try.
fn put_back(d: &Path, mut set: impl FnMut(&Switch, Option<u32>) -> Result<(), String>) -> Result<(), String> {
    let mut left = read(d)?;
    left.retain(|id, was| SWITCHES.iter().find(|s| s.id == id.as_str()).is_some_and(|s| set(s, *was).is_err()));
    let _ = write(d, &left); // not saved, they stay kept at the value they now have: harmless
    if left.is_empty() { Ok(()) } else { Err("Windows didn't take every switch back. Try once more".into()) }
}

#[cfg(windows)]
mod os {
    use super::{Place, Switch, ADVANCED};
    use crate::look::win;
    use windows_sys::Win32::UI::WindowsAndMessaging::{SystemParametersInfoW, SPIF_SENDCHANGE, SPIF_UPDATEINIFILE, SPI_GETCLIENTAREAANIMATION, SPI_SETCLIENTAREAANIMATION};

    pub fn get(s: &Switch) -> Result<Option<u32>, String> {
        let Place::Registry(key, name) = s.at else {
            let mut on = 0i32;
            // SAFETY: Windows writes one BOOL into `on`
            let ok = unsafe { SystemParametersInfoW(SPI_GETCLIENTAREAANIMATION, 0, (&raw mut on).cast(), 0) };
            return if ok == 0 { Err("Windows didn't say whether animations are on".into()) } else { Ok(Some(u32::from(on != 0))) };
        };
        win::get_dword(key, name)
    }
    pub fn set(s: &Switch, v: Option<u32>) -> Result<(), String> {
        let Place::Registry(key, name) = s.at else {
            // SAFETY: this setting takes its BOOL in the pointer's place, not behind it
            let ok = unsafe { SystemParametersInfoW(SPI_SETCLIENTAREAANIMATION, 0, v.unwrap_or(s.usual) as usize as *mut _, SPIF_UPDATEINIFILE | SPIF_SENDCHANGE) };
            return if ok == 0 { Err("Windows didn't take the change".into()) } else { Ok(()) };
        };
        match v { Some(v) => win::set_dword(key, name, v)?, None => win::delete(key, name)? }
        win::broadcast(if key == ADVANCED { "TraySettings" } else { "ImmersiveColorSet" });
        Ok(())
    }
}
#[cfg(not(windows))]
mod os {
    use super::Switch;
    pub fn get(_: &Switch) -> Result<Option<u32>, String> { Err("only on Windows".into()) }
    pub fn set(_: &Switch, _: Option<u32>) -> Result<(), String> { Err("only on Windows".into()) }
}

fn dir(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    let d = app.path().app_local_data_dir().map_err(|e| e.to_string())?.join("applied");
    std::fs::create_dir_all(&d).map_err(|e| e.to_string())?;
    Ok(d)
}

#[derive(serde::Serialize)]
pub struct Now { id: &'static str, value: u32, changed: bool }

/// Every switch as Windows has it now, and whether it differs from before QloudUI touched it. One Windows won't tell is left out.
#[tauri::command]
pub async fn pc_look(app: tauri::AppHandle) -> Result<Vec<Now>, String> {
    let d = dir(&app)?;
    let _one = alone();
    let kept = tidy(&d, value)?;
    Ok(SWITCHES.iter().filter_map(|s| Some(Now { id: s.id, value: value(s)?, changed: kept.contains_key(s.id) })).collect())
}

#[tauri::command]
pub async fn pc_set(app: tauri::AppHandle, id: String, value: u32) -> Result<(), String> {
    let (d, s) = (dir(&app)?, find(&id, value)?);
    let _one = alone();
    change(&d, s, value, os::get(s)?, |v| os::set(s, v))?;
    if MODES.contains(&s.id) { crate::helper::accept_modes(&d); } // changed on purpose: Look Guard mustn't offer to undo it
    Ok(())
}

#[tauri::command]
pub async fn pc_undo(app: tauri::AppHandle) -> Result<(), String> {
    let d = dir(&app)?;
    let _one = alone();
    put_back(&d, os::set)
}

/// The pages of Windows' Settings the page links to: what Windows lets no app change, or what's better read there. A fixed list.
fn settings(page: &str) -> Option<&'static str> {
    match page {
        "text-size" => Some("ms-settings:easeofaccess-display"),
        "pointer" => Some("ms-settings:easeofaccess-mousepointer"),
        "text-cursor" => Some("ms-settings:easeofaccess-cursor"),
        "contrast" => Some("ms-settings:easeofaccess-highcontrast"),
        "night-light" => Some("ms-settings:nightlight"),
        "taskbar" => Some("ms-settings:taskbar"),
        "start-up" => Some("ms-settings:startupapps"),
        _ => None,
    }
}
#[tauri::command]
pub async fn pc_open(page: String) -> Result<(), String> {
    let at = settings(&page).ok_or("there's no such page")?;
    if !cfg!(windows) { return Err("only on Windows".into()) }
    tauri::async_runtime::spawn_blocking(move || crate::dock::open(at)).await.map_err(|e| e.to_string())?
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;

    fn folder(name: &str) -> std::path::PathBuf {
        let d = std::env::temp_dir().join(format!("qloudui-pc-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(&d).unwrap();
        d
    }

    #[test]
    fn only_known_switches_and_their_own_numbers() {
        assert!(find("glass", 1).is_ok() && find("names", 2).is_ok());
        for (id, v) in [("glass", 2), ("names", 3), (r"Software\Evil", 1), ("", 0)] { assert!(find(id, v).is_err(), "{id} {v}"); }
        assert!(settings("ms-settings:windowsdefender").is_none() && settings("start-up").is_some());
    }

    #[test]
    fn keeps_the_first_value_and_puts_it_back() {
        let (d, s) = (folder("keep"), find("names", 0).unwrap());
        change(&d, s, 1, None, |_| Ok(())).unwrap();
        change(&d, s, 2, Some(1), |_| Ok(())).unwrap();
        assert_eq!(read(&d).unwrap().get("names"), Some(&None), "what was there before the first change, not the second");
        let put = RefCell::new(vec![]);
        put_back(&d, |s, v| { put.borrow_mut().push((s.id, v)); Ok(()) }).unwrap();
        assert_eq!((put.into_inner(), read(&d).unwrap().len()), (vec![("names", None)], 0));
    }

    #[test]
    fn switched_back_by_hand_leaves_nothing_to_put_back() {
        let (d, s) = (folder("hand"), find("glass", 1).unwrap());
        change(&d, s, 0, None, |_| Ok(())).unwrap();
        assert_eq!(read(&d).unwrap().len(), 1);
        let mut asked = Some(9);
        change(&d, s, 1, Some(0), |v| { asked = v; Ok(()) }).unwrap();
        assert_eq!((asked, read(&d).unwrap().len()), (None, 0), "there was no value, so it is taken out, not set to the usual one");
    }

    #[test]
    fn light_or_dark_is_set_and_never_kept() {
        let (d, mut asked) = (folder("modes"), vec![]);
        for id in MODES { change(&d, find(id, 0).unwrap(), 0, Some(1), |v| { asked.push(v); Ok(()) }).unwrap(); }
        assert_eq!((asked, read(&d).unwrap().len(), d.join(BEFORE).exists()), (vec![Some(0); 2], 0, false), "a theme's old look is the only one that keeps it");
    }

    #[test]
    fn back_some_other_way_is_nothing_to_put_back() {
        let d = folder("other");
        for id in ["glass", "seconds"] { change(&d, find(id, 1).unwrap(), if id == "glass" { 0 } else { 1 }, None, |_| Ok(())).unwrap(); }
        let kept = tidy(&d, |_| Some(1)).unwrap(); // see-through is on again; the seconds still show
        assert_eq!((kept.into_keys().collect::<Vec<_>>(), read(&d).unwrap().len()), (vec!["seconds".to_string()], 1));
    }

    #[test]
    fn a_save_that_cant_be_read_is_never_written_over() {
        let d = folder("locked");
        std::fs::create_dir(d.join(BEFORE)).unwrap(); // reading a folder fails, as a locked file does
        let mut asked = false;
        assert!(change(&d, find("glass", 0).unwrap(), 0, None, |_| { asked = true; Ok(()) }).is_err());
        assert!(put_back(&d, |_, _| Ok(())).is_err() && !asked && d.join(BEFORE).is_dir());
    }

    #[test]
    fn a_switch_windows_refuses_stays_kept() {
        let d = folder("refuse");
        for id in ["glass", "seconds"] { change(&d, find(id, 1).unwrap(), if id == "glass" { 0 } else { 1 }, None, |_| Ok(())).unwrap(); }
        assert!(put_back(&d, |s, _| if s.id == "glass" { Err("no".into()) } else { Ok(()) }).is_err());
        assert_eq!(read(&d).unwrap().into_keys().collect::<Vec<_>>(), ["glass"]);
    }

    /// Flips this computer's real switches and puts them back. Only where CRACKEDUI_SYSTEM_TESTS=1 (the GitHub Windows build).
    #[cfg(windows)]
    #[test]
    fn flips_and_puts_back_the_real_switches() {
        if std::env::var("CRACKEDUI_SYSTEM_TESTS").as_deref() != Ok("1") { return }
        let _turn = crate::look::REAL_PC.lock().unwrap_or_else(|e| e.into_inner());
        let d = folder("real");
        let all = || SWITCHES.iter().map(|s| os::get(s).unwrap()).collect::<Vec<_>>();
        let before = all();
        for s in &SWITCHES {
            let now = os::get(s).unwrap();
            let to = u32::from(now.unwrap_or(s.usual) == 0);
            change(&d, s, to, now, |v| os::set(s, v)).unwrap();
            assert_eq!(os::get(s).unwrap(), Some(to), "{}", s.id);
        }
        put_back(&d, os::set).unwrap();
        for (s, was) in SWITCHES.iter().zip(&before).filter(|(s, _)| MODES.contains(&s.id)) { os::set(s, *was).unwrap() } // these two aren't kept: one press flips them back
        assert_eq!(all(), before);
    }
}
