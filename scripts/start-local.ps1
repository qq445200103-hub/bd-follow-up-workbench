$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$url = "http://localhost:3000"
$pidFile = Join-Path $projectRoot ".data\xiaowu-bd-dev.pid"
Set-Location -LiteralPath $projectRoot

if (-not (Get-Command node.exe -ErrorAction SilentlyContinue) -or -not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
  Write-Host "[错误] 未找到 Node.js 或 npm，请先安装项目要求的 Node.js。" -ForegroundColor Red
  exit 10
}
if (-not (Test-Path -LiteralPath (Join-Path $projectRoot "node_modules\next\package.json"))) {
  Write-Host "[错误] 项目依赖不存在。请在项目目录手工执行一次 npm ci，本脚本不会自动重复安装。" -ForegroundColor Red
  exit 11
}
if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) {
  Write-Host "[错误] 端口 3000 已被占用。请先关闭占用程序，或检查是否已经启动了小吴 BD 工作台。" -ForegroundColor Red
  exit 20
}

& npm.cmd run db:migrate
if ($LASTEXITCODE -ne 0) {
  Write-Host "[错误] 本地数据库迁移失败，请查看上方日志。" -ForegroundColor Red
  exit 12
}

New-Item -ItemType Directory -Path (Split-Path -Parent $pidFile) -Force | Out-Null
$server = Start-Process -FilePath "npm.cmd" -ArgumentList @("run", "dev", "--", "--hostname", "127.0.0.1", "--port", "3000") -WorkingDirectory $projectRoot -PassThru -NoNewWindow
Set-Content -LiteralPath $pidFile -Value $server.Id -Encoding ascii

try {
  $ready = $false
  for ($attempt = 0; $attempt -lt 90; $attempt++) {
    if ($server.HasExited) {
      Write-Host "[错误] 开发服务启动后意外退出，请查看上方日志。" -ForegroundColor Red
      exit 13
    }
    try {
      $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2
      if ($response.StatusCode -eq 200) { $ready = $true; break }
    } catch {}
    Start-Sleep -Seconds 1
  }
  if (-not $ready) {
    & taskkill.exe /PID $server.Id /T /F | Out-Null
    Write-Host "[错误] 等待 90 秒后首页仍不可访问，服务已停止。" -ForegroundColor Red
    exit 14
  }
  Start-Process $url
  Write-Host "[小吴 BD] 已启动：$url" -ForegroundColor Green
  Write-Host "请保持此窗口开启。需要结束时双击“关闭小吴BD.bat”。" -ForegroundColor DarkGray
  $server.WaitForExit()
  Write-Host "[小吴 BD] 服务已停止。" -ForegroundColor Yellow
} finally {
  if (Test-Path -LiteralPath $pidFile) {
    $savedPid = (Get-Content -LiteralPath $pidFile -Raw).Trim()
    if ($savedPid -eq [string]$server.Id) { Remove-Item -LiteralPath $pidFile -Force }
  }
}
