param([switch]$Dev)
& (Join-Path $PSScriptRoot 'run-estimating-tool.ps1') -Dev:$Dev
exit $LASTEXITCODE
