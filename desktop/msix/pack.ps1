# Packs the built app as an MSIX for the Microsoft Store. Usage: pack.ps1 -Exe <exe> -Version <the app's version, x.y.z> -Out <out.msix>
# The three identity values come from Partner Center (Product identity) once the name is reserved there. Without them it's a test package.
param([Parameter(Mandatory)][string]$Exe, [Parameter(Mandatory)][string]$Version, [Parameter(Mandatory)][string]$Out,
  [string]$Name = 'CrackedUI.Desktop', [string]$Publisher = 'CN=CrackedUI Test', [string]$PublisherName = 'QloudUI')
$ErrorActionPreference = 'Stop'
if ($Version -notmatch '^(\d+)\.(\d+)\.(\d+)$') { throw "version must look like 1.2.3, got $Version" }
# the Store refuses a first number of 0 and keeps the fourth for itself, so 0.1.5 is 1.1.5.0 there, and 1.0.0 will be 2.0.0.0
$storeVersion = "$([int]$Matches[1] + 1).$($Matches[2]).$($Matches[3]).0"
$bin = Get-ChildItem 'C:\Program Files (x86)\Windows Kits\10\bin\*\x64\makeappx.exe' | Sort-Object { [version]$_.Directory.Parent.Name } | Select-Object -Last 1 | ForEach-Object DirectoryName
if (-not $bin) { throw 'makeappx.exe not found: the Windows SDK is needed' }
$here = $PSScriptRoot
$work = Join-Path ([IO.Path]::GetTempPath()) "qloudui-msix-$PID"
$layout = "$work\layout"
Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory "$layout\Assets" | Out-Null
Copy-Item $Exe "$layout\crackedui-desktop.exe"
foreach ($i in 'StoreLogo', 'Square150x150Logo', 'Square44x44Logo') { Copy-Item "$here\..\src-tauri\icons\$i.png" "$layout\Assets\" }
# the same icon without a coloured plate behind it, in the sizes the taskbar, Start and Alt+Tab use
Add-Type -AssemblyName System.Drawing
$icon = [Drawing.Image]::FromFile((Resolve-Path "$here\..\src-tauri\icons\icon.png"))
foreach ($s in 16, 24, 32, 48, 256) {
  $b = [Drawing.Bitmap]::new($s, $s); $g = [Drawing.Graphics]::FromImage($b)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.DrawImage($icon, 0, 0, $s, $s); $g.Dispose()
  foreach ($k in 'unplated', 'lightunplated') { $b.Save("$layout\Assets\Square44x44Logo.targetsize-${s}_altform-$k.png", [Drawing.Imaging.ImageFormat]::Png) }
  $b.Dispose()
}
$icon.Dispose()
$xml = [xml](Get-Content "$here\AppxManifest.xml" -Raw -Encoding utf8)
$id = $xml.Package.Identity
$id.SetAttribute('Name', $Name); $id.SetAttribute('Publisher', $Publisher); $id.SetAttribute('Version', $storeVersion)
$xml.Package.Properties.PublisherDisplayName = $PublisherName
$xml.Save("$layout\AppxManifest.xml")
& "$bin\makepri.exe" createconfig /cf "$work\pri.xml" /dq en-US /o | Out-Null
if ($LASTEXITCODE) { throw "makepri createconfig failed ($LASTEXITCODE)" }
& "$bin\makepri.exe" new /pr $layout /cf "$work\pri.xml" /mn "$layout\AppxManifest.xml" /of "$layout\resources.pri" /o | Out-Null
if ($LASTEXITCODE) { throw "makepri new failed ($LASTEXITCODE)" }
& "$bin\makeappx.exe" pack /o /d $layout /p $Out
if ($LASTEXITCODE) { throw "makeappx failed ($LASTEXITCODE)" }
Remove-Item $work -Recurse -Force
"Packed $Name $storeVersion for $Publisher"
