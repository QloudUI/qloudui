//! The copy from the Microsoft Store (desktop/msix). Windows installs and updates that one, and keeps its start-up entry itself: an
//! entry of our own in the registry points into a folder that changes with every version. In any other copy `here` is false.
use windows::{
    core::HSTRING,
    ApplicationModel::{Activation::ActivationKind, AppInstance, StartupTask, StartupTaskState},
};

/// The start-up entry's TaskId in msix/AppxManifest.xml.
const TASK: &str = "QloudUI";

pub fn here() -> bool {
    use windows_sys::Win32::{Foundation::APPMODEL_ERROR_NO_PACKAGE, Storage::Packaging::Appx::GetCurrentPackageFullName};
    let mut size = 0;
    // SAFETY: with a size of 0 Windows writes nothing but the size it would need
    unsafe { GetCurrentPackageFullName(&mut size, std::ptr::null_mut()) != APPMODEL_ERROR_NO_PACKAGE }
}

fn task() -> windows::core::Result<StartupTask> {
    StartupTask::GetAsync(&HSTRING::from(TASK))?.get()
}
fn is_on(s: StartupTaskState) -> bool {
    s == StartupTaskState::Enabled || s == StartupTaskState::EnabledByPolicy
}

/// Whether Windows starts this copy when you sign in, with what you switched off in Task Manager or Windows' Settings.
pub fn starts() -> bool {
    task().and_then(|t| t.State()).is_ok_and(is_on)
}

/// An entry you switched off in Windows itself can only be switched on again there: Windows says no, and so does this.
pub fn start(on: bool) -> Result<(), String> {
    let set = || {
        let t = task()?;
        if on { t.RequestEnableAsync()?.get() } else { t.Disable().and_then(|_| t.State()) }
    };
    let now = set().map_err(|e| format!("Windows didn't save it ({})", e.message()))?;
    if is_on(now) == on { Ok(()) } else { Err(format!("Windows keeps it as it was (state {})", now.0)) }
}

/// Windows started this copy at sign-in. The entry can't hand the app `--quiet`, so Windows is asked why it was started.
pub fn at_sign_in() -> bool {
    here() && AppInstance::GetActivatedEventArgs().and_then(|a| a.Kind()).is_ok_and(|k| k == ActivationKind::StartupTask)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_copy_that_isnt_from_the_store_says_so() {
        assert!(!here() && !at_sign_in());
    }

    #[test]
    fn only_the_two_on_states_count_as_on() {
        use StartupTaskState as S;
        assert_eq!([S::Disabled, S::DisabledByUser, S::Enabled, S::DisabledByPolicy, S::EnabledByPolicy].map(is_on), [false, false, true, false, true]);
    }

    /// Needs the package's identity, so it runs inside the installed test package (.github/workflows/desktop-native.yml), never by itself.
    #[test]
    #[ignore = "only inside the installed Store package"]
    fn the_switch_works_in_the_store_copy() {
        assert!(here(), "this test has to run inside the package");
        assert!(!starts(), "off until someone switches it on");
        start(true).unwrap();
        assert!(starts());
        start(false).unwrap();
        assert!(!starts());
        // left for the workflow to look for from outside the package: the settings and files Windows must see are the real ones
        crate::look::win::set_dword(crate::look::PERSONALIZE, "QloudUIStoreTest", 1).unwrap();
        let d = std::path::PathBuf::from(std::env::var_os("LOCALAPPDATA").unwrap()).join(r"dev.crackedui.desktop\applied");
        std::fs::create_dir_all(&d).unwrap();
        std::fs::write(d.join("store-test.txt"), "seen").unwrap();
    }

    /// Every Windows setting the app writes is on the package's list, and nothing else is: one that's missing is written to a private
    /// copy, where nothing happens, and Microsoft refuses a list that asks for more than the app needs.
    #[test]
    fn the_package_lists_the_settings_the_app_writes() {
        use crate::look::{ACCENT, DESKTOP, DWM, PERSONALIZE};
        let mut listed: Vec<&str> = include_str!("../../msix/AppxManifest.xml").split("<virtualization:ExcludedKey>HKEY_CURRENT_USER\\").skip(1).filter_map(|s| s.split('<').next()).collect();
        let mut written = vec![ACCENT, crate::cursors::win::KEY, DESKTOP, DWM, PERSONALIZE];
        listed.sort_unstable();
        written.sort_unstable();
        assert_eq!(listed, written);
    }

    /// The app asks for the entry by name: another name in the package, and the switch in Settings does nothing.
    #[test]
    fn the_package_has_the_entry_the_app_asks_for() {
        let manifest = include_str!("../../msix/AppxManifest.xml");
        assert!(manifest.contains(&format!("TaskId=\"{TASK}\" Enabled=\"false\"")));
    }
}
