//! The live preview of an open app's window, shown above (or, with the bar at the top, below, or on the left, to the right of) its icon
//! on the theme's taskbar (src/taskbar-window.tsx), as Windows' own taskbar does. The picture is a DWM thumbnail: Windows draws the app's real window
//! into ours, so nothing is copied or saved and nothing leaves the PC. The bar names an app only by a window from the last list
//! (open_apps.rs), so it can't preview any other window. Windows only; elsewhere the commands say so.

use crate::open_apps::{name_of, Open};
use crate::taskbar::Side;
use serde::Serialize;
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, State, WebviewUrl, WebviewWindowBuilder};

pub const LABEL: &str = "preview";
/// Logical px: the biggest picture, the padding round it, the title's line, the narrowest window, the gap to the bar.
const MAX: (f64, f64) = (240.0, 150.0);
const PAD: f64 = 8.0;
const TITLE: f64 = 24.0;
const MIN_W: f64 = 120.0;
const GAP: f64 = 6.0;

/// What the preview shows now: the window it brings forward when clicked, and its title. The page asks for it when it opens, and
/// is told again by an event each time it changes.
#[derive(Serialize, Clone)]
pub struct Shown { id: isize, title: String }
static SHOWN: Mutex<Option<Shown>> = Mutex::new(None);

/// The picture's size in physical px: the window's own size shrunk to fit MAX (at this scale), never enlarged.
fn fit(src: (i32, i32), scale: f64) -> (i32, i32) {
    let (w, h) = (src.0.max(1) as f64, src.1.max(1) as f64);
    let k = (MAX.0 * scale / w).min(MAX.1 * scale / h).min(1.0);
    (((w * k).round() as i32).max(1), ((h * k).round() as i32).max(1))
}

/// The preview window's top left corner in physical px: centred on the icon (`centre` is along the bar), kept on the screen, on the
/// side of the bar that faces the screen's middle (above a bottom bar, below a top one, to the right of a bar on the left).
fn place(centre: i32, size: (i32, i32), strip: [i32; 4], screen: [i32; 4], side: Side, gap: i32) -> (i32, i32) {
    if side == Side::Left {
        return (strip[2] + gap, (centre - size.1 / 2).min(screen[3] - size.1).max(screen[1]));
    }
    let x = (centre - size.0 / 2).min(screen[2] - size.0).max(screen[0]);
    (x, if side == Side::Top { strip[3] + gap } else { strip[1] - size.1 - gap })
}

/// Shows the preview of the app `id` belongs to, beside its icon. `x` is the icon's centre along the bar in the bar's own px: from
/// its left edge, or from its top edge when the bar stands on the left.
// async: on Windows, making a window inside a plain command can deadlock (tauri's WebviewWindowBuilder::build says so)
#[tauri::command]
pub async fn show_preview(app: AppHandle, open: State<'_, Open>, id: isize, x: f64) -> Result<(), String> {
    if !cfg!(windows) {
        return Err("previews work on Windows only".into());
    }
    if !x.is_finite() {
        return Err("no place for the preview".into());
    }
    let title = name_of(&open, id)?;
    let (side, strip, screen, scale) = crate::taskbar::edge().ok_or("the taskbar isn't up")?;
    let w = match app.get_webview_window(LABEL) {
        Some(w) => w,
        None => WebviewWindowBuilder::new(&app, LABEL, WebviewUrl::App("index.html".into()))
            .title("QloudUI preview")
            .decorations(false)
            .shadow(false)
            .always_on_top(true)
            .skip_taskbar(true)
            .resizable(false)
            .focused(false)
            .focusable(false)
            .visible(false)
            .additional_browser_args(crate::dock::BROWSER_ARGS)
            .build()
            .map_err(|e| e.to_string())?,
    };
    let src = attach(&w, id)?; // the old picture goes first
    let up = (|| {
        let (pad, line) = ((PAD * scale).round() as i32, (TITLE * scale).round() as i32);
        let (tw, th) = fit(src, scale);
        let size = (tw.max((MIN_W * scale).round() as i32) + 2 * pad, pad + th + line + pad);
        let left = (size.0 - tw) / 2;
        draw(&[left, pad, left + tw, pad + th])?;
        let start = if side == Side::Left { strip[1] } else { strip[0] };
        let at = place(start + (x * scale).round() as i32, size, strip, screen, side, (GAP * scale).round() as i32);
        w.set_size(PhysicalSize::new(size.0 as u32, size.1 as u32)).map_err(|e| e.to_string())?;
        w.set_position(PhysicalPosition::new(at.0, at.1)).map_err(|e| e.to_string())?;
        w.show().map_err(|e| e.to_string())
    })();
    match up {
        Ok(()) => {
            let shown = Shown { id, title };
            if let Ok(mut s) = SHOWN.lock() { *s = Some(shown.clone()) }
            let _ = app.emit_to(LABEL, "preview", shown);
            Ok(())
        }
        Err(e) => { let _ = hide_preview(app); Err(e) }
    }
}

/// Takes the preview away: its picture is let go and its window hidden (the window stays, for the next one).
#[tauri::command]
pub fn hide_preview(app: AppHandle) -> Result<(), String> {
    detach();
    if let Ok(mut s) = SHOWN.lock() { *s = None }
    match app.get_webview_window(LABEL) { Some(w) => w.hide().map_err(|e| e.to_string()), None => Ok(()) }
}

/// What the preview shows now, for its page when it opens.
#[tauri::command]
pub fn preview_now() -> Option<Shown> {
    SHOWN.lock().ok().and_then(|s| s.clone())
}

/// The one picture there is at a time, as Windows' handle for it (0: none).
#[cfg(windows)]
static THUMB: Mutex<isize> = Mutex::new(0);

/// Lets the picture go, if there is one.
#[cfg(windows)]
fn detach() {
    use windows_sys::Win32::Graphics::Dwm::DwmUnregisterThumbnail;
    let Ok(mut t) = THUMB.lock() else { return };
    if *t != 0 {
        // SAFETY: the handle came from DwmRegisterThumbnail below and is let go once, then forgotten
        unsafe { DwmUnregisterThumbnail(*t) };
        *t = 0;
    }
}

/// Registers `src`'s window as the picture in the preview window, after letting the old one go, and says how big the window is
/// (physical px).
#[cfg(windows)]
fn attach(w: &tauri::WebviewWindow, src: isize) -> Result<(i32, i32), String> {
    use windows_sys::Win32::Foundation::{HWND, SIZE};
    use windows_sys::Win32::Graphics::Dwm::{DwmQueryThumbnailSourceSize, DwmRegisterThumbnail};
    detach();
    let dest = w.hwnd().map_err(|e| e.to_string())?.0 as isize;
    let mut t = 0isize;
    let mut size = SIZE { cx: 0, cy: 0 };
    // SAFETY: both are window handles (Windows turns down one that's gone) and every pointer is to a live local of the size asked for
    unsafe {
        if DwmRegisterThumbnail(dest as HWND, src as HWND, &mut t) != 0 {
            return Err("Windows wouldn't show that window".into());
        }
        *THUMB.lock().map_err(|e| e.to_string())? = t;
        if DwmQueryThumbnailSourceSize(t, &mut size) != 0 || size.cx <= 0 || size.cy <= 0 {
            detach();
            return Err("that window has no size to show".into());
        }
    }
    Ok((size.cx, size.cy))
}

/// Puts the picture in `to` (`[left, top, right, bottom]`, px from the preview window's top left corner) and makes it visible.
#[cfg(windows)]
fn draw(to: &[i32; 4]) -> Result<(), String> {
    use windows_sys::Win32::Foundation::RECT;
    use windows_sys::Win32::Graphics::Dwm::{DwmUpdateThumbnailProperties, DWM_THUMBNAIL_PROPERTIES, DWM_TNP_RECTDESTINATION, DWM_TNP_VISIBLE};
    let t = *THUMB.lock().map_err(|e| e.to_string())?;
    let rect = RECT { left: to[0], top: to[1], right: to[2], bottom: to[3] };
    let p = DWM_THUMBNAIL_PROPERTIES { dwFlags: DWM_TNP_RECTDESTINATION | DWM_TNP_VISIBLE, rcDestination: rect, rcSource: rect, opacity: 255, fVisible: 1, fSourceClientAreaOnly: 0 };
    // SAFETY: `t` is the handle `attach` registered, and `p` is a live local; the source rectangle isn't used (no DWM_TNP_RECTSOURCE)
    if unsafe { DwmUpdateThumbnailProperties(t, &p) } != 0 { Err("Windows wouldn't place the picture".into()) } else { Ok(()) }
}

#[cfg(not(windows))]
fn detach() {}
#[cfg(not(windows))]
fn attach(_: &tauri::WebviewWindow, _: isize) -> Result<(i32, i32), String> { Err("previews work on Windows only".into()) }
#[cfg(not(windows))]
fn draw(_: &[i32; 4]) -> Result<(), String> { Ok(()) }

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_picture_fits_the_box_keeps_its_shape_and_is_never_enlarged() {
        assert_eq!(fit((1920, 1080), 1.0), (240, 135)); // wide: the width decides
        assert_eq!(fit((600, 1000), 1.0), (90, 150)); // tall: the height decides
        assert_eq!(fit((100, 50), 1.0), (100, 50)); // small stays small
        assert_eq!(fit((1920, 1080), 2.0), (480, 270)); // a sharper screen gets a sharper picture
    }

    #[test]
    fn the_preview_sits_above_a_bottom_bar_and_below_a_top_one_and_stays_on_the_screen() {
        let screen = [0, 0, 1920, 1080];
        assert_eq!(place(960, (256, 190), [0, 1032, 1920, 1080], screen, Side::Bottom, 6), (832, 836));
        assert_eq!(place(960, (256, 190), [0, 0, 1920, 48], screen, Side::Top, 6), (832, 54));
        assert_eq!(place(10, (256, 190), [0, 1032, 1920, 1080], screen, Side::Bottom, 6).0, 0); // an icon at the left edge
        assert_eq!(place(1915, (256, 190), [0, 1032, 1920, 1080], screen, Side::Bottom, 6).0, 1664); // and at the right edge
        assert_eq!(place(540, (256, 190), [0, 0, 64, 1080], screen, Side::Left, 6), (70, 445)); // beside a bar on the left, level with the icon
        assert_eq!(place(10, (256, 190), [0, 0, 64, 1080], screen, Side::Left, 6).1, 0); // an icon at the top of it
        assert_eq!(place(1075, (256, 190), [0, 0, 64, 1080], screen, Side::Left, 6).1, 890); // and at the foot
    }
}
