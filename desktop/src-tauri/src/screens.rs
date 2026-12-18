//! A picture for each screen, through IDesktopWallpaper, the call Windows has for it. The theme's own wallpaper goes on every screen
//! first (src/look.rs); then the screens a person picked another picture for get theirs. What each screen had is part of the saved old
//! look, so "Put my old look back" returns every one, also one that was unplugged since. Which picture goes where is worked out in
//! plain functions here, tested without a second screen.

use serde::{Deserialize, Serialize};
use std::path::Path;

/// A screen as Windows lists it. It also lists screens that were connected once: those have no place.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Screen {
    pub id: String,
    /// left, top, right, bottom in physical px; the main screen starts at 0, 0
    pub at: [i32; 4],
    pub picture: String,
}
impl Screen {
    fn on(&self) -> bool {
        self.at[2] > self.at[0] && self.at[3] > self.at[1]
    }
    fn main(&self) -> bool {
        self.on() && self.at[0] == 0 && self.at[1] == 0
    }
}

/// One screen's picture, in a saved look. `on`: the screen was connected then, so undo must not forget it.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct Kept {
    pub id: String,
    pub picture: String,
    pub on: bool,
}

/// The wallpaper slideshow Windows was running: what it shows (one folder, or pictures in one) and how (shuffle or not, as Windows'
/// own flags, and how many milliseconds each picture stays). Kept with the old look, so undo starts it again.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct Slideshow {
    pub items: Vec<String>,
    pub options: i32,
    pub tick: u32,
}

/// The slideshow running now, if one is. Anything Windows won't say counts as none: an apply is never stopped for it.
pub fn slideshow() -> Option<Slideshow> {
    win::slideshow().ok().flatten()
}

/// Starts a kept slideshow again, after the old wallpaper is back (setting a picture stops a slideshow). Its pictures must still be there.
pub fn start_slideshow(s: &Slideshow) -> Result<(), String> {
    if s.items.is_empty() || !s.items.iter().all(|p| Path::new(p).exists()) {
        return Err("QloudUI couldn't find the slideshow's pictures".into());
    }
    win::start_slideshow(s.clone())
}

/// A connected screen beside the main one, for the Wallpaper page.
#[derive(Debug, PartialEq, Eq, Serialize)]
pub struct Other {
    pub id: String,
    pub w: i32,
    pub h: i32,
    /// where it stands, seen from the main screen
    pub side: &'static str,
}

/// Windows may hand the same path back in other letters.
fn same(a: &str, b: &str) -> bool {
    a.to_lowercase() == b.to_lowercase()
}

pub fn kept(all: &[Screen]) -> Vec<Kept> {
    all.iter().map(|s| Kept { id: s.id.clone(), picture: s.picture.clone(), on: s.on() }).collect()
}

/// The main screen's own picture, when there are two or more: Windows' one answer for the whole desktop doesn't say whose it is then.
pub fn main_picture(all: &[Screen]) -> Option<String> {
    if all.iter().filter(|s| s.on()).count() < 2 {
        return None;
    }
    all.iter().find(|s| s.main()).map(|s| s.picture.clone()).filter(|p| !p.is_empty())
}

/// The connected screens but the main one, from left to right. One that mirrors the main screen isn't another screen.
pub fn others(all: &[Screen]) -> Vec<Other> {
    let Some(m) = all.iter().find(|s| s.main()) else { return Vec::new() };
    let mut rest: Vec<_> = all.iter().filter(|s| s.on() && !s.main()).collect();
    rest.sort_by_key(|s| (s.at[0], s.at[1]));
    rest.into_iter()
        .map(|s| {
            let [l, t, r, b] = s.at;
            let side = if r <= 0 { "left" } else if l >= m.at[2] { "right" } else if b <= 0 { "above" } else { "below" };
            Other { id: s.id.clone(), w: r - l, h: b - t, side }
        })
        .collect()
}

/// Brings a saved old look up to date before an apply. A screen plugged in since gets its own line, unless it already shows a picture
/// of `ours`: that isn't its old one. `left` are the pictures the last undo couldn't put back because the screen was away.
pub fn complete(saved: &mut Vec<Kept>, now: &[Kept], left: &[Kept], ours: impl Fn(&str) -> bool) {
    for l in left.iter().filter(|l| now.iter().find(|n| n.id == l.id).is_none_or(|n| ours(&n.picture))) {
        saved.retain(|s| s.id != l.id);
        saved.push(l.clone());
    }
    for n in now {
        match saved.iter_mut().find(|s| s.id == n.id) {
            Some(s) => s.on |= n.on,
            None if !ours(&n.picture) => saved.push(n.clone()),
            None => {}
        }
    }
}

/// Look Guard: whether the screens still show what they did, or None when one screen says it all. Only the screens connected both
/// times count, so unplugging one isn't a change.
pub fn unchanged(applied: &[Kept], now: &[Kept]) -> Option<bool> {
    if applied.iter().filter(|s| s.on).count() < 2 {
        return None;
    }
    let pairs: Vec<_> = applied.iter().filter(|a| a.on).filter_map(|a| now.iter().find(|n| n.on && n.id == a.id).map(|n| (a, n))).collect();
    (!pairs.is_empty()).then(|| pairs.iter().all(|(a, n)| same(&a.picture, &n.picture)))
}

/// Which screens still need their own picture, after `base` went on every connected one.
fn missing<'a>(saved: &'a [Kept], base: &str, now: &[Screen]) -> Vec<(&'a Kept, bool)> {
    saved.iter().filter(|s| !s.picture.is_empty()).filter_map(|s| {
        let n = now.iter().find(|n| n.id == s.id);
        let on = n.is_some_and(Screen::on);
        let has = match n { Some(n) if !on => &n.picture, _ => base };
        ((n.is_some() || s.on) && !same(&s.picture, has)).then_some((s, on))
    }).collect()
}

/// Said when a screen that had a picture of its own isn't connected at undo.
pub const AWAY: &str = "A screen that isn't connected now may still have QloudUI's picture. Connect it and press Put my old look back again.";

/// What putting the screens back came to.
#[derive(Debug, Default, PartialEq, Eq)]
pub struct Back {
    pub notes: Vec<String>,
    /// Screens that are away and still have our picture: kept, so a later try can put theirs back.
    pub left: Vec<Kept>,
}

/// `set` puts one screen's picture back and says whether it took; `there` is whether a picture's file still exists.
fn back(saved: &[Kept], base: &str, now: &[Screen], there: impl Fn(&str) -> bool, mut set: impl FnMut(&Kept, bool) -> bool) -> Result<Back, String> {
    let (mut gone, mut failed, mut left) = (false, false, Vec::new());
    for (s, on) in missing(saved, base, now) {
        if !there(&s.picture) {
            gone |= on;
        } else if !set(s, on) {
            if on { failed = true } else if s.on { left.push(s.clone()) }
        }
    }
    if failed {
        return Err("another screen's wallpaper didn't come back".into());
    }
    let mut notes = Vec::new();
    if gone {
        notes.push("The old picture of another screen isn't there any more, so that screen's wallpaper stays as it is.".into());
    }
    if !left.is_empty() {
        notes.push(AWAY.into());
    }
    Ok(Back { notes, left })
}

/// Gives each screen its own old picture again, once the old wallpaper is back on all of them.
pub fn put_back(saved: &[Kept], base: &str) -> Result<Back, String> {
    let b = put_each(saved, base);
    if one_screen(saved, base) { Ok(Back::default()) } else { b }
}
/// The old wallpaper, already back, was all there was to see. Windows can name the same picture another way for a screen (a slideshow's
/// slide), so it's still tried, but what comes of it can't fail an undo that worked.
fn one_screen(saved: &[Kept], base: &str) -> bool {
    !base.is_empty() && saved.iter().filter(|s| s.on).count() < 2
}
fn put_each(saved: &[Kept], base: &str) -> Result<Back, String> {
    if saved.is_empty() {
        return Ok(Back::default()); // a save from before there were screens in it
    }
    if Path::new(base).is_file() {
        spread(base);
    }
    let now = match win::list() {
        Ok(now) => now,
        Err(_) if saved.iter().filter(|s| s.on).all(|s| same(&s.picture, base)) => return Ok(Back::default()),
        Err(e) => return Err(e),
    };
    back(saved, base, &now, |p| Path::new(p).is_file(), |s, on| {
        // an unplugged screen is read back: Windows may say yes and keep nothing
        win::set(&s.id, &s.picture).is_ok() && (on || win::list().is_ok_and(|all| all.iter().any(|n| n.id == s.id && same(&n.picture, &s.picture))))
    })
}

/// The screens and what each shows. With one screen a failure is no matter, as its picture is known anyway; with more, it stops an
/// apply before anything changes, because what the others had couldn't be put back.
pub fn now() -> Result<Vec<Screen>, String> {
    win::list().or_else(|e| if win::count() > 1 { Err(e) } else { Ok(Vec::new()) })
}

/// The path is one the helper wrote itself.
pub fn set(id: &str, picture: &Path) -> Result<(), String> {
    let p = picture.to_string_lossy();
    win::set(id, &p)?;
    settle(|s| s.id != id || same(&s.picture, &p));
    Ok(())
}

/// After a new wallpaper for the whole desktop: waits until every screen has it, so one screen's own picture, set next, isn't
/// overtaken by it and Look Guard doesn't note down the last one.
pub fn spread(picture: &str) {
    settle(|s| same(&s.picture, picture));
}
/// Two seconds or so at most, and not at all with one screen.
fn settle(done: impl Fn(&Screen) -> bool) {
    for _ in 0..20 {
        match win::list() {
            Ok(all) if all.iter().filter(|s| s.on()).count() > 1 && !all.iter().filter(|s| s.on()).all(&done) => std::thread::sleep(std::time::Duration::from_millis(100)),
            _ => return,
        }
    }
}

#[cfg(windows)]
mod win {
    use super::Screen;
    use windows::core::{HSTRING, PWSTR};
    use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CoTaskMemFree, CoUninitialize, CLSCTX_ALL, COINIT_APARTMENTTHREADED};
    use windows::Win32::UI::Shell::{DesktopWallpaper, IDesktopWallpaper};

    pub fn count() -> i32 {
        use windows_sys::Win32::UI::WindowsAndMessaging::{GetSystemMetrics, SM_CMONITORS};
        // SAFETY: a plain question, no pointers
        unsafe { GetSystemMetrics(SM_CMONITORS) }
    }

    /// A thread of its own for each ask: COM is started and ended on it, whatever the caller's thread uses COM for.
    fn ask<T: Send + 'static>(f: impl FnOnce(&IDesktopWallpaper) -> windows::core::Result<T> + Send + 'static) -> Result<T, String> {
        std::thread::spawn(move || {
            // SAFETY: COM is ended only when it started here, after the object made with it is gone
            unsafe {
                CoInitializeEx(None, COINIT_APARTMENTTHREADED).ok()?;
                let r = CoCreateInstance(&DesktopWallpaper, None, CLSCTX_ALL).and_then(|d: IDesktopWallpaper| f(&d));
                CoUninitialize();
                r
            }
        })
        .join()
        .map_err(|_| "Windows didn't answer about the screens".to_string())?
        .map_err(|e| format!("Windows didn't answer about the screens ({})", e.message()))
    }

    /// SAFETY: `p` must be text Windows allocated for the caller, or null; it's freed here and not used again
    unsafe fn text(p: PWSTR) -> String {
        if p.is_null() {
            return String::new();
        }
        let s = unsafe { String::from_utf16_lossy(p.as_wide()) };
        unsafe { CoTaskMemFree(Some(p.0 as *const _)) };
        s
    }

    pub fn list() -> Result<Vec<Screen>, String> {
        ask(|d| {
            let mut all = Vec::new();
            // SAFETY: every id outlives its calls, and each text Windows hands over is freed once, in `text`
            unsafe {
                for i in 0..d.GetMonitorDevicePathCount()? {
                    let id = text(d.GetMonitorDevicePathAt(i)?);
                    let name = HSTRING::from(id.as_str());
                    let r = d.GetMonitorRECT(&name).unwrap_or_default(); // a screen that isn't connected has none
                    let mut s = Screen { id, at: [r.left, r.top, r.right, r.bottom], picture: String::new() };
                    s.picture = match d.GetWallpaper(&name) {
                        Ok(p) => text(p),
                        Err(e) if s.on() => return Err(e),
                        Err(_) => continue,
                    };
                    all.push(s);
                }
            }
            Ok(all)
        })
    }

    pub fn set(id: &str, picture: &str) -> Result<(), String> {
        let (id, picture) = (HSTRING::from(id), HSTRING::from(picture));
        // SAFETY: both texts outlive the call
        ask(move |d| unsafe { d.SetWallpaper(&id, &picture) })
    }

    /// IDesktopWallpaper's own slideshow calls (GetStatus, GetSlideshow, GetSlideshowOptions), documented by Microsoft.
    pub fn slideshow() -> Result<Option<super::Slideshow>, String> {
        use windows::Win32::UI::Shell::{DESKTOP_SLIDESHOW_OPTIONS, DSS_SLIDESHOW, SIGDN_FILESYSPATH};
        ask(|d| {
            // SAFETY: every text Windows hands over is freed once, in `text`; the options are written to live locals
            unsafe {
                if d.GetStatus()?.0 & DSS_SLIDESHOW.0 == 0 {
                    return Ok(None);
                }
                // a slideshow of something that isn't a folder on disk (a library) is kept with no items: undo then says to turn it on again
                let read = || -> windows::core::Result<Vec<String>> {
                    let all = d.GetSlideshow()?;
                    (0..all.GetCount()?).map(|i| Ok(text(all.GetItemAt(i)?.GetDisplayName(SIGDN_FILESYSPATH)?))).collect()
                };
                let items = read().unwrap_or_default();
                let (mut options, mut tick) = (DESKTOP_SLIDESHOW_OPTIONS(0), 0);
                d.GetSlideshowOptions(&mut options, &mut tick)?;
                Ok(Some(super::Slideshow { items, options: options.0, tick }))
            }
        })
    }

    pub fn start_slideshow(s: super::Slideshow) -> Result<(), String> {
        use windows::Win32::UI::Shell::{ILCreateFromPathW, ILFree, SHCreateShellItemArrayFromIDLists, DESKTOP_SLIDESHOW_OPTIONS};
        ask(move |d| {
            // SAFETY: each item list is made here from a path, used for the one call, and freed once after it
            unsafe {
                let lists: Vec<_> = s.items.iter().map(|p| ILCreateFromPathW(&HSTRING::from(p.as_str()))).collect();
                let r = if lists.iter().any(|l| l.is_null()) {
                    Err(windows::Win32::Foundation::E_INVALIDARG.into())
                } else {
                    let ptrs: Vec<_> = lists.iter().map(|l| *l as *const _).collect();
                    SHCreateShellItemArrayFromIDLists(&ptrs).and_then(|all| d.SetSlideshow(&all))
                };
                for l in lists.into_iter().filter(|l| !l.is_null()) {
                    ILFree(Some(l));
                }
                r?;
                d.SetSlideshowOptions(DESKTOP_SLIDESHOW_OPTIONS(s.options), s.tick)
            }
        })
    }
}

#[cfg(not(windows))]
mod win {
    pub fn count() -> i32 { 1 }
    pub fn list() -> Result<Vec<super::Screen>, String> { Err("only on Windows".into()) }
    pub fn set(_: &str, _: &str) -> Result<(), String> { Err("only on Windows".into()) }
    pub fn slideshow() -> Result<Option<super::Slideshow>, String> { Ok(None) }
    pub fn start_slideshow(_: super::Slideshow) -> Result<(), String> { Err("only on Windows".into()) }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn screen(id: &str, at: [i32; 4], picture: &str) -> Screen {
        Screen { id: id.into(), at, picture: picture.into() }
    }
    fn k(id: &str, picture: &str, on: bool) -> Kept {
        Kept { id: id.into(), picture: picture.into(), on }
    }
    const MAIN: [i32; 4] = [0, 0, 1920, 1080];
    const RIGHT: [i32; 4] = [1920, 0, 4480, 1440];
    const AWAY: [i32; 4] = [0; 4];
    fn ours(p: &str) -> bool {
        p.starts_with("ours")
    }
    /// Runs `back` with every file there, and tells which screens were set.
    fn run(saved: &[Kept], base: &str, now: &[Screen], takes: impl Fn(&str) -> bool) -> (Result<Back, String>, Vec<String>) {
        let mut done = Vec::new();
        let r = back(saved, base, now, |p| p != "deleted", |s, _| { done.push(format!("{}={}", s.id, s.picture)); takes(&s.id) });
        (r, done)
    }

    #[test]
    fn lists_the_other_screens_left_to_right_with_their_side() {
        let all = [screen("r", RIGHT, ""), screen("m", MAIN, ""), screen("old", AWAY, ""), screen("mirror", MAIN, ""), screen("l", [-1080, -400, 0, 1520], ""), screen("up", [0, -1080, 1920, 0], "")];
        let o = others(&all);
        assert_eq!(o.iter().map(|o| (o.id.as_str(), o.side)).collect::<Vec<_>>(), [("l", "left"), ("up", "above"), ("r", "right")]);
        assert_eq!((o[0].w, o[0].h), (1080, 1920));
        assert!(others(&[screen("m", MAIN, ""), screen("old", AWAY, "")]).is_empty(), "one screen, and one that was connected once");
    }

    #[test]
    fn one_screen_leaves_the_saved_wallpaper_to_the_call_used_before() {
        assert_eq!(main_picture(&[screen("m", MAIN, "a"), screen("old", AWAY, "b")]), None);
        assert_eq!(main_picture(&[screen("r", RIGHT, "b"), screen("m", MAIN, "a")]), Some("a".into()));
        assert_eq!(main_picture(&[screen("r", RIGHT, "b"), screen("m", MAIN, "")]), None);
    }

    #[test]
    fn undo_gives_each_screen_its_own_picture_and_leaves_the_rest() {
        let saved = [k("m", "a", true), k("r", "b", true)];
        let now = [screen("m", MAIN, "a"), screen("r", RIGHT, "a")];
        assert_eq!(run(&saved, "A", &now, |_| true), (Ok(Back::default()), vec!["r=b".to_string()]));
        let alike = [k("m", "a", true), k("r", "a", true)];
        assert_eq!(run(&alike, "a", &now, |_| true).1, Vec::<String>::new(), "the one call for every screen did it");
    }

    #[test]
    fn undo_with_the_main_screen_swapped_still_goes_by_screen() {
        let saved = [k("m", "a", true), k("r", "b", true)];
        let now = [screen("m", [-1920, 0, 0, 1080], "a"), screen("r", [0, 0, 2560, 1440], "a")];
        assert_eq!(run(&saved, "a", &now, |_| true).1, ["r=b"]);
    }

    #[test]
    fn a_screen_unplugged_since_is_tried_and_kept_for_later_if_it_doesnt_take() {
        let saved = [k("m", "a", true), k("r", "b", true)];
        for now in [vec![screen("m", MAIN, "a"), screen("r", AWAY, "ours")], vec![screen("m", MAIN, "a")]] {
            assert_eq!(run(&saved, "a", &now, |_| true), (Ok(Back::default()), vec!["r=b".to_string()]));
            let b = run(&saved, "a", &now, |_| false).0.unwrap();
            assert_eq!(b.left, [k("r", "b", true)]);
            assert_eq!(b.notes.len(), 1);
        }
        // plugged in again: only what was left is put back, and the main screen isn't touched
        let again = [screen("m", MAIN, "a"), screen("r", RIGHT, "ours")];
        assert_eq!(run(&[k("r", "b", true)], "", &again, |_| true), (Ok(Back::default()), vec!["r=b".to_string()]));
    }

    #[test]
    fn a_screen_from_long_ago_never_holds_up_or_clutters_undo() {
        let saved = [k("m", "a", true), k("projector", "p", false)];
        assert_eq!(run(&saved, "a", &[screen("m", MAIN, "a")], |_| false), (Ok(Back::default()), vec![]));
        let known = [screen("m", MAIN, "a"), screen("projector", AWAY, "ours")];
        assert_eq!(run(&saved, "a", &known, |_| false).0, Ok(Back::default()), "tried, and nothing said when it doesn't take");
    }

    #[test]
    fn undo_says_a_deleted_picture_and_fails_when_a_connected_screen_refuses() {
        let now = [screen("m", MAIN, "a"), screen("r", RIGHT, "a")];
        let b = run(&[k("m", "a", true), k("r", "deleted", true)], "a", &now, |_| true);
        assert_eq!((b.0.unwrap().notes.len(), b.1.len()), (1, 0));
        assert!(run(&[k("m", "a", true), k("r", "b", true)], "a", &now, |_| false).0.is_err(), "so the save is kept for another try");
        assert_eq!(run(&[k("r", "", true)], "a", &now, |_| true).1.len(), 0, "a screen without a picture has none to put back");
    }

    #[test]
    fn with_one_screen_nothing_here_can_fail_an_undo_that_worked() {
        assert!(one_screen(&[k("a", "slide.jpg", true), k("old", "x.jpg", false)], "transcoded"));
        assert!(!one_screen(&[k("a", "a.jpg", true), k("b", "b.jpg", true)], "a.jpg"));
        assert!(!one_screen(&[k("b", "b.jpg", true)], ""), "one the last undo left is all there is to put back");
        // a picture that's gone, as a slideshow's slide may be, and whatever Windows answers: no error and no word of another screen
        assert_eq!(put_back(&[k("nowhere", r"C:\nowhere\slide.jpg", true)], r"C:\nowhere\transcoded"), Ok(Back::default()));
    }

    #[test]
    fn a_screen_plugged_in_after_the_first_apply_is_saved_unless_it_shows_our_picture() {
        let mut saved = vec![k("m", "a", true), k("old", "o", false)];
        complete(&mut saved, &[k("m", "ours-1", true), k("r", "b", true), k("l", "ours-1", true), k("old", "ours-1", true)], &[], ours);
        assert_eq!(saved, [k("m", "a", true), k("old", "o", true), k("r", "b", true)]);
    }

    #[test]
    fn what_the_last_undo_left_comes_first_until_the_person_changes_it() {
        let left = [k("r", "b", true)];
        for (now, want) in [("ours-1", "b"), ("new", "new")] {
            let now = [k("m", "a", true), k("r", now, true)];
            let mut saved = now.to_vec(); // a fresh save, made just now
            complete(&mut saved, &now, &left, ours);
            assert_eq!(saved, [k("m", "a", true), k("r", want, true)]);
        }
        let mut saved = vec![k("m", "a", true)];
        complete(&mut saved, &[k("m", "a", true)], &left, ours);
        assert_eq!(saved, [k("m", "a", true), k("r", "b", true)], "still away: kept");
    }

    #[test]
    fn look_guard_compares_the_screens_connected_both_times() {
        let applied = [k("m", r"C:\a", true), k("r", "b", true), k("old", "x", false)];
        assert_eq!(unchanged(&applied, &[k("m", r"c:\A", true), k("r", "b", true), k("old", "y", true)]), Some(true));
        assert_eq!(unchanged(&applied, &[k("m", r"C:\a", true), k("r", "c", true)]), Some(false));
        assert_eq!(unchanged(&applied, &[k("m", r"C:\a", true), k("r", "c", false)]), Some(true), "unplugged");
        assert_eq!(unchanged(&applied, &[]), None);
        assert_eq!(unchanged(&[k("m", "a", true)], &[k("m", "b", true)]), None, "one screen is compared as before");
    }

    /// Only reads: what Windows says about this computer's screens.
    #[cfg(windows)]
    #[test]
    fn windows_lists_its_screens_and_their_pictures() {
        if win::count() < 1 {
            return; // a build machine may have no screen at all
        }
        let t = std::time::Instant::now();
        match now() {
            Ok(all) => {
                println!("{} listed, {} connected, {} beside the main one, in {:?}", all.len(), all.iter().filter(|s| s.on()).count(), others(&all).len(), t.elapsed());
                let whole = crate::look::current().unwrap().wallpaper;
                println!("the main screen's picture is the one the call for the whole desktop names: {}", all.iter().any(|s| s.main() && same(&s.picture, &whole)));
                assert!(all.iter().all(|s| !s.id.is_empty()));
            }
            Err(e) => panic!("{e}"),
        }
    }
}
