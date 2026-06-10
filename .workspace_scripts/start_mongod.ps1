$log = 'E:\orders\\mongod.log'
$err = 'E:\orders\\mongod.err'
Write-Output "Logs: $log, $err"
$p = Start-Process -FilePath 'C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe' -ArgumentList '--dbpath','C:\data\db','--bind_ip','127.0.0.1' -RedirectStandardOutput $log -RedirectStandardError $err -PassThru
Start-Sleep -Seconds 2
Write-Output "PID: $($p.Id)"
try {
	Get-Process -Id $p.Id | Select-Object Id,Path
} catch {
	Write-Output "Process $($p.Id) not found after start. Check logs."
}
if (Test-Path $log) { Write-Output "---- log tail ----"; Get-Content $log -Tail 60 }
if (Test-Path $err) { Write-Output "---- err tail ----"; Get-Content $err -Tail 60 }
