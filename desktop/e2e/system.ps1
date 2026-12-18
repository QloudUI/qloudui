# Reads what Windows really holds, so the end-to-end test checks the system and not the app's own words.
#   system.ps1 state  -> wallpaper (SystemParametersInfo and registry) and light/dark values, as JSON
#   system.ps1 tray   -> whether Windows' own taskbar window (Shell_TrayWnd) is visible, as JSON
param([Parameter(Mandatory)][ValidateSet('state', 'tray')][string]$What)
Add-Type -Namespace Q -Name Win -MemberDefinition @'
[DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern bool SystemParametersInfo(uint a, uint b, System.Text.StringBuilder c, uint d);
[DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr FindWindow(string cls, string title);
[DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
'@
if ($What -eq 'state') {
  $sb = New-Object System.Text.StringBuilder 520
  [void][Q.Win]::SystemParametersInfo(0x73, 520, $sb, 0)   # SPI_GETDESKWALLPAPER
  $p = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize' -ErrorAction SilentlyContinue
  [pscustomobject]@{
    spiWallpaper = $sb.ToString()
    regWallpaper = (Get-ItemProperty 'HKCU:\Control Panel\Desktop').WallPaper
    appsLight    = $p.AppsUseLightTheme
    systemLight  = $p.SystemUsesLightTheme
  } | ConvertTo-Json -Compress
} else {
  $h = [Q.Win]::FindWindow('Shell_TrayWnd', $null)
  [pscustomobject]@{ found = ($h -ne [IntPtr]::Zero); visible = ($h -ne [IntPtr]::Zero -and [Q.Win]::IsWindowVisible($h)) } | ConvertTo-Json -Compress
}
