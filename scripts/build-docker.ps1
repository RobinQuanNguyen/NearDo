param([string]$VersionTag = ([DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss')))
$ErrorActionPreference = 'Stop'
if ($VersionTag -notmatch '^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,127}$') { throw 'Invalid Docker version tag.' }
$root = Split-Path $PSScriptRoot -Parent
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw 'Install Docker Desktop with WSL2 and start its Linux engine.' }
$os = & docker info --format '{{.OSType}}'
if ($LASTEXITCODE -ne 0 -or $os -ne 'linux') { throw 'Start Docker Desktop in Linux-container mode.' }
# BuildKit passes this process variable without exposing it in the command line.
if ([string]::IsNullOrWhiteSpace($env:VITE_GEOAPIFY_API_KEY)) { throw 'Set the browser-visible VITE_GEOAPIFY_API_KEY privately in this terminal before building.' }
Push-Location $root
try {
    & docker build --platform linux/amd64 --secret id=geoapify,env=VITE_GEOAPIFY_API_KEY --tag neardo:local --tag "neardo:$VersionTag" .
    if ($LASTEXITCODE -ne 0) { throw 'Docker build failed.' }
    & docker image inspect "neardo:$VersionTag" --format 'Image={{.Id}} Architecture={{.Os}}/{{.Architecture}} SizeBytes={{.Size}} User={{.Config.User}}'
    if ($LASTEXITCODE -ne 0) { throw 'Image inspection failed.' }
    Write-Output "Built neardo:$VersionTag locally. No registry push or Azure changes performed."
} finally { Pop-Location }
