//! The sign-in session in the Windows keychain (Credential Manager) or a Mac's login keychain, as docs/data-security-plan.md (B)
//! asks: not in a file or in the page's storage. One Windows credential holds at most 2,560 bytes and a session can be bigger, so
//! there a session is kept in numbered pieces: `CrackedUI/<key>/0`, `/1`, … with `/n` holding how many. Only Supabase's own session
//! keys are accepted.

use std::sync::Mutex;

const SERVICE: &str = "CrackedUI"; // keeps the old brand name: renaming it would lose every saved sign-in
/// A Mac keeps a session whole, in `/0` alone: it may ask the person about each item, and one question is enough.
const WHOLE: bool = cfg!(target_os = "macos");
const CHUNK: usize = if WHOLE { MAX } else { 2048 }; // under CRED_MAX_CREDENTIAL_BLOB_SIZE (2,560 bytes)
const MAX: usize = 64 * 1024; // a session is a few kilobytes; anything far bigger isn't one
/// One command at a time: on a Mac they run off the main thread, and a read halfway through a write would find nothing.
static TURN: Mutex<()> = Mutex::new(());

/// Supabase names its keys `sb-<project>-auth-token` (and `…-code-verifier`); nothing else gets in.
fn key_ok(key: &str) -> bool {
    key.len() <= 80 && key.starts_with("sb-") && key.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
}
fn target(key: &str, part: &str) -> String {
    format!("{SERVICE}/{key}/{part}")
}
fn split(v: &str) -> Vec<&[u8]> {
    v.as_bytes().chunks(CHUNK).collect()
}
fn join(parts: Vec<Vec<u8>>) -> Option<String> {
    String::from_utf8(parts.concat()).ok() // a piece may end mid-letter; joined, the letters are whole again
}

#[cfg(windows)]
mod store {
    use core::ffi::c_void;
    use windows_sys::Win32::Foundation::FILETIME;
    use windows_sys::Win32::Security::Credentials::{CredDeleteW, CredFree, CredReadW, CredWriteW, CREDENTIALW, CRED_PERSIST_LOCAL_MACHINE, CRED_TYPE_GENERIC};

    fn wide(s: &str) -> Vec<u16> {
        s.encode_utf16().chain(Some(0)).collect()
    }
    pub fn write(t: &str, data: &[u8]) -> bool {
        let mut name = wide(t);
        let cred = CREDENTIALW {
            Flags: 0,
            Type: CRED_TYPE_GENERIC,
            TargetName: name.as_mut_ptr(),
            Comment: std::ptr::null_mut(),
            LastWritten: FILETIME { dwLowDateTime: 0, dwHighDateTime: 0 },
            CredentialBlobSize: data.len() as u32,
            CredentialBlob: data.as_ptr() as *mut u8,
            Persist: CRED_PERSIST_LOCAL_MACHINE, // this Windows user only, kept across restarts
            AttributeCount: 0,
            Attributes: std::ptr::null_mut(),
            TargetAlias: std::ptr::null_mut(),
            UserName: std::ptr::null_mut(),
        };
        unsafe { CredWriteW(&cred, 0) != 0 }
    }
    pub fn read(t: &str) -> Option<Vec<u8>> {
        let name = wide(t);
        let mut p: *mut CREDENTIALW = std::ptr::null_mut();
        unsafe {
            if CredReadW(name.as_ptr(), CRED_TYPE_GENERIC, 0, &mut p) == 0 || p.is_null() {
                return None;
            }
            let c = &*p;
            let v = if c.CredentialBlobSize == 0 { Vec::new() } else { std::slice::from_raw_parts(c.CredentialBlob, c.CredentialBlobSize as usize).to_vec() };
            CredFree(p as *const c_void);
            Some(v)
        }
    }
    pub fn delete(t: &str) {
        let name = wide(t);
        unsafe { CredDeleteW(name.as_ptr(), CRED_TYPE_GENERIC, 0) };
    }
}

/// The login keychain. QloudUI isn't signed by Apple, so to the keychain each new version is another app, and it asks the person
/// before handing over what an older one saved. A no, or any other failure, reads as nothing saved: the app is then signed out.
#[cfg(target_os = "macos")]
mod store {
    use super::SERVICE;
    use security_framework::passwords::{delete_generic_password, generic_password, set_generic_password_options, PasswordOptions};
    use std::collections::BTreeMap;
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::sync::Mutex;

    const NOT_FOUND: i32 = -25300; // errSecItemNotFound
    /// What the keychain answered, until the app closes. The page reads the session over and over, and each read could ask again.
    static KNOWN: Mutex<BTreeMap<String, Option<Vec<u8>>>> = Mutex::new(BTreeMap::new());
    /// A write failed, so the page has the session in memory and looks there first (community.ts). It stays there until the app
    /// closes: a later write that worked would leave that copy behind, out of date.
    static REFUSED: AtomicBool = AtomicBool::new(false);

    fn know(t: &str, v: Option<Vec<u8>>) {
        if let Ok(mut k) = KNOWN.lock() { k.insert(t.into(), v); }
    }
    pub fn write(t: &str, data: &[u8]) -> bool {
        if REFUSED.load(Ordering::SeqCst) { return false }
        let mut o = PasswordOptions::new_generic_password(SERVICE, t);
        o.set_label("QloudUI sign-in"); // the name in the keychain's question
        let done = set_generic_password_options(data, o);
        match &done {
            Ok(()) => know(t, Some(data.to_vec())),
            Err(e) => { eprintln!("keychain write: {e}"); REFUSED.store(true, Ordering::SeqCst); }
        }
        done.is_ok()
    }
    pub fn read(t: &str) -> Option<Vec<u8>> {
        if let Some(v) = KNOWN.lock().ok()?.get(t) { return v.clone() }
        let v = generic_password(PasswordOptions::new_generic_password(SERVICE, t));
        if let Err(e) = &v { if e.code() != NOT_FOUND { eprintln!("keychain read: {e}"); } }
        let v = v.ok();
        know(t, v.clone());
        v
    }
    pub fn delete(t: &str) {
        if let Err(e) = delete_generic_password(SERVICE, t) { if e.code() != NOT_FOUND { eprintln!("keychain delete: {e}"); } }
        know(t, None);
    }
    /// What closing the app does, so a test reads the keychain itself.
    #[cfg(test)]
    pub fn restart() { KNOWN.lock().unwrap().clear(); }
}

#[cfg(not(any(windows, target_os = "macos")))]
mod store {
    // no keychain here yet: the app keeps the session in memory instead (community.ts)
    pub fn write(_: &str, _: &[u8]) -> bool { false }
    pub fn read(_: &str) -> Option<Vec<u8>> { None }
    pub fn delete(_: &str) {}
}

fn count(key: &str) -> Option<usize> {
    if WHOLE { return Some(1) }
    let n: usize = String::from_utf8(store::read(&target(key, "n"))?).ok()?.parse().ok()?;
    (n <= MAX / CHUNK + 1).then_some(n)
}
fn forget(key: &str) {
    if let Some(n) = count(key) {
        for i in 0..n {
            store::delete(&target(key, &i.to_string()));
        }
    }
    store::delete(&target(key, "n"));
}

// on a Mac these run off the main thread: the keychain's question holds its caller until it's answered, and the window must not freeze
#[cfg_attr(target_os = "macos", tauri::command(async))]
#[cfg_attr(not(target_os = "macos"), tauri::command)]
pub fn session_get(key: String) -> Result<Option<String>, String> {
    if !key_ok(&key) { return Err("not a session key".into()); }
    let _turn = TURN.lock();
    let Some(n) = count(&key) else { return Ok(None) };
    let mut parts = Vec::with_capacity(n);
    for i in 0..n {
        match store::read(&target(&key, &i.to_string())) {
            Some(p) => parts.push(p),
            None if WHOLE => return Ok(None), // nothing there, or the person said no: what's there stays, and the next start asks again
            None => { forget(&key); return Ok(None); } // a piece went missing: start over rather than hand back half a session
        }
    }
    Ok(join(parts))
}

#[cfg_attr(target_os = "macos", tauri::command(async))]
#[cfg_attr(not(target_os = "macos"), tauri::command)]
pub fn session_set(key: String, value: String) -> Result<(), String> {
    if !key_ok(&key) || value.len() > MAX { return Err("not a session".into()); }
    let _turn = TURN.lock();
    forget(&key); // on a Mac too: a new item belongs to this version of the app, so the keychain has nothing to ask
    let parts = split(&value);
    let ok = parts.iter().enumerate().all(|(i, p)| store::write(&target(&key, &i.to_string()), p)) && (WHOLE || store::write(&target(&key, "n"), parts.len().to_string().as_bytes()));
    if !ok { forget(&key); return Err("the keychain refused it".into()); }
    Ok(())
}

#[cfg_attr(target_os = "macos", tauri::command(async))]
#[cfg_attr(not(target_os = "macos"), tauri::command)]
pub fn session_remove(key: String) -> Result<(), String> {
    if !key_ok(&key) { return Err("not a session key".into()); }
    let _turn = TURN.lock();
    forget(&key);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_supabase_session_keys() {
        assert!(key_ok("sb-abcdefghijklmnopqrst-auth-token"));
        assert!(key_ok("sb-abcdefghijklmnopqrst-auth-token-code-verifier"));
        for bad in ["", "auth-token", "sb-../../x", "sb-a/b", "sb-a\\b", "sb-ä", &format!("sb-{}", "a".repeat(90))] {
            assert!(!key_ok(bad), "{bad}");
        }
    }

    #[test]
    fn a_long_session_comes_back_whole_from_its_pieces() {
        let v = format!("{{\"token\":\"{}é\"}}", "x".repeat(5000)); // the é lands on a piece boundary
        let parts: Vec<Vec<u8>> = split(&v).into_iter().map(|p| p.to_vec()).collect();
        assert!((WHOLE || parts.len() > 2) && parts.iter().all(|p| p.len() <= CHUNK));
        assert_eq!(join(parts).as_deref(), Some(v.as_str()));
    }

    #[cfg(any(windows, target_os = "macos"))]
    #[test]
    fn the_real_keychain_keeps_and_forgets_a_session() {
        let key = format!("sb-crackeduitest{}-auth-token", std::process::id());
        let v = "s".repeat(6000);
        session_set(key.clone(), v.clone()).unwrap();
        #[cfg(target_os = "macos")]
        store::restart();
        assert_eq!(session_get(key.clone()).unwrap(), Some(v));
        session_set(key.clone(), "short".into()).unwrap(); // a shorter session leaves no old pieces behind
        assert_eq!(session_get(key.clone()).unwrap().as_deref(), Some("short"));
        assert!(store::read(&target(&key, "1")).is_none());
        session_remove(key.clone()).unwrap();
        #[cfg(target_os = "macos")]
        store::restart();
        assert_eq!(session_get(key).unwrap(), None);
    }
}
