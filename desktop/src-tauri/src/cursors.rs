//! Puts a cursor pack on as the Windows pointer, and the old one back (docs/cursor-packs.md). The page makes the 17 files
//! (src/cursor-packs.ts) and sends them one by one; each is checked by its bytes and kept in the app's own folder under a name picked here.
//! Windows reads its pointers from this person's own registry key, so no administrator is needed. What was there is saved first.
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use tauri::ipc::{InvokeBody, Request};
use tauri::Manager;

/// Our name for each shape, and Windows' name for its value (SHAPES in src/cursor-packs.ts; a test there keeps the two the same).
const SHAPES: [(&str, &str); 17] = [
    ("arrow", "Arrow"), ("help", "Help"), ("working", "AppStarting"), ("busy", "Wait"), ("precision", "Crosshair"), ("text", "IBeam"), ("pen", "NWPen"),
    ("unavailable", "No"), ("resize-vertical", "SizeNS"), ("resize-horizontal", "SizeWE"), ("resize-diagonal-1", "SizeNWSE"), ("resize-diagonal-2", "SizeNESW"),
    ("move", "SizeAll"), ("up", "UpArrow"), ("link", "Hand"), ("pin", "Pin"), ("person", "Person"),
];
const MAX_FILE: usize = 4_000_000; // the heaviest one the app makes is 3.4 MB
const SAVE: &str = "before.json";

/// What Windows had before the first pack. A value that wasn't there is None, and is taken out again on the way back.
#[derive(Serialize, Deserialize, Debug, PartialEq, Clone)]
pub struct Before { scheme: Option<String>, source: Option<u32>, shapes: BTreeMap<String, Option<String>> }

fn dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let d = app.path().app_local_data_dir().map_err(|e| e.to_string())?.join("cursors");
    std::fs::create_dir_all(&d).map_err(|e| e.to_string())?;
    Ok(d)
}
/// A pack's id becomes a folder name, so it's only small letters, digits and dashes.
pub fn plain(id: &str) -> bool { !id.is_empty() && id.len() <= 40 && id.bytes().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == b'-') }
/// "cur" or "ani", from the file's first bytes and not from what it's called.
pub fn kind(b: &[u8]) -> Option<&'static str> {
    if b.len() > MAX_FILE { return None }
    if b.starts_with(&[0, 0, 2, 0]) && b.len() > 22 { return Some("cur") }
    (b.len() > 68 && b.starts_with(b"RIFF") && &b[8..12] == b"ACON").then_some("ani")
}
fn file_of(pack: &Path, shape: &str) -> Option<PathBuf> { ["cur", "ani"].map(|e| pack.join(format!("{shape}.{e}"))).into_iter().find(|p| p.is_file()) }
/// Which of our packs a pointer file belongs to.
pub fn pack_at(d: &Path, arrow: &str) -> Option<String> {
    let id = Path::new(arrow).strip_prefix(d).ok()?.iter().next()?.to_str()?.to_string();
    plain(&id).then_some(id)
}
/// Any of our packs in what Windows has.
fn ours(d: &Path, b: &Before) -> bool { b.shapes.values().flatten().any(|p| pack_at(d, p).is_some()) }
/// The old pointer is kept once: a second pack must not save the first one as the old pointer. Written beside it first, so a crash can't halve it.
pub fn keep(d: &Path, now: &Before) -> Result<(), String> {
    if saved(d)?.is_some() && ours(d, now) { return Ok(()) }
    let (new, json) = (d.join("before.new"), serde_json::to_vec_pretty(now).map_err(|e| e.to_string())?);
    std::fs::File::create(&new).and_then(|mut f| std::io::Write::write_all(&mut f, &json).and_then(|_| f.sync_all())).and_then(|_| std::fs::rename(&new, d.join(SAVE))).map_err(|_| "your old pointer couldn't be saved, so nothing was changed".into())
}
/// A save that can't be read is an error and not "none": taking it for none would save our own pack as the old pointer.
pub fn saved(d: &Path) -> Result<Option<Before>, String> {
    match std::fs::read(d.join(SAVE)) {
        Ok(b) => serde_json::from_slice(&b).map(Some).map_err(|_| "the note of your old pointer is damaged. Pick Windows Default in Windows' own Mouse settings, Pointers".into()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

/// Takes out the files of packs Windows doesn't show any more. They're made afresh each time one is put on, so nothing is lost.
pub fn tidy(d: &Path, keep: Option<&str>) {
    for e in std::fs::read_dir(d).into_iter().flatten().flatten() {
        let name = e.file_name().to_string_lossy().into_owned();
        if e.path().is_dir() && plain(&name) && Some(name.as_str()) != keep { let _ = std::fs::remove_dir_all(e.path()); }
    }
}

/// One file of a pack, as the raw body, with the pack and the shape it's for as headers.
#[tauri::command]
pub async fn cursor_file(app: tauri::AppHandle, request: Request<'_>) -> Result<(), String> {
    let InvokeBody::Raw(bytes) = request.body() else { return Err("the cursor didn't arrive".into()) };
    let head = |n: &str| request.headers().get(n).and_then(|v| v.to_str().ok()).unwrap_or("").to_string();
    let (pack, shape) = (head("x-pack"), head("x-shape"));
    if !plain(&pack) || !SHAPES.iter().any(|(s, _)| *s == shape) { return Err("the app doesn't know that cursor".into()) }
    let ext = kind(bytes).ok_or("the file isn't a cursor")?;
    let d = dir(&app)?.join(&pack);
    std::fs::create_dir_all(&d).map_err(|e| e.to_string())?;
    let old = d.join(format!("{shape}.{}", if ext == "cur" { "ani" } else { "cur" }));
    std::fs::write(d.join(format!("{shape}.{ext}")), bytes).map_err(|_| "the cursor couldn't be saved")?;
    let _ = std::fs::remove_file(old); // a shape that moves now and didn't before, or the other way round
    Ok(())
}

/// Put a pack on, once all of its files are here. A failure halfway puts the pointer from just before back.
#[tauri::command]
pub async fn apply_cursors(app: tauri::AppHandle, pack: String, name: String) -> Result<(), String> {
    if !plain(&pack) || name.is_empty() || name.chars().count() > 60 || name.chars().any(char::is_control) { return Err("the app doesn't know that pack".into()) }
    let d = dir(&app)?;
    let files = SHAPES.iter().map(|(s, _)| file_of(&d.join(&pack), s).map(|p| ((*s).to_string(), Some(p.to_string_lossy().into_owned())))).collect::<Option<BTreeMap<_, _>>>().ok_or("a cursor of this pack is missing")?;
    let was = win::now()?;
    keep(&d, &was)?;
    let on = Before { scheme: Some(format!("QloudUI {name}")), source: Some(1), shapes: files }; // 1: someone's own scheme, not one of Windows'
    win::set(&on).map_err(|_| { let _ = win::set(&was); "Windows didn't take the pack".to_string() })?;
    tidy(&d, Some(&pack));
    Ok(())
}

/// The pack that's on now, read from Windows itself, so a change in Windows' own settings counts too.
#[tauri::command]
pub async fn cursors_on(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let d = dir(&app)?;
    Ok(win::now()?.shapes.get("arrow").cloned().flatten().and_then(|p| pack_at(&d, &p)))
}

/// The pointer from before the first pack. If it was changed in Windows since, that choice is newer and stays; only the save goes.
#[tauri::command]
pub async fn restore_cursors(app: tauri::AppHandle) -> Result<(), String> {
    let d = dir(&app)?;
    let old = saved(&d)?.ok_or("there's no old pointer saved")?;
    if ours(&d, &win::now()?) { win::set(&old)?; tidy(&d, None); }
    std::fs::remove_file(d.join(SAVE)).map_err(|e| e.to_string())
}

#[cfg(windows)]
pub(crate) mod win {
    use super::{Before, SHAPES};
    use crate::look::win::{delete, get_dword, get_text, set_dword, set_sz};
    use windows_sys::Win32::UI::WindowsAndMessaging::{SystemParametersInfoW, SPIF_SENDCHANGE, SPI_SETCURSORS};

    pub const KEY: &str = r"Control Panel\Cursors";
    pub fn now() -> Result<Before, String> {
        let shapes = SHAPES.iter().map(|(s, v)| Ok(((*s).to_string(), get_text(KEY, v)?))).collect::<Result<_, String>>()?;
        Ok(Before { scheme: get_text(KEY, "")?, source: get_dword(KEY, "Scheme Source")?, shapes })
    }
    pub fn set(b: &Before) -> Result<(), String> {
        let text = |name: &str, v: Option<&String>| match v { Some(v) => set_sz(KEY, name, v), None => delete(KEY, name) };
        let mut r: Vec<Result<(), String>> = SHAPES.iter().map(|(s, v)| text(v, b.shapes.get(*s).and_then(Option::as_ref))).collect();
        r.push(text("", b.scheme.as_ref()));
        r.push(match b.source { Some(n) => set_dword(KEY, "Scheme Source", n), None => delete(KEY, "Scheme Source") });
        let shown = unsafe { SystemParametersInfoW(SPI_SETCURSORS, 0, std::ptr::null_mut(), SPIF_SENDCHANGE) } != 0; // every value is tried first, so the pointer is never half one pack
        r.into_iter().collect::<Result<(), String>>()?;
        if shown { Ok(()) } else { Err("Windows saved the pointer but didn't show it yet. Sign out and in again to see it".into()) }
    }
}

/// A Mac has no setting for a whole set of pointers, only for their size and colours.
#[cfg(not(windows))]
mod win {
    use super::Before;
    const NO: &str = "only Windows can wear a cursor pack";
    pub fn now() -> Result<Before, String> { Err(NO.into()) }
    pub fn set(_: &Before) -> Result<(), String> { Err(NO.into()) }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp(name: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("qloudui-cursors-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(&d).unwrap();
        d
    }
    fn before(arrow: Option<&str>) -> Before { Before { scheme: Some("Windows Default".into()), source: Some(2), shapes: [("arrow".to_string(), arrow.map(String::from))].into() } }

    #[test]
    fn a_pack_is_a_plain_folder_name() {
        assert!(plain("modern-black") && plain("pixel-3d"));
        for bad in ["", "..", "a/b", r"a\b", "Modern", "a b", "c:", &"a".repeat(41)] { assert!(!plain(bad), "{bad:?}"); }
    }
    #[test]
    fn a_cursor_is_known_by_its_bytes() {
        let cur = [&[0, 0, 2, 0, 1, 0][..], &[0; 40]].concat();
        let ani = [b"RIFF\0\0\0\0ACON".as_slice(), &[0; 80]].concat();
        assert_eq!((kind(&cur), kind(&ani)), (Some("cur"), Some("ani")));
        let icon = [&[0, 0, 1, 0, 1, 0][..], &[0; 40]].concat();
        for bad in [&icon[..], b"MZ\x90\0", b"", b"RIFF", &cur[..6], &vec![0; MAX_FILE + 1]] { assert_eq!(kind(bad), None); }
    }
    #[test]
    fn the_old_pointer_is_saved_once_and_a_damaged_save_is_never_written_over() {
        let d = temp("keep");
        assert_eq!(saved(&d), Ok(None));
        keep(&d, &before(Some(r"C:\Windows\cursors\aero_arrow.cur"))).unwrap();
        keep(&d, &before(d.join("galaxy").join("arrow.ani").to_str())).unwrap(); // a second pack
        assert_eq!(saved(&d), Ok(Some(before(Some(r"C:\Windows\cursors\aero_arrow.cur")))));
        std::fs::write(d.join(SAVE), b"{").unwrap();
        assert!(keep(&d, &before(None)).is_err() && saved(&d).is_err());
        std::fs::remove_dir_all(&d).unwrap();
    }
    #[test]
    fn a_pointer_picked_in_windows_since_is_the_one_that_comes_back() {
        let d = temp("newer");
        keep(&d, &before(Some(r"C:\Windows\cursors\aero_arrow.cur"))).unwrap(); // the first pack goes on, then someone picks another pointer in Windows
        keep(&d, &before(Some(r"C:\Windows\cursors\arrow_r.cur"))).unwrap(); // and later a second pack
        assert_eq!(saved(&d), Ok(Some(before(Some(r"C:\Windows\cursors\arrow_r.cur")))));
        std::fs::remove_dir_all(&d).unwrap();
    }
    #[test]
    fn keeps_only_the_files_of_the_pack_thats_on_and_never_the_save() {
        let d = temp("tidy");
        for p in ["galaxy", "cat-paw"] { std::fs::create_dir_all(d.join(p)).unwrap(); std::fs::write(d.join(p).join("arrow.cur"), b"x").unwrap(); }
        keep(&d, &before(None)).unwrap();
        tidy(&d, Some("galaxy"));
        assert_eq!((d.join("galaxy/arrow.cur").is_file(), d.join("cat-paw").exists(), d.join(SAVE).is_file()), (true, false, true));
        std::fs::remove_dir_all(&d).unwrap();
    }
    #[test]
    fn knows_its_own_packs_and_nobody_elses() {
        let d = temp("own");
        let own = d.join("galaxy").join("arrow.ani");
        assert_eq!(pack_at(&d, &own.to_string_lossy()).as_deref(), Some("galaxy"));
        assert_eq!(pack_at(&d, r"C:\Windows\cursors\aero_arrow.cur"), None);
        assert_eq!(pack_at(&d, ""), None);
        std::fs::remove_dir_all(&d).unwrap();
    }
}
