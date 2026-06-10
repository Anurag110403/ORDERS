$ErrorActionPreference = 'Continue'
$mongod = 'C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe'
$cfgPath = 'C:\Program Files\MongoDB\Server\8.3\mongod.cfg'
$log = 'C:\Program Files\MongoDB\Server\8.3\log\mongod.log'

Write-Output "Using mongod: $mongod"

New-Item -ItemType Directory -Path C:\data\db -Force | Out-Null
New-Item -ItemType Directory -Path (Split-Path $log) -Force | Out-Null

if (-not (Test-Path $cfgPath)) {
  $cfg = @"
systemLog:
  destination: file
  path: $log
  logAppend: true
storage:
  dbPath: C:\data\db
net:
  bindIp: 127.0.0.1
"@
  Set-Content -Path $cfgPath -Value $cfg -Encoding UTF8 -Force
  Write-Output "Wrote config to $cfgPath"
} else {
  Write-Output "Config exists: $cfgPath"
}

$installed = $false
try {
  Write-Output 'Attempting to install MongoDB as a Windows service (may require elevation)'
  & $mongod --config $cfgPath --install 2>&1 | ForEach-Object { Write-Output $_ }
  $installed = $true
} catch {
  Write-Output "Service install failed or not permitted: $_"
  $installed = $false
}

if ($installed) {
  Write-Output 'Starting MongoDB service'
  net start MongoDB 2>&1 | ForEach-Object { Write-Output $_ }
  Start-Sleep -Seconds 2
  Write-Output 'Service status:'
  Get-Service -Name MongoDB -ErrorAction SilentlyContinue | Select-Object Name, Status | ForEach-Object { Write-Output ($_ | Out-String) }
} else {
  Write-Output 'Launching mongod manually using config'
  $out = "$env:TEMP\\mongod_out.txt"
  $err = "$env:TEMP\\mongod_err.txt"
  if (Test-Path $out) { Remove-Item $out -Force }
  if (Test-Path $err) { Remove-Item $err -Force }
  $p = Start-Process -FilePath $mongod -ArgumentList "--config","$cfgPath" -RedirectStandardOutput $out -RedirectStandardError $err -PassThru
  Write-Output "mongod PID: $($p.Id)"
  Start-Sleep -Seconds 4
  try { Get-Process -Id $p.Id | Select-Object Id,Path | ForEach-Object { Write-Output ($_ | Out-String) } } catch { Write-Output "mongod process not found: $_" }
  Write-Output '--- mongod stdout tail ---'
  if (Test-Path $out) { Get-Content $out -Tail 80 | ForEach-Object { Write-Output $_ } } else { Write-Output 'no stdout log yet' }
  Write-Output '--- mongod stderr tail ---'
  if (Test-Path $err) { Get-Content $err -Tail 80 | ForEach-Object { Write-Output $_ } } else { Write-Output 'no stderr log yet' }
}

# Start backend server
$backendDir = 'E:\orders\\backend'
Write-Output "Starting backend in $backendDir"
$nodeProc = Start-Process -FilePath 'node' -ArgumentList 'server.js' -WorkingDirectory $backendDir -PassThru
Write-Output "Started backend node PID: $($nodeProc.Id)"
Start-Sleep -Seconds 5

# Run seed script
Push-Location $backendDir
Write-Output 'Running seed script (node seedProducts.js)'
try {
  & node seedProducts.js 2>&1 | ForEach-Object { Write-Output $_ }
} catch {
  Write-Output "Seed script error: $_"
}
Pop-Location

# Verify API
Write-Output 'Verifying /api/products'
try {
  $res = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:5000/api/products' -TimeoutSec 10
  Write-Output "StatusCode: $($res.StatusCode)"
  $content = $res.Content
  if ($content.Length -gt 2000) { $content = $content.Substring(0,2000) + '...[truncated]' }
  Write-Output $content
} catch {
  Write-Output "API request failed: $_"
}

Write-Output 'Script finished.'
