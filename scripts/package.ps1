$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$manifestPath = Join-Path $root "manifest.json"
$manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
$version = $manifest.version
$distDir = Join-Path $root "dist"
$zipPath = Join-Path $distDir "tab-organizer-$version.zip"

New-Item -ItemType Directory -Force -Path $distDir | Out-Null
if (Test-Path $zipPath) {
  Remove-Item $zipPath
}

$files = @(
  "manifest.json",
  "popup.html",
  "popup.css",
  "popup.js",
  "PRIVACY.md",
  "icons"
)

Push-Location $root
try {
  Compress-Archive -Path $files -DestinationPath $zipPath -Force
  Write-Host "Created $zipPath"
} finally {
  Pop-Location
}
