# Tobbyo Academy on this computer (Windows). Double-click start.cmd, or run:  powershell -ExecutionPolicy Bypass -File scripts\start.ps1
# Checks Node.js, installs the packages the first time (and when package.json changes), then starts the development
# server and opens the browser. Ctrl+C (or closing the window) stops it.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)

function Fail([string]$msg) { Write-Host ""; Write-Host $msg -ForegroundColor Red; Write-Host ""; Read-Host "Press Enter to close"; exit 1 }

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { Fail "Node.js was not found. Install the LTS version (22.18 or newer) from https://nodejs.org/ or with:  winget install OpenJS.NodeJS.LTS  and open this window again." }
$v = (& node -p "process.versions.node").Trim()
$p = $v.Split('.') | ForEach-Object { [int]$_ }
if ($p[0] -lt 22 -or ($p[0] -eq 22 -and $p[1] -lt 18)) { Fail "Node.js $v is too old: 22.18 or newer is needed. Update it from https://nodejs.org/ (LTS) or with:  winget upgrade OpenJS.NodeJS.LTS" }

$stamp = '.dev\installed.txt'
$want = (Get-FileHash package.json -Algorithm SHA256).Hash
$have = if (Test-Path $stamp) { (Get-Content $stamp -Raw).Trim() } else { '' }
if (-not (Test-Path node_modules) -or $have -ne $want) {
  Write-Host "[academy] installing packages (only the first time)..."
  & npm install --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { Fail "Installing the packages failed (see the messages above)." }
  New-Item -ItemType Directory -Force .dev | Out-Null
  Set-Content -Path $stamp -Value $want -NoNewline
}

& npm run dev
