$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Mobile = Join-Path $Root "mobile"
$Logs = Join-Path $Root "logs"
$BackendLog = Join-Path $Logs "backend.log"
$BackendErrorLog = Join-Path $Logs "backend-error.log"
$AndroidSdk = "C:\Users\dider\AppData\Local\Android\Sdk"
$AndroidStudioJbr = "C:\Program Files\Android\Android Studio\jbr"
$GradleUserHome = Join-Path $Mobile ".gradle-user-home"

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

Write-Host "Starting LocalMarket services..."
& (Join-Path $Root "ensure-localmarket-services.ps1")
Write-Host "Backend logs: $BackendLog and $BackendErrorLog"
Write-Host "Starting LocalMarket Android app in this terminal..."
Write-Host "Press Ctrl+C here to stop the Android run. Run .\stop-localmarket.cmd to stop backend too."

Set-Location $Mobile
npm.cmd run run:android
