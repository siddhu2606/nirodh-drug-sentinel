# NIRODHAK expo backup: runs the full server on this laptop and publishes it
# through a free Cloudflare quick tunnel (HTTPS, so phone cameras work).
# Usage (PowerShell, from the repo folder):  .\scripts\expo-backup.ps1 [-Rebuild]
# It reuses the last build (building needs internet for fonts); pass -Rebuild
# after pulling new code.
param([switch]$Rebuild)
# Keep this window open. Closing it (or Ctrl+C) stops the server and tunnel.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
  Write-Host 'cloudflared is not installed. Install it with:  winget install --id Cloudflare.cloudflared' -ForegroundColor Red
  exit 1
}

# Keep the laptop awake while this script runs (no power settings are changed;
# the request ends when the script exits). Closing the lid can still sleep it.
Add-Type -Namespace Nirodh -Name Power -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);'
[Nirodh.Power]::SetThreadExecutionState([uint32]'0x80000003') | Out-Null  # ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED

if ($Rebuild -or -not (Test-Path .next\BUILD_ID)) {
  Write-Host 'Building the app...' -ForegroundColor Cyan
  npm run build
  if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
}

$env:DATA_DIR = Join-Path (Get-Location) '.data'      # reports survive restarts of this script
$env:BETTER_AUTH_SECRET = [guid]::NewGuid().ToString() + [guid]::NewGuid().ToString()
$env:PORT = '3000'
$tunnelLog = Join-Path $env:TEMP 'nirodh-tunnel.log'
Remove-Item $tunnelLog -ErrorAction SilentlyContinue

$server = Start-Process node -ArgumentList 'node_modules/next/dist/bin/next', 'start', '-p', '3000' -NoNewWindow -PassThru
$tunnel = Start-Process cloudflared -ArgumentList 'tunnel', '--no-autoupdate', '--url', 'http://localhost:3000' -NoNewWindow -PassThru -RedirectStandardError $tunnelLog

try {
  $url = $null
  for ($i = 0; $i -lt 60 -and -not $url; $i++) {
    Start-Sleep -Seconds 1
    if (Test-Path $tunnelLog) {
      $m = Select-String -Path $tunnelLog -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | Select-Object -First 1
      if ($m) { $url = $m.Matches[0].Value }
    }
  }
  if (-not $url) { throw "Tunnel did not start. See $tunnelLog" }

  Write-Host ''
  Write-Host '  NIRODHAK backup is LIVE' -ForegroundColor Green
  Write-Host "  Main link         : $url"
  Write-Host "  Phone CCTV camera : $url/cctv-camera"
  Write-Host "  Health            : $url/api/health"
  Write-Host ''
  Write-Host '  Keep this window open and the charger plugged in. Ctrl+C to stop.' -ForegroundColor Yellow
  Wait-Process -Id $server.Id
} finally {
  foreach ($p in @($tunnel, $server)) { if ($p -and -not $p.HasExited) { Stop-Process -Id $p.Id -Force } }
  [Nirodh.Power]::SetThreadExecutionState([uint32]'0x80000000') | Out-Null
}
