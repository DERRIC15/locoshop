$ports = @(5000, 8081, 8082)

foreach ($port in $ports) {
  $connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
  foreach ($connection in $connections) {
    if ($connection.OwningProcess -and $connection.OwningProcess -ne 0) {
      Stop-Process -Id $connection.OwningProcess -Force -ErrorAction SilentlyContinue
    }
  }
}

$projectRoot = "D:\projpitcrew\locoshop"
$processes = Get-CimInstance Win32_Process | Where-Object {
  $_.Name -match "node|npm|npx|cmd|java" -and
  ($_.CommandLine -like "*$projectRoot*" -or
   $_.CommandLine -like "*expo start*" -or
   $_.CommandLine -like "*expo run:android*" -or
   $_.CommandLine -like "*nodemon src/server.js*" -or
   $_.CommandLine -like "*mongodb-memory-server*" -or
   $_.CommandLine -like "*GradleDaemon*")
}

foreach ($process in $processes) {
  Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
}

Write-Host "LocalMarket servers stopped."
