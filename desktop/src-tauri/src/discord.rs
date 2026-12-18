//! Where the Profile page leaves the app: opening someone's link, and linking Discord (src/community.ts, linkDiscord). Discord's page opens in the default browser, as
//! desktop apps should (RFC 8252: the app never sees the password), and sends the browser back to a listener on this
//! computer's loopback address. The listener takes that one reply, hands its query (a one-time code) to the page, and closes.

use std::io::{Read, Write};
use std::net::TcpListener;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{Duration, Instant};

/// Must match the redirect URL allowed on the server (supabase/README.md) and the one linkDiscord asks for.
const ADDR: &str = "127.0.0.1:47823";
/// Each attempt or cancel moves this on; an older wait sees it within a poll, stops, and frees the port.
static ATTEMPT: AtomicU64 = AtomicU64::new(0);

/// What the browser shows once the reply is in. The app has the last word on whether it's linked, so this only points back to it.
fn page(linked: bool) -> String {
    let say = if linked { "Done. Go back to QloudUI to see your profile." } else { "That didn't work. Go back to QloudUI to see why." };
    format!("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Security-Policy: default-src 'none'; style-src 'unsafe-inline'\r\nConnection: close\r\n\r\n<!doctype html><html lang=en><meta charset=utf-8><title>QloudUI</title><body style=\"font:16px system-ui;display:grid;place-items:center;height:90vh;margin:0;color:#0d1526\"><p>{say} You can close this tab.</p>")
}

/// Opens Discord's page and waits up to 10 minutes for the browser to come back. Returns the reply's query string,
/// or "cancelled", "late" (nobody came back) or "busy" (something else holds the port) as the error.
#[tauri::command]
pub async fn discord_link(url: String) -> Result<String, String> {
    if !sign_in(&url) {
        return Err("not a sign-in page".into());
    }
    let me = ATTEMPT.fetch_add(1, Ordering::SeqCst) + 1;
    tauri::async_runtime::spawn_blocking(move || wait(&url, me)).await.map_err(|e| e.to_string())?
}

#[tauri::command]
pub fn discord_cancel() {
    ATTEMPT.fetch_add(1, Ordering::SeqCst);
}

fn wait(url: &str, me: u64) -> Result<String, String> {
    let start = Instant::now();
    let listener = loop {
        match TcpListener::bind(ADDR) {
            Ok(l) => break l,
            // an older attempt lets go of the port within a poll
            Err(_) if start.elapsed() < Duration::from_secs(1) => std::thread::sleep(Duration::from_millis(50)),
            Err(_) => return Err("busy".into()),
        }
    };
    listener.set_nonblocking(true).map_err(|e| e.to_string())?;
    browse(url)?;
    while start.elapsed() < Duration::from_secs(600) {
        if ATTEMPT.load(Ordering::SeqCst) != me {
            return Err("cancelled".into());
        }
        match listener.accept() {
            Ok((mut s, _)) => {
                let _ = s.set_nonblocking(false);
                let _ = s.set_read_timeout(Some(Duration::from_secs(5)));
                let mut buf = [0u8; 8192];
                let n = s.read(&mut buf).unwrap_or(0);
                match query_of(&String::from_utf8_lossy(&buf[..n])) {
                    Some(q) => {
                        let _ = s.write_all(page(has(q, "code")).as_bytes());
                        return Ok(q.to_string());
                    }
                    None => { let _ = s.write_all(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"); }
                }
            }
            Err(e) if e.kind() == std::io::ErrorKind::WouldBlock => std::thread::sleep(Duration::from_millis(100)),
            Err(e) => return Err(e.to_string()),
        }
    }
    Err("late".into())
}

/// The query of a `GET /discord?...` request, from its first line, when it's an answer: a code or an error.
/// Anything else (a favicon, a stray visit) is None, and the wait goes on.
fn query_of(request: &str) -> Option<&str> {
    let target = request.lines().next()?.strip_prefix("GET ")?.split(' ').next()?;
    target.strip_prefix("/discord?").filter(|q| has(q, "code") || has(q, "error"))
}

fn has(query: &str, key: &str) -> bool {
    query.split('&').any(|p| p.split_once('=').is_some_and(|(k, v)| k == key && !v.is_empty()))
}

/// Opens a link from someone's profile in the default browser, never in a window of the app.
#[tauri::command]
pub async fn open_link(url: String) -> Result<(), String> {
    // on a thread of its own: opening it may wait on Windows, never on the window's thread, and COM is started there as ShellExecute asks
    tauri::async_runtime::spawn_blocking(move || link(&url)).await.map_err(|e| e.to_string())?
}
pub fn link(url: &str) -> Result<(), String> {
    if web(url) { browse(url) } else { Err("not a web address".into()) }
}

/// Only Discord's own page, or the server's that sends you on to Google or Discord: the page can't use the wait to open anything else.
fn sign_in(url: &str) -> bool {
    let server = || url.strip_prefix("https://")?.split_once(".supabase.co/auth/v1/authorize?").map(|(id, _)| id);
    web(url) && (url.starts_with("https://discord.com/") || server().is_some_and(|id| !id.is_empty() && id.bytes().all(|b| b.is_ascii_alphanumeric())))
}

/// A whole https address and nothing else, so it can't name a file or a program.
fn web(url: &str) -> bool {
    url.starts_with("https://") && !url.chars().any(|c| c.is_whitespace() || c.is_control() || c == '"')
}

#[cfg(windows)]
fn browse(url: &str) -> Result<(), String> {
    crate::dock::open(url)
}

#[cfg(not(windows))]
fn browse(url: &str) -> Result<(), String> {
    let opener = if cfg!(target_os = "macos") { "open" } else { "xdg-open" };
    std::process::Command::new(opener).arg(url).spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::{page, query_of, sign_in, web};

    #[test]
    fn opens_web_addresses_and_nothing_else() {
        assert!(web("https://instagram.com/sam"));
        for bad in ["http://sam.dev", "file:///C:/x.exe", "C:\\x.exe", "https://sam.dev \"x\"", "https://sam.dev\n", "javascript:alert(1)", ""] {
            assert!(!web(bad), "{bad}");
        }
    }

    #[test]
    fn opens_only_sign_in_pages() {
        assert!(sign_in("https://discord.com/oauth2/authorize?x=1"));
        assert!(sign_in("https://abcdefghijklmnopqrst.supabase.co/auth/v1/authorize?provider=google"));
        for no in ["https://evil.example/x.supabase.co/auth/v1/authorize?a", "https://a.evil.supabase.co.evil.example/auth/v1/authorize?a", "https://.supabase.co/auth/v1/authorize?a", "https://abc.supabase.co/storage/v1/x", "http://discord.com/", "https://discord.com.evil.example/"] {
            assert!(!sign_in(no), "{no}");
        }
    }

    #[test]
    fn takes_only_the_reply_to_discord() {
        assert_eq!(query_of("GET /discord?code=abc&state=1 HTTP/1.1\r\nHost: 127.0.0.1\r\n"), Some("code=abc&state=1"));
        assert_eq!(query_of("GET /discord?error=access_denied HTTP/1.1\r\n"), Some("error=access_denied"));
        assert_eq!(query_of("GET /discord HTTP/1.1\r\n"), None);
        assert_eq!(query_of("GET /discord?code= HTTP/1.1\r\n"), None);
        assert_eq!(query_of("GET /discord?barcode=1 HTTP/1.1\r\n"), None);
        assert_eq!(query_of("GET /favicon.ico HTTP/1.1\r\n"), None);
        assert_eq!(query_of("GET /discordx?code=abc HTTP/1.1\r\n"), None);
        assert_eq!(query_of("POST /discord?code=abc HTTP/1.1\r\n"), None);
        assert_eq!(query_of(""), None);
    }

    #[test]
    fn the_page_never_says_done_when_it_wasnt() {
        assert!(page(true).contains("Done."));
        assert!(!page(false).contains("Done.") && page(false).contains("didn't work"));
    }
}
