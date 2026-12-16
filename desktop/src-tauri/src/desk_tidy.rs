//! On a Mac: lines the desktop's icons up in straight columns from the right edge, clear of the theme's parts, and puts them back.
//! Only positions change, and only through Finder (osascript, JavaScript for Automation): no file is moved, renamed, deleted or
//! opened, and the Desktop folder is never read from here (macOS asks the person to allow that, and the app stood still until they
//! answered). The names of the items are the person's own text, so they only travel as JSON in an argument, never inside a script.
//! The grid, the order and the rule for putting icons back are plain functions, tested without a Finder.

#![cfg_attr(not(target_os = "macos"), allow(dead_code))] // the Mac side is the only caller of the grid and the save

use serde::{Deserialize, Serialize};

/// One desktop item as Finder reports it: name, class ("folder", "applicationFile", ...) and the icon's centre in points from the
/// screen's top left (the menu bar included).
#[derive(Clone, Debug, PartialEq, Deserialize)]
pub struct Item {
    pub n: String,
    pub c: String,
    pub x: f64,
    pub y: f64,
}

/// Where one item goes, or where it was.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Pos {
    pub n: String,
    pub x: f64,
    pub y: f64,
}

/// What Finder says of the desktop: the way it arranges icons (and the icon and text sizes), and every item.
#[derive(Deserialize)]
pub struct Desk {
    pub arr: String,
    pub icon: f64,
    pub text: f64,
    pub items: Vec<Item>,
}

/// Kept on disk from before the first tidy: where each moved item stood, and where it was put, so putting back leaves alone the ones
/// the person has moved since.
#[derive(Default, Serialize, Deserialize, PartialEq, Debug)]
pub struct Save {
    pub orig: Vec<Pos>,
    pub placed: Vec<Pos>,
}

const MARGIN: f64 = 8.0;

/// One cell of Finder's grid in points, from the icon size and the text size: 122 × 115 at 64 and 12.
pub fn cell(icon: f64, text: f64) -> (f64, f64) {
    ((icon * 1.9).round(), icon + 4.0 * text + 3.0)
}

/// Folders and disks first, then apps, then everything else.
fn rank(class: &str) -> u8 {
    match class {
        "folder" | "disk" => 0,
        "applicationFile" | "application file" => 1, // JavaScript for Automation's spelling, and AppleScript's
        _ => 2,
    }
}

/// How far down its cell an icon's centre sits: the icon's top is a few points under the cell's, and its name hangs below.
fn centre(ch: f64) -> f64 { (ch * 0.33).round() }

fn hits(a: [f64; 4], b: [f64; 4]) -> bool {
    a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]
}

/// Straight columns from the right edge, each filled top to bottom, folders then apps then files, each A to Z; a cell that touches any
/// `avoid` box (x, y, w, h in points) or the menu bar (above `top`) is skipped. Returns where each placed item goes, as its centre;
/// what doesn't fit isn't placed.
pub fn grid(items: &[Item], screen: (f64, f64), top: f64, size: (f64, f64), avoid: &[[f64; 4]]) -> Vec<Pos> {
    let mut order: Vec<&Item> = items.iter().collect();
    order.sort_by_key(|i| (rank(&i.c), i.n.to_lowercase()));
    let ((sw, sh), (cw, ch)) = (screen, size);
    let mut out = Vec::new();
    let mut next = order.into_iter();
    let mut item = next.next();
    let mut col = 0.0;
    while item.is_some() && sw - MARGIN - (col + 1.0) * cw >= MARGIN {
        let x = sw - MARGIN - (col + 1.0) * cw;
        let mut y = top.max(0.0) + MARGIN;
        while let Some(i) = item {
            if y + ch > sh - MARGIN { break }
            if !avoid.iter().any(|a| hits([x, y, cw, ch], *a)) {
                out.push(Pos { n: i.n.clone(), x: (x + cw / 2.0).round(), y: y + centre(ch) });
                item = next.next();
            }
            y += ch;
        }
        col += 1.0;
    }
    out
}

/// Remembers where the items that are about to move stand now. An item already in the save keeps its first place: a later Apply never
/// overwrites it; where it is put is always the newest.
pub fn remember(save: &mut Save, now: &[Item], moves: &[Pos]) {
    for m in moves {
        if !save.orig.iter().any(|o| o.n == m.n) {
            if let Some(i) = now.iter().find(|i| i.n == m.n) { save.orig.push(Pos { n: i.n.clone(), x: i.x, y: i.y }) }
        }
        match save.placed.iter_mut().find(|p| p.n == m.n) { Some(p) => *p = m.clone(), None => save.placed.push(m.clone()) }
    }
}

/// What goes back: each saved item that still exists and still stands where it was put (within 2 points); one the person has moved
/// since stays where they left it.
pub fn to_restore(save: &Save, now: &[Item]) -> Vec<Pos> {
    save.orig
        .iter()
        .filter(|o| {
            let (here, put) = (now.iter().find(|i| i.n == o.n), save.placed.iter().find(|p| p.n == o.n));
            matches!((here, put), (Some(h), Some(p)) if (h.x - p.x).abs() <= 2.0 && (h.y - p.y).abs() <= 2.0)
        })
        .cloned()
        .collect()
}

/* ---------- the Mac side ---------- */

/// Where the save lives.
#[cfg(target_os = "macos")]
fn file(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    use tauri::Manager;
    Ok(app.path().app_local_data_dir().map_err(|e| e.to_string())?.join("desk-icons.json"))
}

/// Finder's desktop as JSON: its arrangement and icon and text sizes, and every item with its class and position.
#[cfg(target_os = "macos")]
const READ: &str = r#"function run() {
  const F = Application("Finder"), it = F.desktop.items, o = F.desktop.window.iconViewOptions;
  const n = it.name(), c = it.class(), p = it.desktopPosition();
  return JSON.stringify({ arr: String(o.arrangement()), icon: o.iconSize(), text: o.textSize(), items: n.map((x, i) => ({ n: x, c: String(c[i]), x: p[i].x, y: p[i].y })) });
}"#;

/// Puts the items listed in argv[0] (JSON: [{n, x, y}]) at those places. One that has gone is skipped.
#[cfg(target_os = "macos")]
const MOVE: &str = r#"function run(argv) {
  const F = Application("Finder"); let done = 0;
  for (const m of JSON.parse(argv[0])) { try { F.desktop.items.byName(m.n).desktopPosition = { x: m.x, y: m.y }; done++; } catch (e) {} }
  return String(done);
}"#;

/// Runs a script in Finder, with the one JSON argument if there is one. macOS' own refusal is put in plain words.
#[cfg(target_os = "macos")]
fn jxa(script: &str, arg: Option<&str>) -> Result<String, String> {
    let mut c = std::process::Command::new("osascript");
    c.args(["-l", "JavaScript", "-e", script]).args(arg);
    let o = c.output().map_err(|e| e.to_string())?;
    if o.status.success() { return Ok(String::from_utf8_lossy(&o.stdout).trim().to_string()) }
    Err(refused(&String::from_utf8_lossy(&o.stderr)))
}

/// macOS' errors in plain words: the person said no (-1743), or its question went unanswered for two minutes (-1712).
fn refused(err: &str) -> String {
    if err.contains("-1743") {
        "macOS didn't let QloudUI control Finder. Allow it in System Settings, Privacy & Security, Automation".into()
    } else if err.contains("-1712") {
        "macOS asked if QloudUI can control Finder and got no answer. Apply again and choose Allow".into()
    } else {
        err.trim().to_string()
    }
}

#[cfg(target_os = "macos")]
fn read() -> Result<Desk, String> {
    serde_json::from_str(&jxa(READ, None)?).map_err(|e| format!("Finder's answer wasn't what was expected ({e})"))
}

#[cfg(target_os = "macos")]
fn put(moves: &[Pos]) -> Result<(), String> {
    if moves.is_empty() { return Ok(()) }
    jxa(MOVE, Some(&serde_json::to_string(moves).map_err(|e| e.to_string())?)).map(|_| ())
}

#[derive(Serialize)]
pub struct Tidy {
    moved: u32,
    /// How many didn't fit and stay where they were.
    left: u32,
    /// Why nothing was done, when Finder arranges the icons itself.
    skipped: Option<String>,
}

/// Lines the desktop's icons up, clear of `avoid` (x, y, w, h in points from the screen's top left). Async: Finder may wait for the
/// person to answer macOS' question, and the app mustn't stand still meanwhile.
#[tauri::command]
pub async fn tidy_desktop(app: tauri::AppHandle, avoid: Vec<[f64; 4]>) -> Result<Tidy, String> {
    #[cfg(target_os = "macos")]
    {
        if avoid.len() > 64 || avoid.iter().flatten().any(|n| !n.is_finite()) { return Err("the areas to keep clear don't fit".into()) }
        let m = app.primary_monitor().map_err(|e| e.to_string())?.ok_or("no screen found")?;
        let k = m.scale_factor();
        let (sw, sh, top) = (f64::from(m.size().width) / k, f64::from(m.size().height) / k, f64::from(m.work_area().position.y - m.position().y) / k);
        let saved = file(&app)?;
        tauri::async_runtime::spawn_blocking(move || {
            let desk = read()?;
            if desk.arr != "not arranged" {
                return Ok(Tidy { moved: 0, left: 0, skipped: Some("Finder arranges them itself".into()) });
            }
            let moves = grid(&desk.items, (sw, sh), top, cell(desk.icon, desk.text), &avoid);
            let mut save: Save = std::fs::read_to_string(&saved).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
            remember(&mut save, &desk.items, &moves);
            // before anything moves, so a stop half way can still be put back
            if !moves.is_empty() { std::fs::write(&saved, serde_json::to_string(&save).map_err(|e| e.to_string())?).map_err(|e| e.to_string())? }
            put(&moves)?;
            Ok(Tidy { moved: moves.len() as u32, left: (desk.items.len() - moves.len()) as u32, skipped: None })
        })
        .await
        .map_err(|e| e.to_string())?
    }
    #[cfg(not(target_os = "macos"))]
    { let _ = (app, avoid); Err("lining up the desktop icons works on a Mac only".into()) }
}

/// Puts back each icon that still stands where the tidy put it, then forgets the save. Nothing saved: nothing to do.
#[tauri::command]
pub async fn untidy_desktop(app: tauri::AppHandle) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        let saved = file(&app)?;
        tauri::async_runtime::spawn_blocking(move || {
            let Some(save) = std::fs::read_to_string(&saved).ok().and_then(|s| serde_json::from_str::<Save>(&s).ok()) else {
                let _ = std::fs::remove_file(&saved); // one that can't be read is no use
                return Ok(());
            };
            put(&to_restore(&save, &read()?.items))?;
            let _ = std::fs::remove_file(&saved);
            Ok(())
        })
        .await
        .map_err(|e| e.to_string())?
    }
    #[cfg(not(target_os = "macos"))]
    { let _ = app; Ok(()) }
}

/// Whether icons are still lined up by the app, so Put my old look back has something to undo.
#[tauri::command]
pub fn desk_tidied(app: tauri::AppHandle) -> bool {
    #[cfg(target_os = "macos")]
    { file(&app).is_ok_and(|p| p.exists()) }
    #[cfg(not(target_os = "macos"))]
    { let _ = app; false }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn item(n: &str, c: &str) -> Item { Item { n: n.into(), c: c.into(), x: 0.0, y: 0.0 } }
    const SCREEN: (f64, f64) = (1512.0, 982.0);

    #[test]
    fn the_cell_is_finders_own_at_the_usual_sizes() {
        assert_eq!(cell(64.0, 12.0), (122.0, 115.0));
    }

    #[test]
    fn folders_then_apps_then_files_each_a_to_z_down_the_right_edge() {
        let items = [item("zeta.txt", "documentFile"), item("Beta", "folder"), item("alpha.pdf", "documentFile"), item("Safari", "applicationFile"), item("Aaa", "folder")];
        let at = grid(&items, SCREEN, 38.0, (122.0, 115.0), &[]);
        assert_eq!(at.iter().map(|p| p.n.as_str()).collect::<Vec<_>>(), ["Aaa", "Beta", "Safari", "alpha.pdf", "zeta.txt"]);
        assert!(at.iter().all(|p| p.x == at[0].x), "one column");
        assert!(at.windows(2).all(|w| w[1].y - w[0].y == 115.0), "top to bottom, one cell apart");
        assert_eq!(at[0].x + 61.0, SCREEN.0 - 8.0, "the first column ends at the right margin");
        assert!(at[0].y - centre(115.0) >= 38.0, "under the menu bar");
    }

    #[test]
    fn a_full_column_goes_on_in_the_next_one_to_the_left() {
        let items: Vec<Item> = (0..20).map(|i| item(&format!("f{i:02}"), "folder")).collect();
        let at = grid(&items, SCREEN, 38.0, (122.0, 115.0), &[]);
        assert_eq!(at.len(), 20);
        let per = at.iter().take_while(|p| p.x == at[0].x).count();
        assert_eq!(per, 8); // (982 - 8 - 46) / 115, rounded down
        assert_eq!(at[per].x, at[0].x - 122.0);
        assert_eq!(at[per].y, at[0].y);
    }

    #[test]
    fn no_cell_touches_an_area_to_avoid_and_the_items_flow_around_it() {
        let items: Vec<Item> = (0..14).map(|i| item(&format!("f{i:02}"), "folder")).collect();
        let clock = [1300.0, 300.0, 200.0, 120.0]; // over the first column
        let dock = [400.0, 900.0, 700.0, 80.0];
        let avoid = [clock, dock];
        let at = grid(&items, SCREEN, 38.0, (122.0, 115.0), &avoid);
        assert_eq!(at.len(), 14);
        for p in &at {
            let (x0, y0) = (p.x - 61.0, p.y - centre(115.0)); // the cell's corner
            for a in &avoid { assert!(!hits([x0, y0, 122.0, 115.0], *a), "{p:?} touches {a:?}"); }
        }
        assert!(at.iter().all(|p| p.x > 0.0 && p.x < SCREEN.0 && p.y < SCREEN.1));
    }

    #[test]
    fn what_doesnt_fit_is_not_placed() {
        let items: Vec<Item> = (0..100).map(|i| item(&format!("f{i:03}"), "folder")).collect();
        let wall = [0.0, 0.0, 1000.0, 982.0]; // everything left of x = 1000 is taken
        let at = grid(&items, SCREEN, 38.0, (122.0, 115.0), &[wall]);
        assert!(!at.is_empty() && at.len() < 100);
        assert!(at.iter().all(|p| p.x - 61.0 >= 1000.0));
        assert_eq!(at[0].n, "f000", "the first in order is placed first");
        assert!(grid(&items, SCREEN, 38.0, (122.0, 115.0), &[[0.0, 0.0, 1512.0, 982.0]]).is_empty());
    }

    fn at(n: &str, x: f64, y: f64) -> Item { Item { n: n.into(), c: "folder".into(), x, y } }
    fn pos(n: &str, x: f64, y: f64) -> Pos { Pos { n: n.into(), x, y } }

    #[test]
    fn the_first_places_are_kept_and_a_later_apply_does_not_overwrite_them() {
        let mut s = Save::default();
        remember(&mut s, &[at("a", 10.0, 10.0), at("b", 20.0, 20.0)], &[pos("a", 500.0, 50.0)]);
        remember(&mut s, &[at("a", 500.0, 50.0), at("b", 20.0, 20.0)], &[pos("a", 600.0, 60.0), pos("b", 600.0, 170.0)]);
        assert_eq!(s.orig, [pos("a", 10.0, 10.0), pos("b", 20.0, 20.0)]);
        assert_eq!(s.placed, [pos("a", 600.0, 60.0), pos("b", 600.0, 170.0)]);
    }

    #[test]
    fn only_what_still_stands_where_it_was_put_goes_back() {
        let s = Save { orig: vec![pos("a", 10.0, 10.0), pos("b", 20.0, 20.0), pos("c", 30.0, 30.0), pos("gone", 1.0, 1.0)], placed: vec![pos("a", 500.0, 50.0), pos("b", 500.0, 165.0), pos("c", 500.0, 280.0), pos("gone", 500.0, 395.0)] };
        let now = [at("a", 501.5, 48.5), at("b", 400.0, 165.0), at("c", 500.0, 282.1), at("other", 0.0, 0.0)];
        assert_eq!(to_restore(&s, &now), [pos("a", 10.0, 10.0)]); // b was moved by the person, c is 2.1 away, gone is gone
        assert!(to_restore(&Save::default(), &now).is_empty());
    }

    /// The real Finder's answer must read: a faked one hid that positions come as {x, y} and classes as "documentFile". Reads only. Runs
    /// only where CRACKEDUI_FINDER_TESTS=1, because macOS asks the person before Finder answers.
    #[cfg(target_os = "macos")]
    #[test]
    fn this_macs_finder_reads() {
        if std::env::var("CRACKEDUI_FINDER_TESTS").as_deref() != Ok("1") { return }
        let d = read().expect("Finder answers");
        assert!(d.icon > 0.0 && d.text > 0.0 && !d.arr.is_empty());
        assert!(d.items.iter().all(|i| !i.n.is_empty() && !i.c.contains(' ') && i.x.is_finite() && i.y.is_finite()));
        let at = grid(&d.items, (1470.0, 956.0), 33.0, cell(d.icon, d.text), &[[0.0, 0.0, 1470.0, 33.0], [1180.0, 33.0, 290.0, 150.0], [265.0, 872.0, 940.0, 72.0]]);
        eprintln!("{} items, {} placed in {} columns: {:?}", d.items.len(), at.len(), at.iter().map(|p| p.x as i64).collect::<std::collections::BTreeSet<_>>().len(), at.iter().take(8).map(|p| (p.x, p.y)).collect::<Vec<_>>());
    }

    #[test]
    fn macos_refusals_are_said_in_plain_words() {
        assert!(refused("execution error: Error: Error: AppleEvent timed out. (-1712)").contains("choose Allow"));
        assert!(refused("Not authorized to send Apple events to Finder. (-1743)").contains("System Settings"));
        assert_eq!(refused(" odd \n"), "odd");
    }

    #[test]
    fn finders_answer_reads_as_a_desk() {
        let d: Desk = serde_json::from_str(r#"{"arr":"not arranged","icon":64,"text":12,"items":[{"n":"a \"b\".txt","c":"documentFile","x":1520,"y":80.5}]}"#).unwrap();
        assert_eq!((d.arr.as_str(), d.icon, d.items[0].n.as_str(), d.items[0].y), ("not arranged", 64.0, "a \"b\".txt", 80.5));
    }
}
