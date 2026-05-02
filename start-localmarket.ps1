$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Mobile = Join-Path $Root "mobile"
$Logs = Join-Path $Root "logs"
$BackendLog = Join-Path $Logs "backend.log"
$BackendErrorLog = Join-Path $Logs "backend-error.log"

New-Item -ItemType Directory -Force -Path $Logs | Out-Null

Write-Host "Stopping old LocalMarket processes..."
& (Join-Path $Root "stop-localmarket.ps1") | Out-Null

Write-Host "Starting LocalMarket API on http://localhost:5000 ..."
$backend = Start-Process `
  -FilePath "npm.cmd" `
  -ArgumentList @("run", "dev:memory") `
  -WorkingDirectory $Root `
  -RedirectStandardOutput $BackendLog `
  -RedirectStandardError $BackendErrorLog `
  -PassThru

$ready = $false
for ($i = 0; $i -lt 30; $i++) {
  Start-Sleep -Seconds 1
  try {
    $health = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 2
    if ($health.ok -eq $true) {
      $ready = $true
      break
    }
  } catch {
  }
}

if (-not $ready) {
  Write-Host "Backend did not become ready. Last backend log lines:"
  if (Test-Path $BackendLog) {
    Get-Content $BackendLog -Tail 30
  }
  if (Test-Path $BackendErrorLog) {
    Get-Content $BackendErrorLog -Tail 30
  }
  exit 1
}

Write-Host "Backend ready. Logs: $BackendLog and $BackendErrorLog"
Write-Host "Starting LocalMarket Android app in this terminal..."
Write-Host "Press Ctrl+C here to stop the Android run. Run .\stop-localmarket.cmd to stop backend too."

Set-Location $Mobile
npm.cmd run run:android
