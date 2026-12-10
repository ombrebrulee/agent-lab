param(
  [string]$Theme = 'original',
  [string]$Hash = '',
  [int]$Size = 700,
  [string]$Params = '',
  [string]$Out = "$PSScriptRoot\..\out.png"
)

# Renders art/index.html headless in Edge and saves a screenshot.
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$page = ([uri](Resolve-Path "$PSScriptRoot\..\art\index.html").Path).AbsoluteUri
$query = "theme=$Theme&size=$Size"
if ($Hash) { $query += "&hash=$Hash" }
if ($Params) { $query += '&params=' + [uri]::EscapeDataString($Params) }

$profile = Join-Path $env:TEMP "agent-lab-edge-$PID"
$outFull = [IO.Path]::GetFullPath($Out)
Start-Process $edge -Wait -WindowStyle Hidden -ArgumentList @(
  '--headless=new', '--disable-gpu', '--no-first-run', "--user-data-dir=$profile",
  '--allow-file-access-from-files', "--window-size=$($Size + 20),$($Size + 120)",
  '--virtual-time-budget=60000', "--screenshot=$outFull", "$page`?$query"
)
Remove-Item $profile -Recurse -Force -ErrorAction SilentlyContinue
$outFull
