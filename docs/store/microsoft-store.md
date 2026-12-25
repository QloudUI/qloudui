# QloudUI in the Microsoft Store

What to type into Partner Center, field by field. Rules seen on 24 December 2026: [Store Policies 7.20](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies), [listing fields](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/add-and-edit-store-listing-info), [submission options](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/manage-submission-options).

The order of the whole launch is in [launch-checklist.md](../launch-checklist.md).

## What the package is

- An MSIX for Windows 11, x64. `desktop/msix/pack.ps1` makes it from the released app, and `desktop-release.yml` runs that once the three `STORE_…` variables are set. Microsoft signs it.
- It needs Windows 11, because only Windows 11 can read an exact list of settings (below). People on Windows 10 keep the download from qloudui.com.
- Version 0.1.4 of the app is 1.1.4.0 in the Store. The Store refuses a first number of 0.
- The Store updates this copy, so its own updater is off.

## Permissions to explain

Paste each text under Submission options, Restricted capabilities.

### runFullTrust

> QloudUI is a Win32 desktop app built with Tauri (Rust and WebView2). It draws a dock, a taskbar, widgets and a launcher as its own windows, and sets the wallpaper, the accent colour, light or dark mode and the mouse pointer when the user asks for it. While its own taskbar is up, it sets the Windows taskbar to auto-hide. These use Win32 APIs that need full trust. The app never asks for administrator rights, installs no service or driver, and changes no system file.

### unvirtualizedResources

This is the risky one. Microsoft refused another app that switched the protection off for everything, and asked for an exact list ([that app's report, 26 Nov 2026](https://github.com/Aeven-AI/Aeven/pull/817)). Ours is exact, but approval isn't certain. Partner Center support can be asked before submitting.

> QloudUI lets people change how their own Windows desktop looks. The settings below are Windows' own. If they were written to the package's private copy, Windows would never see them and Apply would do nothing.
>
> The app excludes exactly these keys, all under HKEY_CURRENT_USER, and writes them only when the user asks for the change, with Apply, Use or Use now:
>
> - Control Panel\Desktop: the wallpaper and how it fits the screen
> - Control Panel\Cursors: the mouse pointer
> - Software\Microsoft\Windows\CurrentVersion\Themes\Personalize: light or dark mode, and whether the accent colour shows on Start and the taskbar
> - Software\Microsoft\Windows\CurrentVersion\Explorer\Accent: the accent colour
> - Software\Microsoft\Windows\DWM: the accent colour on window borders
>
> It excludes exactly these two folders, because the settings above name files in them:
>
> - %LOCALAPPDATA%\dev.crackedui.desktop\applied: the wallpaper picture that is on the desktop now
> - %LOCALAPPDATA%\dev.crackedui.desktop\cursors: the pointer files in use now
>
> Everything else the app writes stays in the package's private storage.
>
> We use the documented Windows calls where they exist. There is no public API for the accent colour or for light and dark mode, so those values are written directly.
>
> Before the first change the app saves the user's own look. The button "Put my old look back" on the page "Apply to my PC" restores the wallpaper, the colours and light or dark mode, and "Stop using" on a cursor pack restores the pointer. Windows runs no code of ours when the app is uninstalled. A wallpaper, colour or pointer that is on at that moment stays on, and so do the two folders with its files. If the app's own taskbar is up, the Windows taskbar stays set to auto-hide, and desktop icons the user chose to hide stay hidden. The app's Settings page and the Store listing say so and name both buttons. Nothing left behind runs.

`src-tauri/src/store.rs` has a test that compares the list in the package with the settings the code writes. If one is added, that test fails until the package and this text are updated.

## Listing

**Name:** QloudUI

**Category:** Personalization

**Short description**

> Give your whole Windows desktop one look: wallpaper, dock, taskbar, widgets, launcher and colours. Pick a theme, see it first, and put your old look back whenever you like.

**Description**

> QloudUI gives your Windows desktop one look, from the wallpaper to the clock.
>
> Start with a free template. Each one is a finished desktop with its own wallpaper, colours, dock, taskbar and widgets. Change what you like in the Studio, look at it in the preview, then press Apply.
>
> WHAT IT CHANGES
> The wallpaper, the accent colour, light or dark mode and the mouse pointer are set in Windows itself. The dock, taskbar, widgets, launcher, Start panel and island are drawn by QloudUI on top of your desktop. QloudUI doesn't modify Windows files, and the Windows key still opens the normal Start menu.
>
> YOUR OLD LOOK IS KEPT
> QloudUI saves your desktop before the first change. Put my old look back returns it, and Stop using on a cursor pack returns your pointer. Press both before you uninstall. Otherwise Windows keeps the last wallpaper, colours and pointer, and its own taskbar can stay hidden until you turn off auto-hide in Windows Settings.
>
> THE MARKETPLACE
> Browse themes, docks, widgets, pointers and plugins, and publish your own. Downloading and publishing need a free account. A theme is data and can't run programs. You can report anything that shouldn't be there.
>
> QLOUDY
> Type a short request such as "dock on the left" and Qloudy changes your theme. This runs on your computer, without an account.
>
> QLOUDY PREMIUM (OPTIONAL)
> Premium is a monthly subscription. You describe a desktop, and an AI makes the wallpaper, icons and theme. It uses live generative AI: Claude, by Anthropic. It can be wrong, and every answer has a Report button. You pay on Stripe's page, in your browser, and the price is shown before you pay. It renews every month until you cancel, which you can do on your Profile page.
>
> Some parts are previews for now: the quick settings and notification panels show samples, and the app says so.

**Product features** (one per line)

> Free templates with their own wallpaper, colours and widgets
> Your own dock, taskbar, launcher and Start panel
> Widgets for the clock, weather, calendar, music, battery and notes
> Mouse pointer packs
> A preview at your screen's shape before anything changes
> One button to put your old look back
> A Studio to edit every part, with undo
> A Marketplace where you can publish your own themes
> No account needed to make and apply a theme

**Search terms** (7 at most)

> desktop customization, theme, wallpaper, dock, widgets, launcher, cursor

**Privacy policy:** https://qloudui.com/privacy/
**Website:** https://qloudui.com
**Support contact:** the address set as `LEGAL_EMAIL`

**Additional license terms:** https://qloudui.com/terms/

**Screenshots:** the four in [screenshots](screenshots), 1920 x 1080, taken in the browser version. The first one people see should be the real thing: add a picture of a Windows desktop with a theme on, taken in the installed app.

## Pricing and purchases

- The app: free.
- Declare a purchase inside the app that doesn't use Microsoft's payment system. Provider: Stripe. Type: monthly subscription.
- Put the price in the description once it is decided, for example "Premium costs $6.99 a month". Policy 10.8.4 asks for the price range.
- Leave the two Premium paragraphs out if Premium isn't open on the day of the submission.

## Declarations

- Generative AI: yes, live. Text, pictures and themes made from what a Premium member types.
- Reports: a Report button on every theme, review, profile and AI answer. Reports land on the admin page. The rules are in the app (Settings, Privacy and rules) and at https://qloudui.com/terms/#rules.
- Personal data: yes, with an account (email, name, profile).

## Age rating

The questionnaire decides the rating. The answers that are true today:

- No violence, sex, gambling or drugs in what we ship.
- People can publish themes, reviews and profiles that others see: yes. There is no private chat between people.
- Shares a person's location: no. Someone can type a city for the weather widget.
- Buys digital things: yes, the Premium subscription.
- Opens web pages from the launcher: in the person's own browser.

## Notes for the testers

Make the test account first. It must sign in without a code from a mailbox the tester can't read, so it needs a password or a mailbox made for this, and Premium given by hand on the admin page. Never put its password in this file: type it into Partner Center only.

> QloudUI changes how the desktop looks. You can test nearly everything without an account.
>
> 1. Open the app. On the Dashboard, pick a template.
> 2. Open Apply to my PC and press Apply. The wallpaper and colours change, and the dock, taskbar and widgets appear. The Windows taskbar hides while ours is up.
> 3. On the same page, press Put my old look back. The wallpaper, the colours and the Windows taskbar return to how they were.
> 4. Start with Windows is in Settings, On your desktop. It is off at first.
> 5. In the Marketplace, Cursors, press Get and then Use on a pack: the mouse pointer changes. Stop using brings the old one back. This needs the test account.
> 6. The Marketplace can be browsed without an account. To download, publish or report, sign in with the test account below.
> 7. The AI is under Qloudy Agent, Premium side. The test account has Premium, so no payment is needed. Every answer has a Report button.
> 8. The rules and the privacy policy are in Settings, Privacy and rules.
>
> The app needs WebView2, which is part of Windows 11. The AI and the Marketplace need the internet.

## Before pressing Submit

- [ ] `desktop-native.yml` is green on main. It installs the package on a clean Windows, checks that settings reach the real registry, and runs Microsoft's App Certification Kit.
- [ ] The package from `desktop-release.yml` was installed and tried on one real Windows 11 PC.
- [ ] https://qloudui.com/privacy/ and https://qloudui.com/terms/ open.
- [ ] The test account signs in on a computer that has never seen it.
- [ ] Nobody will change the server while Microsoft tests. Certification can take three working days.
