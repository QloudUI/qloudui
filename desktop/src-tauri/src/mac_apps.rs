//! The Mac's side of the app list, the dock's pins and icons, and opening (docs/plans/native-apply.md). Everything here only reads:
//! the apps in the usual folders, the apps in Apple's own Dock (its preferences file is never written) and each app's icon.
//! Only compiled on a Mac; launcher.rs and dock.rs call it from the same commands the Windows side answers.

use objc2::{rc::autoreleasepool, AnyThread};
use objc2_app_kit::{NSBitmapImageRep, NSCompositingOperation, NSDeviceRGBColorSpace, NSGraphicsContext, NSImageInterpolation, NSWorkspace};
use objc2_foundation::{NSFileManager, NSPoint, NSRect, NSSize, NSString};
use std::path::{Path, PathBuf};

const FINDER: &str = "/System/Library/CoreServices/Finder.app";

/// The folders apps live in. Each is read, and one folder level below it (Utilities, a vendor's folder).
fn roots() -> Vec<PathBuf> {
    let mut r: Vec<PathBuf> = ["/Applications", "/System/Applications", "/System/Applications/Utilities"].map(PathBuf::from).into();
    if let Some(h) = std::env::var_os("HOME") {
        r.push(Path::new(&h).join("Applications"));
    }
    r
}

/// The .app bundles in `dir`, and, one level down, in the folders that aren't bundles. Nothing is ever read inside an .app.
fn bundles(dir: &Path, depth: u8, found: &mut Vec<PathBuf>) {
    let Ok(items) = std::fs::read_dir(dir) else { return };
    for item in items.flatten() {
        let p = item.path();
        let name = item.file_name().to_string_lossy().into_owned();
        if name.starts_with('.') || !p.is_dir() {
            continue;
        }
        if name.to_lowercase().ends_with(".app") {
            found.push(p);
        } else if depth == 0 {
            bundles(&p, 1, found);
        }
    }
}

/// The name Finder shows for the file at `path`, without ".app"; the file's own name when the system gives none.
pub fn display_name(path: &Path) -> String {
    let own = path.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default();
    let shown = autoreleasepool(|_| NSFileManager::defaultManager().displayNameAtPath(&NSString::from_str(&path.to_string_lossy())).to_string());
    let shown = shown.strip_suffix(".app").unwrap_or(&shown).trim();
    if shown.is_empty() { own } else { shown.to_string() }
}

/// Every app on this Mac: name as Finder shows it and the .app's path, A to Z ignoring case, one per name (the first folder wins).
pub fn all_apps() -> Vec<(String, String)> {
    let mut paths = Vec::new();
    for r in roots() {
        bundles(&r, 0, &mut paths);
    }
    if Path::new(FINDER).is_dir() {
        paths.push(PathBuf::from(FINDER));
    }
    let mut found: Vec<(String, String)> = paths.iter().map(|p| (display_name(p), p.to_string_lossy().into_owned())).collect();
    found.sort_by_key(|(n, _)| n.to_lowercase()); // stable: equal names keep their folder order
    found.dedup_by(|a, b| a.0.to_lowercase() == b.0.to_lowercase());
    found
}

/// A file:// address as Apple's Dock stores it (percent-encoded, a folder with a closing slash) as a plain path.
fn file_url_path(url: &str) -> Option<String> {
    let rest = url.strip_prefix("file://")?;
    let rest = rest.strip_prefix("localhost").unwrap_or(rest);
    let mut out = Vec::with_capacity(rest.len());
    let b = rest.as_bytes();
    let mut i = 0;
    while i < b.len() {
        if b[i] == b'%' {
            let hex = std::str::from_utf8(b.get(i + 1..i + 3)?).ok()?;
            out.push(u8::from_str_radix(hex, 16).ok()?);
            i += 3;
        } else {
            out.push(b[i]);
            i += 1;
        }
    }
    let p = String::from_utf8(out).ok()?;
    let p = p.trim_end_matches('/');
    p.starts_with('/').then(|| p.to_string())
}

/// The apps of an Apple Dock preferences file, in Dock order (persistent-apps, tile-data, file-data, _CFURLString).
fn dock_paths(prefs: &plist::Value) -> Vec<String> {
    let Some(apps) = prefs.as_dictionary().and_then(|d| d.get("persistent-apps")).and_then(|a| a.as_array()) else { return Vec::new() };
    apps.iter()
        .filter_map(|a| a.as_dictionary()?.get("tile-data")?.as_dictionary()?.get("file-data")?.as_dictionary()?.get("_CFURLString")?.as_string())
        .filter_map(file_url_path)
        .collect()
}

/// The apps in Apple's own Dock, in its order, that are still on this Mac. Reads ~/Library/Preferences/com.apple.dock.plist and nothing else.
pub fn dock_pins() -> Vec<(String, String)> {
    let Some(home) = std::env::var_os("HOME") else { return Vec::new() };
    let Ok(prefs) = plist::Value::from_file(Path::new(&home).join("Library/Preferences/com.apple.dock.plist")) else { return Vec::new() };
    dock_paths(&prefs).into_iter().filter(|p| Path::new(p).is_dir()).map(|p| (display_name(Path::new(&p)), p)).collect()
}

/// The icon of the file at `path` drawn `size` px square: 8 bytes of width and height (u32, little-endian), then straight RGBA.
pub fn icon_px(path: &str, size: i32) -> Result<Vec<u8>, String> {
    if !(1..=1024).contains(&size) || !Path::new(path).exists() {
        return Err("no icon for that".into());
    }
    autoreleasepool(|_| {
        let n = size as isize;
        // SAFETY: the planes pointer is null, so the bitmap makes its own memory; every other argument is a plain number or constant
        let rep = unsafe {
            NSBitmapImageRep::initWithBitmapDataPlanes_pixelsWide_pixelsHigh_bitsPerSample_samplesPerPixel_hasAlpha_isPlanar_colorSpaceName_bytesPerRow_bitsPerPixel(
                NSBitmapImageRep::alloc(), std::ptr::null_mut(), n, n, 8, 4, true, false, NSDeviceRGBColorSpace, 0, 32,
            )
        }
        .ok_or("no room for the icon")?;
        let ctx = NSGraphicsContext::graphicsContextWithBitmapImageRep(&rep).ok_or("no drawing for the icon")?;
        let icon = NSWorkspace::sharedWorkspace().iconForFile(&NSString::from_str(path));
        NSGraphicsContext::saveGraphicsState_class();
        NSGraphicsContext::setCurrentContext(Some(&ctx));
        ctx.setImageInterpolation(NSImageInterpolation::High);
        icon.drawInRect_fromRect_operation_fraction(NSRect::new(NSPoint::new(0.0, 0.0), NSSize::new(size as f64, size as f64)), NSRect::ZERO, NSCompositingOperation::SourceOver, 1.0);
        NSGraphicsContext::restoreGraphicsState_class();
        let (row, data) = (rep.bytesPerRow() as usize, rep.bitmapData());
        if data.is_null() || row < size as usize * 4 {
            return Err("the icon came out empty".into());
        }
        // SAFETY: the bitmap owns row * size bytes at `data` and `rep` is alive until the copy below is done
        let raw = unsafe { std::slice::from_raw_parts(data, row * size as usize) };
        let mut out = Vec::with_capacity(8 + (size * size * 4) as usize);
        out.extend((size as u32).to_le_bytes());
        out.extend((size as u32).to_le_bytes());
        for line in raw.chunks_exact(row) {
            for p in line[..size as usize * 4].chunks_exact(4) {
                let a = p[3] as u32;
                let un = |c: u8| if a == 0 { 0 } else { ((c as u32 * 255 + a / 2) / a).min(255) as u8 }; // drawn premultiplied
                out.extend([un(p[0]), un(p[1]), un(p[2]), a as u8]);
            }
        }
        Ok(out)
    })
}

/// The arguments /usr/bin/open gets for `target`: that one string, alone. Only an absolute path or an https link; a dash first
/// would be read as an option.
fn open_args(target: &str) -> Result<[&str; 1], String> {
    if (target.starts_with('/') || target.starts_with("https://")) && !target.chars().any(|c| c <= '\u{1f}') {
        Ok([target])
    } else {
        Err(format!("won't open {target}"))
    }
}

/// Opens an .app, or an https link in the default browser, as a double-click would. Never through a shell.
pub fn open(target: &str) -> Result<(), String> {
    let args = open_args(target)?;
    match std::process::Command::new("/usr/bin/open").args(args).status() {
        Ok(s) if s.success() => Ok(()),
        Ok(s) => Err(format!("the Mac couldn't open {target} ({s})")),
        Err(e) => Err(format!("the Mac couldn't open {target} ({e})")),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn this_macs_apps_are_sorted_and_include_finder() {
        let apps = all_apps();
        assert!(!apps.is_empty());
        assert!(apps.windows(2).all(|w| w[0].0.to_lowercase() < w[1].0.to_lowercase()), "A to Z, one per name");
        let (_, at) = apps.iter().find(|(n, _)| n == "Finder").expect("Finder is there");
        assert_eq!(at, FINDER);
        assert!(apps.iter().all(|(n, p)| !n.is_empty() && !n.ends_with(".app") && crate::dock::pin_ok(p)));
    }

    #[test]
    fn an_icon_has_its_size_and_something_to_see() {
        let px = icon_px(FINDER, 64).expect("Finder has an icon");
        let (w, h) = (u32::from_le_bytes(px[0..4].try_into().unwrap()), u32::from_le_bytes(px[4..8].try_into().unwrap()));
        assert_eq!((w, h), (64, 64));
        assert_eq!(px.len(), 8 + 64 * 64 * 4);
        assert!(px[8..].chunks_exact(4).any(|p| p[3] > 200), "some pixels are solid");
        assert!(icon_px("/nowhere/Nothing.app", 64).is_err());
        assert!(icon_px(FINDER, 0).is_err());
    }

    // reads this Mac's real Dock list: on GitHub's Macs it may hold few apps or none, so only what it does hold is checked
    #[test]
    fn the_docks_pins_are_apps_the_dock_may_open() {
        let pins = dock_pins();
        assert!(pins.iter().all(|(n, p)| !n.is_empty() && crate::dock::pin_ok(p) && Path::new(p).is_dir()), "{pins:?}");
    }

    #[test]
    fn dock_preferences_read_in_dock_order() {
        let xml = r#"<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict>
            <key>persistent-others</key><array><dict><key>tile-data</key><dict><key>file-data</key><dict><key>_CFURLString</key><string>file:///Users/me/Downloads/</string></dict></dict></dict></array>
            <key>persistent-apps</key><array>
              <dict><key>tile-data</key><dict><key>file-data</key><dict><key>_CFURLString</key><string>file:///System/Applications/Mail.app/</string><key>_CFURLStringType</key><integer>15</integer></dict></dict></dict>
              <dict><key>tile-type</key><string>spacer-tile</string></dict>
              <dict><key>tile-data</key><dict><key>file-data</key><dict><key>_CFURLString</key><string>file:///Applications/Visual%20Studio%20Code.app/</string></dict></dict></dict>
            </array></dict></plist>"#;
        let prefs = plist::Value::from_reader_xml(xml.as_bytes()).unwrap();
        assert_eq!(dock_paths(&prefs), ["/System/Applications/Mail.app", "/Applications/Visual Studio Code.app"]);
        assert!(dock_paths(&plist::Value::from_reader_xml(r#"<plist version="1.0"><dict/></plist>"#.as_bytes()).unwrap()).is_empty());
        assert_eq!(file_url_path("file://localhost/Applications/A%C3%A8.app/"), Some("/Applications/Aè.app".into()));
        assert_eq!(file_url_path("https://x.app"), None);
        assert_eq!(file_url_path("file:///a%zz"), None);
    }

    #[test]
    fn open_gets_one_safe_argument() {
        assert_eq!(open_args("/Applications/Safari.app"), Ok(["/Applications/Safari.app"]));
        assert_eq!(open_args("https://www.bing.com/search?q=a%20b"), Ok(["https://www.bing.com/search?q=a%20b"]));
        for t in ["-a Safari", "Safari.app", "http://x.com", "file:///etc/passwd", "/a\nb.app", ""] {
            assert!(open_args(t).is_err(), "{t:?}");
        }
        assert!(open("/nowhere/Nothing.app").is_err(), "open reports a failed exit status");
    }
}
