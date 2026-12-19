//! What's playing and how loud, for the island and the music widget (src/system-media.ts), read from Windows itself:
//! the media controls the volume flyout shows (any app that reports what it plays, such as Spotify or a browser tab), and
//! the main speakers' volume. The island and desk windows may read both, and may press play/pause, next or previous on the
//! app Windows names as current. The bar may turn the volume up, down or off, one step at a time. Nothing else: no app is picked by them.

use serde::Serialize;

#[derive(Serialize, Debug, PartialEq)]
pub struct Playing {
    title: String,
    artist: String,
    playing: bool,
}

#[derive(Serialize, Debug, PartialEq, Clone)]
pub struct Loudness {
    /// 0 to 100, as the volume flyout shows it
    level: u8,
    muted: bool,
}

/// The three buttons a music widget has, and nothing else.
pub fn action_ok(a: &str) -> bool {
    matches!(a, "toggle" | "next" | "previous")
}

/// What Windows says is playing now, or nothing when no app reports music.
// async: these calls wait on Windows, and must never hold up a window
#[tauri::command]
pub async fn media_now() -> Result<Option<Playing>, String> {
    imp::now().map_err(|e| format!("Windows didn't say what's playing ({e})"))
}

/// Presses play/pause, next or previous on the app Windows names as current.
#[tauri::command]
pub async fn media_act(action: String) -> Result<(), String> {
    if !action_ok(&action) {
        return Err("only play/pause, next and previous".into());
    }
    imp::act(&action).map_err(|e| format!("The music app didn't take that ({e})"))
}

/// The main speakers' volume.
#[tauri::command]
pub async fn volume_now() -> Result<Loudness, String> {
    imp::volume(None).map_err(|e| format!("Windows didn't say the volume ({e})"))
}

/// One step louder or quieter, or the sound off and on, from the bar's speaker icon. Says how loud it is after.
#[tauri::command]
pub async fn volume_act(action: String) -> Result<Loudness, String> {
    if !matches!(action.as_str(), "up" | "down" | "mute") {
        return Err("only up, down and mute".into());
    }
    imp::volume(Some(&action)).map_err(|e| format!("Windows didn't change the volume ({e})"))
}

/// Sets the volume to a level and/or the sound off or on, for a recipe. Says how loud it is after.
#[tauri::command]
pub async fn volume_set(level: Option<u8>, muted: Option<bool>) -> Result<Loudness, String> {
    imp::set(level.map(|l| l.min(100)), muted).map_err(|e| format!("Windows didn't change the volume ({e})"))
}

/// Tells every window "volume-changed" with the new Loudness whenever the main speakers' volume or mute changes, as Windows reports it
/// (IAudioEndpointVolumeCallback, documented). The bar and the island listen, so they don't have to keep asking.
pub use imp::watch;

/// Two hundredths a step, as Windows' own keys and taskbar do, kept on whole steps and between off and full.
fn stepped(level: f32, up: bool) -> f32 {
    (((level * 50.0).round() + if up { 1.0 } else { -1.0 }) / 50.0).clamp(0.0, 1.0)
}

#[cfg(windows)]
mod imp {
    use super::{stepped, Loudness, Playing};
    use windows::core::Result;
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSession as Session, GlobalSystemMediaTransportControlsSessionManager as Manager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    };

    fn current() -> Result<Option<Session>> {
        let m = Manager::RequestAsync()?.get()?;
        Ok(m.GetCurrentSession().ok()) // no current session is an error here, and means nothing is playing
    }

    pub fn now() -> Result<Option<Playing>> {
        let Some(s) = current()? else { return Ok(None) };
        let p = s.TryGetMediaPropertiesAsync()?.get()?;
        let title = p.Title()?.to_string_lossy();
        if title.trim().is_empty() {
            return Ok(None);
        }
        let playing = s.GetPlaybackInfo()?.PlaybackStatus()? == Status::Playing;
        Ok(Some(Playing { title, artist: p.Artist()?.to_string_lossy(), playing }))
    }

    pub fn act(a: &str) -> Result<()> {
        let Some(s) = current()? else { return Ok(()) };
        let done = match a {
            "toggle" => s.TryTogglePlayPauseAsync()?.get()?,
            "next" => s.TrySkipNextAsync()?.get()?,
            _ => s.TrySkipPreviousAsync()?.get()?,
        };
        // false: the app said no
        if done { Ok(()) } else { Err(windows::Win32::Foundation::E_FAIL.into()) }
    }

    /// The volume, after `change` if there is one.
    pub fn volume(change: Option<&str>) -> Result<Loudness> {
        use windows::Win32::Media::Audio::{eConsole, eRender, Endpoints::IAudioEndpointVolume, IMMDeviceEnumerator, MMDeviceEnumerator};
        use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CLSCTX_ALL, COINIT_MULTITHREADED};
        // SAFETY: plain COM calls on this worker thread; COM may already be set up here, which is fine (the error is ignored)
        unsafe {
            let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
            let e: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)?;
            let v: IAudioEndpointVolume = e.GetDefaultAudioEndpoint(eRender, eConsole)?.Activate(CLSCTX_ALL, None)?;
            let none = std::ptr::null();
            match change {
                Some("mute") => v.SetMute(!v.GetMute()?.as_bool(), none)?,
                Some(way) => {
                    v.SetMasterVolumeLevelScalar(stepped(v.GetMasterVolumeLevelScalar()?, way == "up"), none)?;
                    v.SetMute(false, none)?; // turning it up or down means you want to hear it, as Windows' own keys do
                }
                None => {}
            }
            let level = (v.GetMasterVolumeLevelScalar()? * 100.0).round().clamp(0.0, 100.0) as u8;
            Ok(Loudness { level, muted: v.GetMute()?.as_bool() })
        }
    }

    #[windows::core::implement(windows::Win32::Media::Audio::Endpoints::IAudioEndpointVolumeCallback)]
    struct Told(tauri::AppHandle);

    impl windows::Win32::Media::Audio::Endpoints::IAudioEndpointVolumeCallback_Impl for Told_Impl {
        fn OnNotify(&self, d: *mut windows::Win32::Media::Audio::AUDIO_VOLUME_NOTIFICATION_DATA) -> Result<()> {
            use tauri::Emitter;
            // SAFETY: Windows hands over data that is valid for this call, or null
            if let Some(d) = unsafe { d.as_ref() } {
                let _ = self.0.emit("volume-changed", Loudness { level: (d.fMasterVolume * 100.0).round().clamp(0.0, 100.0) as u8, muted: d.bMuted.as_bool() });
            }
            Ok(())
        }
    }

    /// On a thread of its own that only waits, so the speakers and the callback stay alive. Speakers switched later aren't followed:
    /// the pages still ask now and then (src/system-media.ts, src/taskbar-window.tsx).
    pub fn watch(app: tauri::AppHandle) {
        use windows::Win32::Media::Audio::{eConsole, eRender, Endpoints::{IAudioEndpointVolume, IAudioEndpointVolumeCallback}, IMMDeviceEnumerator, MMDeviceEnumerator};
        use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CLSCTX_ALL, COINIT_MULTITHREADED};
        std::thread::spawn(move || {
            // SAFETY: COM is started on this thread for its whole life; the objects stay on it, alive, while it waits
            let kept = unsafe {
                let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
                let e: Result<IMMDeviceEnumerator> = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL);
                let v: Result<IAudioEndpointVolume> = e.and_then(|e| e.GetDefaultAudioEndpoint(eRender, eConsole)?.Activate(CLSCTX_ALL, None));
                let told: IAudioEndpointVolumeCallback = Told(app).into();
                v.and_then(|v| v.RegisterControlChangeNotify(&told).map(|_| (v, told)))
            };
            if kept.is_ok() {
                loop { std::thread::park() }
            }
        });
    }

    /// The volume set to a level and/or the sound off or on.
    pub fn set(level: Option<u8>, muted: Option<bool>) -> Result<Loudness> {
        use windows::Win32::Media::Audio::{eConsole, eRender, Endpoints::IAudioEndpointVolume, IMMDeviceEnumerator, MMDeviceEnumerator};
        use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CLSCTX_ALL, COINIT_MULTITHREADED};
        // SAFETY: as in `volume`
        unsafe {
            let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
            let e: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)?;
            let v: IAudioEndpointVolume = e.GetDefaultAudioEndpoint(eRender, eConsole)?.Activate(CLSCTX_ALL, None)?;
            let none = std::ptr::null();
            if let Some(l) = level {
                v.SetMasterVolumeLevelScalar(f32::from(l) / 100.0, none)?;
            }
            if let Some(m) = muted {
                v.SetMute(m, none)?;
            }
            let level = (v.GetMasterVolumeLevelScalar()? * 100.0).round().clamp(0.0, 100.0) as u8;
            Ok(Loudness { level, muted: v.GetMute()?.as_bool() })
        }
    }
}

#[cfg(not(windows))]
mod imp {
    use super::{Loudness, Playing};
    pub fn now() -> Result<Option<Playing>, String> { Ok(None) }
    pub fn act(_: &str) -> Result<(), String> { Err("only on Windows".into()) }
    pub fn volume(_: Option<&str>) -> Result<Loudness, String> { Err("only on Windows".into()) }
    pub fn set(_: Option<u8>, _: Option<bool>) -> Result<Loudness, String> { Err("only on Windows".into()) }
    pub fn watch(_: tauri::AppHandle) {}
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_three_buttons() {
        for a in ["toggle", "next", "previous"] {
            assert!(action_ok(a), "{a}");
        }
        for a in ["", "stop", "TOGGLE", "next;rm", "volume"] {
            assert!(!action_ok(a), "{a}");
        }
    }

    #[test]
    fn the_volume_moves_one_small_step_and_stays_in_range() {
        assert_eq!((stepped(0.5, true), stepped(0.5, false)), (0.52, 0.48));
        assert_eq!((stepped(1.0, true), stepped(0.0, false), stepped(0.01, false)), (1.0, 0.0, 0.0));
        assert!(tauri::async_runtime::block_on(volume_act("100".into())).is_err());
    }

    // GitHub's Windows machines have a sound device driver but play nothing: both calls must answer, not fail
    #[cfg(windows)]
    #[test]
    fn windows_answers_what_plays_and_how_loud() {
        if std::env::var("CRACKEDUI_SYSTEM_TESTS").is_err() {
            return;
        }
        assert!(tauri::async_runtime::block_on(media_now()).is_ok());
        match tauri::async_runtime::block_on(volume_now()) {
            Ok(l) => assert!(l.level <= 100),
            Err(e) => assert!(e.contains("Windows didn't say the volume"), "{e}"), // a machine with no speakers at all
        }
    }
}
