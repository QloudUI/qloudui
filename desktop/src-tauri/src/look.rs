//! Layer 1 of docs/plans/native-apply.md: the parts of a theme Windows draws itself, set through Windows' own settings,
//! with what was there before saved so "Put my old look back" works. Part of the bridge: nothing else calls these APIs.
//!
//! Only plain values come in (a picture the helper saved itself, a fit, two modes, one colour), never text from a theme file.
//! The accent has no supported API: Windows keeps it in six registry values and an eight-shade palette that change together,
//! as Settings does (community-documented, not Microsoft's; see docs/plans/native-apply.md). The lock screen picture is in src/lock.rs.

use crate::screens;
use serde::{Deserialize, Serialize};
use std::path::Path;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Mode {
    Light,
    Dark,
}

/// The theme's wallpaper fits, as in src/schema/theme.ts.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Fit {
    Cover,
    Contain,
    Center,
    Tile,
}

impl Fit {
    /// Windows' own values under Control Panel\Desktop: (WallpaperStyle, TileWallpaper).
    pub fn registry(self) -> (&'static str, &'static str) {
        match self {
            Fit::Cover => ("10", "0"),
            Fit::Contain => ("6", "0"),
            Fit::Center => ("0", "0"),
            Fit::Tile => ("0", "1"),
        }
    }
}

/// The look before an apply. Missing values stay missing on restore, so nothing is invented.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct Saved {
    /// With more than one screen, the main one's.
    pub wallpaper: String,
    pub style: Option<String>,
    pub tile: Option<String>,
    pub system_light: Option<u32>,
    pub apps_light: Option<u32>,
    /// The accent's values. Saves from before the accent was applied have none, so they default to "not saved".
    #[serde(default)]
    pub accent: Option<SavedAccent>,
    /// A copy of the lock screen picture from before, kept by the helper (src/helper.rs). None until a lock screen is applied.
    #[serde(default)]
    pub lock: Option<String>,
    /// What each screen showed (src/screens.rs). Saves from before it was kept have none.
    #[serde(default)]
    pub screens: Vec<screens::Kept>,
    /// The wallpaper slideshow that was running, if one was, so undo starts it again.
    #[serde(default)]
    pub slideshow: Option<screens::Slideshow>,
    /// Windows Spotlight was the wallpaper. It has no API to turn it on again, so undo says how to.
    #[serde(default)]
    pub spotlight: bool,
}

/// The accent as Windows keeps it. A value that was missing is taken out again on undo.
#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct SavedAccent {
    pub palette: Option<Vec<u8>>,
    pub menu: Option<u32>,
    pub start: Option<u32>,
    pub dwm: Option<u32>,
    pub colorization: Option<u32>,
    pub afterglow: Option<u32>,
    pub auto: Option<u32>,
}

/// Windows' eight accent shades (AccentPalette): three lighter, the accent, three darker, then one more that is kept as it was.
/// Each is red, green, blue and a zero byte.
pub fn palette(rgb: [u8; 3], last: [u8; 4]) -> [u8; 32] {
    let mix = |to: f32, k: f32| rgb.map(|c| (c as f32 + (to - c as f32) * k).round() as u8);
    let shades = [mix(255.0, 0.6), mix(255.0, 0.4), mix(255.0, 0.2), rgb, mix(0.0, 0.15), mix(0.0, 0.45), mix(0.0, 0.7)];
    let mut p = [0u8; 32];
    for (i, c) in shades.iter().enumerate() {
        p[i * 4..i * 4 + 3].copy_from_slice(c);
    }
    p[28..].copy_from_slice(&last);
    p
}

/// A colour as Windows' DWORDs hold it: alpha, blue, green, red (AccentColor) or alpha, red, green, blue (ColorizationColor).
pub fn abgr([r, g, b]: [u8; 3]) -> u32 {
    0xff00_0000 | (b as u32) << 16 | (g as u32) << 8 | r as u32
}
pub fn argb(alpha: u8, [r, g, b]: [u8; 3]) -> u32 {
    (alpha as u32) << 24 | (r as u32) << 16 | (g as u32) << 8 | b as u32
}

/// "#rrggbb", and nothing else, as a colour.
pub fn hex(s: &str) -> Option<[u8; 3]> {
    let h = s.strip_prefix('#').filter(|h| h.len() == 6 && h.bytes().all(|c| c.is_ascii_hexdigit()))?;
    let byte = |i: usize| u8::from_str_radix(&h[i..i + 2], 16).ok();
    Some([byte(0)?, byte(2)?, byte(4)?])
}

/// A wallpaper must be a whole path to a picture Windows reads. Checked before anything changes.
pub fn check_picture(p: &Path) -> Result<(), String> {
    let ext = p.extension().and_then(|e| e.to_str()).map(str::to_ascii_lowercase);
    if !p.is_absolute() {
        return Err("the wallpaper needs a whole path".into());
    }
    if !matches!(ext.as_deref(), Some("jpg" | "jpeg" | "png" | "bmp")) {
        return Err("the wallpaper must be a JPEG, PNG or BMP picture".into());
    }
    if !p.is_file() {
        return Err("the wallpaper file isn't there".into());
    }
    Ok(())
}

pub(crate) const DESKTOP: &str = r"Control Panel\Desktop";
pub(crate) const PERSONALIZE: &str = r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize";
pub(crate) const ACCENT: &str = r"Software\Microsoft\Windows\CurrentVersion\Explorer\Accent";
pub(crate) const DWM: &str = r"Software\Microsoft\Windows\DWM";
/// Where Settings notes the kind of background. Not documented by Microsoft: only read, only to word a note on undo, never written.
const WALLPAPERS: &str = r"Software\Microsoft\Windows\CurrentVersion\Explorer\Wallpapers";
const SPOTLIGHT: u32 = 3;

/// The accent as it is now. A value that can't be read stops the apply before anything changes, so undo never takes out
/// a value it only failed to read.
pub fn current_accent() -> Result<SavedAccent, String> {
    Ok(SavedAccent {
        palette: win::get_binary(ACCENT, "AccentPalette")?,
        menu: win::get_dword(ACCENT, "AccentColorMenu")?,
        start: win::get_dword(ACCENT, "StartColorMenu")?,
        dwm: win::get_dword(DWM, "AccentColor")?,
        colorization: win::get_dword(DWM, "ColorizationColor")?,
        afterglow: win::get_dword(DWM, "ColorizationAfterglow")?,
        auto: win::get_dword(DESKTOP, "AutoColorization")?,
    })
}

/// Sets the Windows accent, as Settings, Personalisation, Colours does with "Manual".
pub fn set_accent(rgb: [u8; 3]) -> Result<(), String> {
    let last = win::get_binary(ACCENT, "AccentPalette").ok().flatten().and_then(|p| p.get(28..32)?.try_into().ok()).unwrap_or([0xf7, 0x63, 0x0c, 0]);
    let p = palette(rgb, last);
    let dark1 = [p[16], p[17], p[18]]; // Windows' own defaults pair StartColorMenu with the first darker shade
    win::set_dword(DESKTOP, "AutoColorization", 0)?; // stop Windows picking the accent from the wallpaper
    win::set_binary(ACCENT, "AccentPalette", &p)?;
    win::set_dword(ACCENT, "AccentColorMenu", abgr(rgb))?;
    win::set_dword(ACCENT, "StartColorMenu", abgr(dark1))?;
    win::set_dword(DWM, "AccentColor", abgr(rgb))?;
    win::set_dword(DWM, "ColorizationColor", argb(0xc4, rgb))?;
    win::set_dword(DWM, "ColorizationAfterglow", argb(0xc4, rgb))?;
    win::broadcast("ImmersiveColorSet");
    Ok(())
}

pub fn current() -> Result<Saved, String> {
    let all = screens::now()?;
    Ok(Saved {
        wallpaper: match screens::main_picture(&all) { Some(p) => p, None => win::wallpaper()? },
        style: win::get_sz(DESKTOP, "WallpaperStyle"),
        tile: win::get_sz(DESKTOP, "TileWallpaper"),
        system_light: win::get_dword(PERSONALIZE, "SystemUsesLightTheme")?,
        apps_light: win::get_dword(PERSONALIZE, "AppsUseLightTheme")?,
        accent: Some(current_accent()?),
        lock: None,
        screens: screens::kept(&all),
        slideshow: screens::slideshow(),
        spotlight: win::get_dword(WALLPAPERS, "BackgroundType").ok().flatten() == Some(SPOTLIGHT),
    })
}

/// The main screen shows a picture from this folder. One answer does for the whole desktop, unless the screens differ.
#[cfg(windows)]
pub fn wallpaper_from(dir: &Path) -> bool {
    let own = dir.to_string_lossy().to_lowercase();
    let from = |p: &str| p.to_lowercase().starts_with(&own);
    win::wallpaper().is_ok_and(|p| from(&p)) || screens::now().ok().and_then(|all| screens::main_picture(&all)).is_some_and(|p| from(&p))
}

pub fn set_wallpaper(p: &Path, fit: Fit) -> Result<(), String> {
    check_picture(p)?;
    let (style, tile) = fit.registry();
    win::set_sz(DESKTOP, "WallpaperStyle", style)?;
    win::set_sz(DESKTOP, "TileWallpaper", tile)?;
    win::set_wallpaper(&p.to_string_lossy())
}

/// Light or dark for Windows itself (taskbar, Start) and for apps, as in Settings, Personalisation, Colours.
pub fn set_modes(windows: Mode, apps: Mode) -> Result<(), String> {
    let on = |m: Mode| u32::from(m == Mode::Light);
    win::set_dword(PERSONALIZE, "SystemUsesLightTheme", on(windows))?;
    win::set_dword(PERSONALIZE, "AppsUseLightTheme", on(apps))?;
    win::broadcast("ImmersiveColorSet");
    Ok(())
}

/// Look Guard: which parts of the look differ now from right after the last apply. Windows updates are known to reset the
/// wallpaper and accent, and a change in Settings counts too. The accent is compared by its base colour and whether Windows
/// picks it from the wallpaper, not by the shade table, which Windows may work out again on its own.
pub fn drift(applied: &Saved, now: &Saved) -> Vec<&'static str> {
    let mut out = Vec::new();
    let same = screens::unchanged(&applied.screens, &now.screens).unwrap_or_else(|| applied.wallpaper.eq_ignore_ascii_case(&now.wallpaper));
    if !same || applied.style != now.style || applied.tile != now.tile {
        out.push("wallpaper");
    }
    // parts the theme left alone have no value in the record (only, below), so the person's own changes to them don't count
    let modes = applied.system_light.is_some() || applied.apps_light.is_some();
    if modes && (applied.system_light, applied.apps_light) != (now.system_light, now.apps_light) {
        out.push("mode");
    }
    let accent = |s: &Saved| s.accent.as_ref().map(|a| (a.menu, a.auto));
    if applied.accent.is_some() && accent(applied) != accent(now) {
        out.push("accent");
    }
    out
}

/// The look with only the parts a theme set: light or dark and the accent are dropped when it left them alone. Restoring a
/// look skips missing values, so Put it back never touches them either.
pub fn only(now: Saved, modes: bool, accent: bool) -> Saved {
    Saved { system_light: now.system_light.filter(|_| modes), apps_light: now.apps_light.filter(|_| modes), accent: now.accent.filter(|_| accent), lock: None, ..now }
}

/// For undo: where Windows had no light or dark value before, the one a theme wrote is taken out again (restore skips what is missing).
pub fn clear_modes(s: &Saved) -> Result<(), String> {
    if s.system_light.is_none() { win::delete(PERSONALIZE, "SystemUsesLightTheme")? }
    if s.apps_light.is_none() { win::delete(PERSONALIZE, "AppsUseLightTheme")? }
    Ok(())
}

/// Puts each part back even when another fails. Ok carries a note for what can never come back (the old wallpaper's file
/// was deleted since); Err says what failed and may work on a second try.
pub fn restore(s: &Saved) -> Result<Option<String>, String> {
    let mut failed = Vec::new();
    let mut try_part = |what: &str, r: Result<(), String>| if r.is_err() { failed.push(what.to_string()) };
    if let Some(v) = &s.style {
        try_part("the wallpaper's fit", win::set_sz(DESKTOP, "WallpaperStyle", v));
    }
    if let Some(v) = &s.tile {
        try_part("the wallpaper's fit", win::set_sz(DESKTOP, "TileWallpaper", v));
    }
    // an empty path means no picture, which Windows accepts
    let gone = !s.wallpaper.is_empty() && !Path::new(&s.wallpaper).is_file();
    if !gone {
        try_part("the wallpaper", win::set_wallpaper(&s.wallpaper));
    }
    if let Some(v) = s.system_light {
        try_part("light or dark", win::set_dword(PERSONALIZE, "SystemUsesLightTheme", v));
    }
    if let Some(v) = s.apps_light {
        try_part("light or dark", win::set_dword(PERSONALIZE, "AppsUseLightTheme", v));
    }
    if let Some(a) = &s.accent {
        let dword = |key: &str, name: &str, v: Option<u32>| match v { Some(v) => win::set_dword(key, name, v), None => win::delete(key, name) };
        let mut r = vec![
            dword(ACCENT, "AccentColorMenu", a.menu),
            dword(ACCENT, "StartColorMenu", a.start),
            dword(DWM, "AccentColor", a.dwm),
            dword(DWM, "ColorizationColor", a.colorization),
            dword(DWM, "ColorizationAfterglow", a.afterglow),
            dword(DESKTOP, "AutoColorization", a.auto),
        ];
        r.push(match &a.palette { Some(p) => win::set_binary(ACCENT, "AccentPalette", p), None => win::delete(ACCENT, "AccentPalette") });
        try_part("the accent", r.into_iter().collect());
    }
    win::broadcast("ImmersiveColorSet");
    failed.dedup();
    if !failed.is_empty() {
        return Err(format!("{} didn't come back", failed.join(" and ")));
    }
    Ok(gone.then(|| "Your old wallpaper's file isn't there any more, so the wallpaper stays as it is.".to_string()))
}

#[cfg(windows)]
pub(crate) mod win {
    use std::ffi::c_void;
    use std::ptr::null_mut;
    use windows_sys::Win32::Foundation::ERROR_SUCCESS;
    use windows_sys::Win32::Foundation::ERROR_FILE_NOT_FOUND;
    use windows_sys::Win32::System::Registry::{
        RegDeleteKeyValueW, RegGetValueW, RegSetKeyValueW, HKEY_CURRENT_USER, REG_BINARY, REG_DWORD, REG_SZ, RRF_RT_REG_BINARY, RRF_RT_REG_DWORD, RRF_RT_REG_SZ,
    };
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        SendMessageTimeoutW, SystemParametersInfoW, HWND_BROADCAST, SMTO_ABORTIFHUNG, SPIF_SENDCHANGE, SPIF_UPDATEINIFILE, SPI_GETDESKWALLPAPER,
        SPI_SETDESKWALLPAPER, WM_SETTINGCHANGE,
    };

    fn wide(s: &str) -> Vec<u16> {
        s.encode_utf16().chain(Some(0)).collect()
    }

    pub fn get_sz(key: &str, name: &str) -> Option<String> {
        let (k, n) = (wide(key), wide(name));
        let mut buf = vec![0u16; 1024];
        let mut len = (buf.len() * 2) as u32;
        let r = unsafe { RegGetValueW(HKEY_CURRENT_USER, k.as_ptr(), n.as_ptr(), RRF_RT_REG_SZ, null_mut(), buf.as_mut_ptr() as *mut c_void, &mut len) };
        (r == ERROR_SUCCESS).then(|| String::from_utf16_lossy(&buf[..(len as usize / 2).saturating_sub(1)]))
    }

    /// Ok(None) only when the value isn't there; any other failure is an error.
    fn found<T>(r: u32, name: &str, v: impl FnOnce() -> T) -> Result<Option<T>, String> {
        match r {
            ERROR_SUCCESS => Ok(Some(v())),
            ERROR_FILE_NOT_FOUND => Ok(None),
            _ => Err(format!("Windows didn't let the app read {name} (error {r})")),
        }
    }

    /// As get_sz, but a value that couldn't be read is an error: for a save that takes out what wasn't there.
    pub fn get_text(key: &str, name: &str) -> Result<Option<String>, String> {
        let (k, n) = (wide(key), wide(name));
        let mut buf = vec![0u16; 4096];
        let mut len = (buf.len() * 2) as u32;
        let r = unsafe { RegGetValueW(HKEY_CURRENT_USER, k.as_ptr(), n.as_ptr(), RRF_RT_REG_SZ, null_mut(), buf.as_mut_ptr() as *mut c_void, &mut len) };
        found(r, name, || String::from_utf16_lossy(&buf[..(len as usize / 2).saturating_sub(1)]))
    }

    pub fn get_dword(key: &str, name: &str) -> Result<Option<u32>, String> {
        let (k, n) = (wide(key), wide(name));
        let (mut v, mut len) = (0u32, 4u32);
        let r = unsafe { RegGetValueW(HKEY_CURRENT_USER, k.as_ptr(), n.as_ptr(), RRF_RT_REG_DWORD, null_mut(), &mut v as *mut u32 as *mut c_void, &mut len) };
        found(r, name, || v)
    }

    pub fn set_sz(key: &str, name: &str, value: &str) -> Result<(), String> {
        let (k, n, v) = (wide(key), wide(name), wide(value));
        let r = unsafe { RegSetKeyValueW(HKEY_CURRENT_USER, k.as_ptr(), n.as_ptr(), REG_SZ, v.as_ptr() as *const c_void, (v.len() * 2) as u32) };
        if r == ERROR_SUCCESS { Ok(()) } else { Err(format!("Windows didn't save {name} (error {r})")) }
    }

    pub fn set_dword(key: &str, name: &str, value: u32) -> Result<(), String> {
        let (k, n) = (wide(key), wide(name));
        let r = unsafe { RegSetKeyValueW(HKEY_CURRENT_USER, k.as_ptr(), n.as_ptr(), REG_DWORD, &value as *const u32 as *const c_void, 4) };
        if r == ERROR_SUCCESS { Ok(()) } else { Err(format!("Windows didn't save {name} (error {r})")) }
    }

    pub fn get_binary(key: &str, name: &str) -> Result<Option<Vec<u8>>, String> {
        let (k, n) = (wide(key), wide(name));
        let mut buf = vec![0u8; 4096];
        let mut len = buf.len() as u32;
        let r = unsafe { RegGetValueW(HKEY_CURRENT_USER, k.as_ptr(), n.as_ptr(), RRF_RT_REG_BINARY, null_mut(), buf.as_mut_ptr() as *mut c_void, &mut len) };
        found(r, name, || buf[..len as usize].to_vec())
    }

    pub fn set_binary(key: &str, name: &str, value: &[u8]) -> Result<(), String> {
        let (k, n) = (wide(key), wide(name));
        let r = unsafe { RegSetKeyValueW(HKEY_CURRENT_USER, k.as_ptr(), n.as_ptr(), REG_BINARY, value.as_ptr() as *const c_void, value.len() as u32) };
        if r == ERROR_SUCCESS { Ok(()) } else { Err(format!("Windows didn't save {name} (error {r})")) }
    }

    /// Takes a value out. One that was already missing counts as done.
    pub fn delete(key: &str, name: &str) -> Result<(), String> {
        let (k, n) = (wide(key), wide(name));
        let r = unsafe { RegDeleteKeyValueW(HKEY_CURRENT_USER, k.as_ptr(), n.as_ptr()) };
        if r == ERROR_SUCCESS || r == ERROR_FILE_NOT_FOUND { Ok(()) } else { Err(format!("Windows didn't remove {name} (error {r})")) }
    }

    pub fn wallpaper() -> Result<String, String> {
        let mut buf = vec![0u16; 1024];
        let ok = unsafe { SystemParametersInfoW(SPI_GETDESKWALLPAPER, buf.len() as u32, buf.as_mut_ptr() as *mut c_void, 0) };
        if ok == 0 {
            return Err("Windows didn't say which wallpaper is set".into());
        }
        let end = buf.iter().position(|&c| c == 0).unwrap_or(buf.len());
        Ok(String::from_utf16_lossy(&buf[..end]))
    }

    pub fn set_wallpaper(path: &str) -> Result<(), String> {
        let mut p = wide(path);
        let ok = unsafe { SystemParametersInfoW(SPI_SETDESKWALLPAPER, 0, p.as_mut_ptr() as *mut c_void, SPIF_UPDATEINIFILE | SPIF_SENDCHANGE) };
        if ok == 0 { Err("Windows didn't take the wallpaper".into()) } else { Ok(()) }
    }

    /// Tells open windows a setting changed, so the taskbar and apps redraw in the new mode.
    /// On a thread of its own: every open program gets to answer, and one that is stuck takes a second. The value is already written,
    /// so nobody has to wait for that.
    pub fn broadcast(what: &'static str) {
        std::thread::spawn(move || {
            let w = wide(what);
            let mut out = 0usize;
            unsafe { SendMessageTimeoutW(HWND_BROADCAST, WM_SETTINGCHANGE, 0, w.as_ptr() as isize, SMTO_ABORTIFHUNG, 1000, &mut out) };
        });
    }
}

/// On a Mac the same calls reach the wallpaper and light or dark through System Events, which asks the person once to allow it. The
/// wallpaper's fit and the accent have no such way in, so those do nothing here and the Apply page says so.
#[cfg(target_os = "macos")]
mod win {
    fn ask(what: &str) -> Result<String, String> {
        crate::taskbar::osascript(&format!("tell application \"System Events\" to {what}"))
            .ok_or_else(|| "QloudUI isn't allowed to change it. Turn on System Events for QloudUI in System Settings, Privacy & Security, Automation".into())
    }
    pub fn get_sz(_: &str, _: &str) -> Option<String> { None }
    pub fn get_binary(_: &str, _: &str) -> Result<Option<Vec<u8>>, String> { Ok(None) }
    pub fn set_binary(_: &str, _: &str, _: &[u8]) -> Result<(), String> { Ok(()) }
    pub fn delete(_: &str, _: &str) -> Result<(), String> { Ok(()) }
    pub fn set_sz(_: &str, _: &str, _: &str) -> Result<(), String> { Ok(()) }
    pub fn get_dword(key: &str, _: &str) -> Result<Option<u32>, String> {
        if key != super::PERSONALIZE { return Ok(None) }
        Ok(Some(u32::from(ask("tell appearance preferences to get dark mode")? != "true")))
    }
    // one setting for everything: the theme's Windows one, as the website's Mac page says
    pub fn set_dword(key: &str, name: &str, light: u32) -> Result<(), String> {
        if key != super::PERSONALIZE || name != "SystemUsesLightTheme" { return Ok(()) }
        ask(&format!("tell appearance preferences to set dark mode to {}", light == 0)).map(|_| ())
    }
    // shortcut: undo puts this one picture on every screen, keep one per screen when people ask for it
    pub fn wallpaper() -> Result<String, String> { ask("get picture of current desktop") }
    pub fn set_wallpaper(path: &str) -> Result<(), String> {
        let quoted = path.replace('\\', "\\\\").replace('"', "\\\"");
        ask(&format!("tell every desktop to set picture to \"{quoted}\""))?;
        // macOS goes on naming the old picture for a moment. Whoever reads the look next (Look Guard's record) would keep the old one
        // as the applied one, so this waits for the new name; after 5 seconds it goes on all the same
        let t = std::time::Instant::now();
        while t.elapsed().as_secs() < 5 && wallpaper().is_ok_and(|now| now != path) {
            std::thread::sleep(std::time::Duration::from_millis(150));
        }
        Ok(())
    }
    pub fn broadcast(_: &str) {}
}

#[cfg(not(any(windows, target_os = "macos")))]
mod win {
    const NO: &str = "only on Windows";
    pub fn get_sz(_: &str, _: &str) -> Option<String> { None }
    pub fn get_dword(_: &str, _: &str) -> Result<Option<u32>, String> { Err(NO.into()) }
    pub fn get_binary(_: &str, _: &str) -> Result<Option<Vec<u8>>, String> { Err(NO.into()) }
    pub fn set_binary(_: &str, _: &str, _: &[u8]) -> Result<(), String> { Err(NO.into()) }
    pub fn delete(_: &str, _: &str) -> Result<(), String> { Err(NO.into()) }
    pub fn set_sz(_: &str, _: &str, _: &str) -> Result<(), String> { Err(NO.into()) }
    pub fn set_dword(_: &str, _: &str, _: u32) -> Result<(), String> { Err(NO.into()) }
    pub fn wallpaper() -> Result<String, String> { Err(NO.into()) }
    pub fn set_wallpaper(_: &str) -> Result<(), String> { Err(NO.into()) }
    pub fn broadcast(_: &str) {}
}

/// The tests that change the real computer take turns: two of them flip the same light and dark.
#[cfg(all(test, windows))]
pub static REAL_PC: std::sync::Mutex<()> = std::sync::Mutex::new(());
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_save_from_before_slideshows_were_kept_reads_as_none() {
        let old = r#"{"wallpaper":"C:\\a.jpg","style":"10","tile":"0","system_light":1,"apps_light":0}"#;
        let s: Saved = serde_json::from_str(old).unwrap();
        assert_eq!((s.slideshow, s.spotlight), (None, false));
    }

    #[test]
    fn fits_match_windows_own_values() {
        let all = [Fit::Cover, Fit::Contain, Fit::Center, Fit::Tile].map(Fit::registry);
        assert_eq!(all, [("10", "0"), ("6", "0"), ("0", "0"), ("0", "1")]);
    }

    #[test]
    fn refuses_a_wallpaper_that_isnt_a_whole_path_to_a_picture() {
        assert!(check_picture(Path::new("wall.jpg")).is_err());
        let dir = std::env::temp_dir();
        let txt = dir.join("crackedui-not-a-picture.txt");
        std::fs::write(&txt, b"x").unwrap();
        assert!(check_picture(&txt).is_err());
        assert!(check_picture(&dir.join("crackedui-missing.png")).is_err());
    }

    #[test]
    fn makes_eight_shades_around_the_accent_in_windows_own_byte_order() {
        let p = palette([0x00, 0x78, 0xd4], [0xf7, 0x63, 0x0c, 0]);
        assert_eq!(&p[12..16], &[0x00, 0x78, 0xd4, 0], "the accent itself is the fourth shade");
        assert_eq!(&p[28..], &[0xf7, 0x63, 0x0c, 0], "the last shade is kept");
        let light = |i: usize| p[i * 4] as u32 + p[i * 4 + 1] as u32 + p[i * 4 + 2] as u32;
        assert!((0..6).all(|i| light(i) > light(i + 1)), "each shade is darker than the one before");
        assert!((0..8).all(|i| p[i * 4 + 3] == 0));
    }

    #[test]
    fn writes_colours_the_way_windows_reads_them() {
        assert_eq!(abgr([0x12, 0x34, 0x56]), 0xff56_3412);
        // Windows' own default blue: AccentColorMenu ffd77800, ColorizationColor c40078d7
        assert_eq!((abgr([0x00, 0x78, 0xd7]), argb(0xc4, [0x00, 0x78, 0xd7])), (0xffd7_7800, 0xc400_78d7));
        assert_eq!(argb(0xc4, [0x12, 0x34, 0x56]), 0xc412_3456);
        assert_eq!(hex("#0a7CFF"), Some([0x0a, 0x7c, 0xff]));
        for bad in ["0a7cff", "#0a7cf", "#0a7cffa", "#gg0000", "", "#+12345"] {
            assert_eq!(hex(bad), None, "{bad:?}");
        }
    }

    #[test]
    fn reads_a_save_made_before_the_accent_and_the_screens_were_kept() {
        let old = r#"{"wallpaper":"","style":"10","tile":"0","system_light":1,"apps_light":1}"#;
        let s = serde_json::from_str::<Saved>(old).unwrap();
        assert_eq!((s.accent, s.screens), (None, vec![]));
    }

    /// Changes this Mac's real wallpaper and light or dark, and puts both back. Runs only where CRACKEDUI_SYSTEM_TESTS=1 (the release build).
    #[cfg(target_os = "macos")]
    #[test]
    fn applies_and_puts_back_the_real_mac_look() {
        if std::env::var("CRACKEDUI_SYSTEM_TESTS").as_deref() != Ok("1") {
            return;
        }
        let before = current().expect("read the current look");
        let pic = std::env::temp_dir().join("qloudui \"test\" wall.bmp"); // quotes and a space, as a user name or folder may have
        std::fs::write(&pic, bmp()).unwrap();
        // coming from a solid black desktop, as GitHub's Macs have, macOS 26 shows a new picture late (developer.apple.com/forums/thread/807254)
        let shows = |name: &str, secs: u64| {
            let t = std::time::Instant::now();
            while t.elapsed().as_secs() < secs {
                if current().is_ok_and(|c| c.wallpaper.ends_with(name)) {
                    return Some(t.elapsed().as_secs());
                }
                std::thread::sleep(std::time::Duration::from_millis(500));
            }
            None
        };
        set_wallpaper(&pic, Fit::Cover).expect("set the wallpaper");
        let took = shows("wall.bmp", 150);
        println!("from {} the new wallpaper showed after {took:?} s", before.wallpaper);
        if took.is_none() {
            // which part macOS minds: the start, the name or the kind of picture
            let heic = "/System/Library/CoreServices/DefaultDesktop.heic";
            let _ = win::set_wallpaper(heic);
            println!("a system picture: {:?}", shows("DefaultDesktop.heic", 60));
            let _ = set_wallpaper(&pic, Fit::Cover);
            println!("ours again, from that one: {:?}", shows("wall.bmp", 60));
            let plain = std::env::temp_dir().join("plainwall.bmp");
            std::fs::copy(&pic, &plain).unwrap();
            let _ = set_wallpaper(&plain, Fit::Cover);
            println!("ours under a plain name: {:?}", shows("plainwall.bmp", 60));
            panic!("the wallpaper never changed: {}", current().unwrap().wallpaper);
        }
        set_modes(Mode::Dark, Mode::Dark).expect("set dark");
        assert_eq!(current().unwrap().apps_light, Some(0));
        set_modes(Mode::Light, Mode::Light).expect("set light");
        assert_eq!(current().unwrap().apps_light, Some(1));
        restore(&before).expect("put the old look back");
        assert_eq!(current().unwrap().apps_light, before.apps_light);
    }

    /// A 2 x 2 BMP, the simplest picture Windows always reads.
    fn bmp() -> Vec<u8> {
        let mut b = Vec::new();
        b.extend(b"BM");
        b.extend(70u32.to_le_bytes()); // file size: 14 + 40 + 16
        b.extend([0u8; 4]);
        b.extend(54u32.to_le_bytes());
        b.extend(40u32.to_le_bytes());
        b.extend(2i32.to_le_bytes());
        b.extend(2i32.to_le_bytes());
        b.extend(1u16.to_le_bytes());
        b.extend(24u16.to_le_bytes());
        b.extend([0u8; 24]);
        b.extend([0x8a, 0x2f, 0xec, 0x8a, 0x2f, 0xec, 0, 0]); // two pixels, then padding to 4 bytes, twice
        b.extend([0x8a, 0x2f, 0xec, 0x8a, 0x2f, 0xec, 0, 0]);
        b
    }

    /// Changes this computer's real wallpaper and light or dark, then puts them back. It runs only where
    /// CRACKEDUI_SYSTEM_TESTS=1, which the GitHub Windows build sets, so it never touches a developer's own PC by accident.
    #[cfg(windows)]
    #[test]
    fn applies_and_puts_back_the_real_windows_look() {
        if std::env::var("CRACKEDUI_SYSTEM_TESTS").as_deref() != Ok("1") {
            // on GitHub this test must run, so a missing switch fails instead of passing quietly
            assert!(std::env::var("GITHUB_ACTIONS").is_err(), "set CRACKEDUI_SYSTEM_TESTS=1 for this step");
            return;
        }
        let _turn = REAL_PC.lock().unwrap_or_else(|e| e.into_inner());
        // so undo's "take out what wasn't there" runs too: this machine is thrown away after the build
        win::delete(DESKTOP, "AutoColorization").unwrap();
        let before = current().expect("read the current look");
        assert_eq!(before.accent.as_ref().unwrap().auto, None);
        let pic = std::env::temp_dir().join("crackedui-test-wall.bmp");
        std::fs::write(&pic, bmp()).unwrap();

        set_wallpaper(&pic, Fit::Tile).expect("set the wallpaper");
        set_modes(Mode::Dark, Mode::Light).expect("set the modes");
        set_accent([0x12, 0x34, 0x56]).expect("set the accent");
        let now = current().unwrap();
        assert_eq!(now.wallpaper.to_lowercase(), pic.to_string_lossy().to_lowercase());
        assert_eq!((now.style.as_deref(), now.tile.as_deref()), (Some("0"), Some("1")));
        assert_eq!((now.system_light, now.apps_light), (Some(0), Some(1)));
        let a = now.accent.unwrap();
        let p = a.palette.clone().unwrap();
        assert_eq!(&p[12..16], &[0x12, 0x34, 0x56, 0]);
        assert_eq!(a, SavedAccent {
            palette: Some(p.clone()),
            menu: Some(0xff56_3412),
            start: Some(abgr([p[16], p[17], p[18]])),
            dwm: Some(0xff56_3412),
            colorization: Some(0xc412_3456),
            afterglow: Some(0xc412_3456),
            auto: Some(0),
        });

        assert_eq!(restore(&before), Ok(None), "everything comes back");
        let after = current().unwrap();
        // Windows may tell a screen's own picture a moment later, or name it another way there (src/screens.rs)
        assert_eq!(Saved { screens: vec![], ..after }, Saved { screens: vec![], ..before });
    }
}
