param([switch]$Dev)
$ErrorActionPreference = 'Stop'
$workspaceRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $workspaceRoot
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCommand) { throw 'Install Node.js 22 or newer, then reopen PowerShell.' }
$packageManager = Get-Command pnpm.cmd -ErrorAction SilentlyContinue
if (-not $packageManager) { $packageManager = Get-Command npm.cmd -ErrorAction SilentlyContinue }
if (-not $packageManager) {
    $bundledPnpm = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\fallback\pnpm.cmd'
    if (Test-Path -LiteralPath $bundledPnpm) { $packageManager = Get-Command $bundledPnpm }
}
if (-not (Test-Path -LiteralPath 'node_modules/express')) {
    if (-not $packageManager) { throw 'Install npm or pnpm and run install in this folder.' }
    & $packageManager.Source install
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
if ($Dev) {
    & $nodeCommand.Source server/index.js --dev
} else {
    & $nodeCommand.Source scripts/build.mjs
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & $nodeCommand.Source server/index.js
}
exit $LASTEXITCODE
