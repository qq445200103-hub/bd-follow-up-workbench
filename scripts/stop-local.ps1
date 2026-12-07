$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$pidFile = Join-Path $projectRoot ".data\xiaowu-bd-dev.pid"

if (-not (Test-Path -LiteralPath $pidFile)) {
  Write-Host "[提示] 没有找到本项目的运行记录，服务可能尚未启动。" -ForegroundColor Yellow
  exit 30
}
$savedPid = (Get-Content -LiteralPath $pidFile -Raw).Trim()
$processId = 0
if (-not [int]::TryParse($savedPid, [ref]$processId)) {
  Write-Host "[错误] 本项目的进程记录无效，未结束任何进程。" -ForegroundColor Red
  exit 31
}
$process = Get-CimInstance Win32_Process -Filter "ProcessId = $processId" -ErrorAction SilentlyContinue
if (-not $process) {
  Remove-Item -LiteralPath $pidFile -Force
  Write-Host "[提示] 记录的进程已经结束，已清理旧记录。" -ForegroundColor Yellow
  exit 32
}
if ($process.CommandLine -notmatch "npm\.cmd" -or $process.CommandLine -notmatch "run\s+dev" -or $process.CommandLine -notmatch "--port\s+3000") {
  Write-Host "[安全停止] 记录的进程与小吴 BD 启动命令不匹配，未结束任何进程。" -ForegroundColor Red
  exit 33
}

& taskkill.exe /PID $processId /T /F | Out-Host
if ($LASTEXITCODE -ne 0) {
  Write-Host "[错误] 无法关闭本项目进程，请查看上方日志。" -ForegroundColor Red
  exit 34
}
Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
Write-Host "[小吴 BD] 已关闭本项目的本地服务。" -ForegroundColor Green
