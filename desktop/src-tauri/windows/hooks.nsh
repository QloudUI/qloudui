; QloudUI's own steps in Tauri's NSIS installer (tauri.conf.json, bundle > windows > nsis > installerHooks).

; Before the uninstaller asks QloudUI to close: Windows gets its own taskbar back. A copy that is running quits the normal way, which
; gives the taskbar back; a copy that crashed with the theme's bar up left a note, which is acted on now (src/taskbar.rs, RESTORE).
; Nothing else runs: the app sees --restore-shell and ends before any window opens.
!macro NSIS_HOOK_PREUNINSTALL
  ExecWait '"$INSTDIR\${MAINBINARYNAME}.exe" --restore-shell'
  Sleep 1500 ; a running copy quits on its own thread after the call above returns
!macroend
