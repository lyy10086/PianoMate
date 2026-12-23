$ErrorActionPreference = 'Stop'
$remote = 'https://github.com/lyy10086/PianoMate.git'
function Invoke-PagesGit {
    & git @args
    if ($LASTEXITCODE -ne 0) { throw 'Git failed. Check GitHub sign-in and write access.' }
}
Push-Location $PSScriptRoot
try {
    npm.cmd run lint
    if ($LASTEXITCODE) { throw 'Lint failed' }
    npm.cmd run build
    if ($LASTEXITCODE) { throw 'Build failed' }
    $dir = Join-Path ([IO.Path]::GetTempPath()) ('PianoMatePages-' + [guid]::NewGuid())
    New-Item -ItemType Directory -Path $dir | Out-Null
    Copy-Item dist/* -Destination $dir -Recurse
    Set-Location $dir
    New-Item .nojekyll -ItemType File -Force | Out-Null
    Invoke-PagesGit init -b gh-pages -q
    Invoke-PagesGit remote add origin $remote
    $existing = Invoke-PagesGit ls-remote origin refs/heads/gh-pages
    if ($existing) {
        Invoke-PagesGit fetch origin gh-pages
        Invoke-PagesGit reset --soft FETCH_HEAD
    }
    Invoke-PagesGit add -A
    git diff --cached --quiet
    if ($LASTEXITCODE -eq 1) {
        Invoke-PagesGit commit -m 'Publish PianoMate static build'
        Invoke-PagesGit push origin HEAD:refs/heads/gh-pages
    }
    Write-Host 'Select gh-pages / (root) in https://github.com/lyy10086/PianoMate/settings/pages'
} finally {
    Pop-Location
}
