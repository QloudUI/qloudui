# Signing and notarization (audit A-05)

Status, 18 Dec 2026: nothing is signed for Windows or Apple. The updater's own minisign key (`plugins.updater.pubkey`, secret `TAURI_SIGNING_PRIVATE_KEY`) is a separate thing: it proves an update came from us and stays as it is whatever we choose below.

Both routes need paid certificates or accounts. Nothing in the code or the release workflow changes until the owner buys one. Check prices and names on the vendors' own pages on the day you buy. They change, so none are written here.

Tauri's own guides, which these steps follow (check them again before starting, they move):
- Windows: https://v2.tauri.app/distribute/sign/windows/
- macOS: https://v2.tauri.app/distribute/sign/macos/

## Windows

Pick one:

1. **Microsoft Store (MSIX).** The Store signs the package itself, so no certificate is needed. The MSIX job already builds on main (docs/release-options.md). Steps:
   1. Make a Partner Center developer account.
   2. Reserve the name "QloudUI".
   3. Put the Store's publisher ID and name into `AppxManifest.xml`. Its Identity still has the test values (`CN=CrackedUI Test`).
   4. Fix A-15 first: when the app runs packaged, autostart must use a `desktop:StartupTask` extension instead of the HKCU Run key.
   5. Submit.
2. **Our own code-signing certificate (OV), for the NSIS installer.** Since 2023 these keys must live on a hardware token or a cloud HSM, so a plain `.pfx` in a GitHub secret is no longer an option.
   1. Buy an OV code-signing certificate with cloud signing, or use Microsoft's cloud signing service (Azure Trusted Signing, if it still has that name and still takes individuals in Italy; check first).
   2. In `tauri.conf.json`, under `bundle.windows`, add either `certificateThumbprint` + `digestAlgorithm: "sha256"` + `timestampUrl`, for a certificate in the runner's store, or `signCommand`, for a cloud signer that ships its own CLI.
   3. In `.github/workflows/desktop-release.yml`, add the signer's secrets to the Windows job and delete the "Neither installer is signed" lines (7-8, and the release notes at 98).
   4. Check: run `signtool verify /pa /v QloudUI_x.y.z_x64-setup.exe`. It must say "Successfully verified". Then install on a PC with Smart App Control on, and it must not be blocked.

## macOS

1. Join the Apple Developer Program as the owner (paid, yearly).
2. Make a **Developer ID Application** certificate and export it as a `.p12` with a password.
3. Make an App Store Connect API key, used for notarization.
4. Add GitHub secrets: `APPLE_CERTIFICATE` (the `.p12`, base64), `APPLE_CERTIFICATE_PASSWORD`, `APPLE_API_ISSUER`, `APPLE_API_KEY`, and the key file for `APPLE_API_KEY_PATH`. The Apple ID route works too: `APPLE_ID`, `APPLE_PASSWORD` (an app-specific password) and `APPLE_TEAM_ID`.
5. In `desktop-release.yml`, replace `APPLE_SIGNING_IDENTITY: "-"` with the certificate's name ("Developer ID Application: …"), and pass the secrets above to the Mac build step.
6. In `tauri.conf.json`, set `bundle.macOS.hardenedRuntime` to `true` and add `bundle.macOS.entitlements` pointing to a new `Entitlements.plist`. That file needs `com.apple.security.automation.apple-events` = true: System Events (Dock, menu bar, dark mode, wallpaper) and Finder (desktop tidy) are driven by Apple events. `Info.plist` already has `NSAppleEventsUsageDescription`.
7. Check:
   - `codesign -dv --verbose=4 QloudUI.app` shows the Developer ID and "runtime".
   - `spctl -a -vv QloudUI.app` says "accepted, source=Notarized Developer ID".
   - After a self-update, setting a wallpaper doesn't ask for Automation again, and the sign-in in the keychain doesn't ask again.

## What stays the same

- The bundle identifier (`dev.crackedui.desktop`), the product name and the version: signing changes none of them.
- The updater key and `latest.json`. A signed installer is still checked against the minisign signature too.
