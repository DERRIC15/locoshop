$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Mobile = Join-Path $Root "mobile"
$Logs = Join-Path $Root "logs"
$BackendLog = Join-Path $Logs "backend.log"
$BackendErrorLog = Join-Path $Logs "backend-error.log"
$MetroLog = Join-Path $Logs "metro.log"
$MetroErrorLog = Join-Path $Logs "metro-error.log"
$AndroidSdk = "C:\Users\dider\AppData\Local\Android\Sdk"
$AndroidStudioJbr = "C:\Program Files\Android\Android Studio\jbr"
$GradleUserHome = Join-Path $Mobile ".gradle-user-home"
$Adb = Join-Path $AndroidSdk "platform-tools\adb.exe"

New-Item -ItemType Directory -Force -Path $Logs | Out-Null

if (Test-Path $AndroidStudioJbr) {
  $env:JAVA_HOME = $AndroidStudioJbr
  $env:Path = "$AndroidStudioJbr\bin;$env:Path"
}

if (Test-Path $AndroidSdk) {
  $env:ANDROID_HOME = $AndroidSdk
  $env:ANDROID_SDK_ROOT = $AndroidSdk
}

$env:GRADLE_USER_HOME = $GradleUserHome
$env:NODE_ENV = "development"
$env:EXPO_PUBLIC_API_URL = "http://10.0.2.2:5000/api/v1"

function Test-PortListening($Port) {
  $connection = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  return $null -ne $connection
}

if (-not (Test-PortListening 5000)) {
  Write-Host "Starting LocalMarket API on port 5000..."
  Start-Process `
    -FilePath "npm.cmd" `
    -ArgumentList @("run", "dev") `
    -WorkingDirectory $Root `
    -RedirectStandardOutput $BackendLog `
    -RedirectStandardError $BackendErrorLog `
    -WindowStyle Hidden | Out-Null
} else {
  Write-Host "LocalMarket API already running on port 5000."
}

$backendReady = $false
for ($i = 0; $i -lt 30; $i++) {
  Start-Sleep -Seconds 1
  try {
    $health = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 2
    if ($health.ok -eq $true) {
      $backendReady = $true
      break
    }
  } catch {
  }
}

if (-not $backendReady) {
  Write-Host "Backend did not become ready. Check $BackendLog and $BackendErrorLog."
  exit 1
}

if (-not (Test-PortListening 8081)) {
  Write-Host "Starting Metro on port 8081..."
  Start-Process `
    -FilePath "npx.cmd" `
    -ArgumentList @("expo", "start", "--dev-client", "--localhost", "--port", "8081", "--clear") `
    -WorkingDirectory $Mobile `
    -RedirectStandardOutput $MetroLog `
    -RedirectStandardError $MetroErrorLog `
    -WindowStyle Hidden | Out-Null
} else {
  Write-Host "Metro already running on port 8081."
}

for ($i = 0; $i -lt 20; $i++) {
  if (Test-PortListening 8081) {
    break
  }
  Start-Sleep -Seconds 1
}

if (Test-Path $Adb) {
  & $Adb reverse tcp:8081 tcp:8081 | Out-Null
  & $Adb reverse tcp:5000 tcp:5000 | Out-Null
}

Write-Host "LocalMarket services ready."
