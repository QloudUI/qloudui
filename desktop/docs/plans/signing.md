# Signing and notarization (audit A-05)

Status, 24 Dec 2026: nothing is signed for Windows or Apple yet, and the release workflow is ready for both the Store and Apple. It does so by itself once the values below are set. The updater's own minisign key (`plugins.updater.pubkey`, secret `TAURI_SIGNING_PRIVATE_KEY`) is a separate thing: it proves an update came from us and stays as it is whatever we choose below.

The Store account is free, Apple's costs money every year, and our own Windows certificate costs money too. Check prices and names on the vendors' own pages on the day you buy. They change, so none are written here.

Tauri's own guides, which these steps follow (check them again before starting, they move):
- Windows: https://v2.tauri.app/distribute/sign/windows/
- macOS: https://v2.tauri.app/distribute/sign/macos/

## Windows

Pick one:

1. **Microsoft Store (MSIX).** The Store signs the package itself, so no certificate is needed. `desktop-native.yml` packs and tries it on every push to main; the version with the exact list of settings has not run there yet. Steps:
   1. Make a Partner Center developer account.
   2. Reserve the name "QloudUI".
   3. In GitHub, Settings, Secrets and variables, Actions, Variables, set `STORE_NAME`, `STORE_PUBLISHER` and `STORE_PUBLISHER_NAME` from Partner Center's Product identity page, and `VITE_LEGAL_DATE` (scripts/legal.mjs). None of them is secret.
   4. The next release keeps the package as `store-package` on its workflow run, for 30 days. Upload it by hand.
   5. The texts for every field are in docs/store/microsoft-store.md. Start with Windows already works in the Store copy (src-tauri/src/store.rs, was A-15).
2. **Our own code-signing certificate (OV), for the NSIS installer.** Since 2023 these keys must live on a hardware token or a cloud HSM, so a plain `.pfx` in a GitHub secret is no longer an option.
   1. Buy an OV code-signing certificate with cloud signing, or use Microsoft's Azure Artifact Signing. That takes organisations in the EU, and individuals only in the USA and Canada ([quickstart](https://learn.microsoft.com/azure/artifact-signing/quickstart), read on 24 Dec 2026).
   2. In `tauri.conf.json`, under `bundle.windows`, add either `certificateThumbprint` + `digestAlgorithm: "sha256"` + `timestampUrl`, for a certificate in the runner's store, or `signCommand`, for a cloud signer that ships its own CLI.
   3. In `.github/workflows/desktop-release.yml`, add the signer's secrets to the Windows job and correct the "isn't signed" lines at the top of the file and in the release notes.
   4. Check: run `signtool verify /pa /v QloudUI_x.y.z_x64-setup.exe`. It must say "Successfully verified". Then install on a PC with Smart App Control on, and it must not be blocked.

## macOS

1. Join the Apple Developer Program as the owner (paid, yearly).
2. Make a **Developer ID Application** certificate and export it as a `.p12` with a password.
3. Make an App Store Connect API key, used for notarization.
4. Add GitHub secrets: `APPLE_CERTIFICATE` (the `.p12`, base64), `APPLE_CERTIFICATE_PASSWORD`, `APPLE_API_ISSUER`, `APPLE_API_KEY`, and `APPLE_API_KEY_P8` (the text of the key file). All five or none: the workflow stops when some are missing.
5. Nothing else to change: with the five secrets the next release turns on the hardened runtime with `src-tauri/Entitlements.plist`, signs, sends the app to Apple and checks the result. Never tried with a real certificate yet.
6. Correct the lines about Mac warnings in the release notes (`desktop-release.yml`) and on the website.
7. Check on a real Mac:
   - `codesign -dv --verbose=4 QloudUI.app` shows the Developer ID and "runtime".
   - `spctl -a -vv QloudUI.app` says "accepted, source=Notarized Developer ID".
   - After a self-update, setting a wallpaper doesn't ask for Automation again, and the sign-in in the keychain doesn't ask again.

## What stays the same

- The bundle identifier (`dev.crackedui.desktop`), the product name and the version: signing changes none of them.
- The updater key and `latest.json`. A signed installer is still checked against the minisign signature too.
