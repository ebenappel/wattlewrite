param([string]$Thumbprint, [switch]$CheckInputs)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
Push-Location $PSScriptRoot
$stage = $null
try {
    $apps = @(Import-Csv -LiteralPath apps.csv -Header App,Version,Path)
    if (($apps.App -join ',') -ne 'WattleWrite,Iris,FileWorks,CineVault') { throw 'Expected all four applications.' }
    $verified = @{}
    foreach ($line in Get-Content -LiteralPath inputs.sha256) {
        if ($line -notmatch '^([a-fA-F0-9]{64})  (build/[A-Za-z0-9./_-]+)$') { throw 'Invalid manifest.' }
        $hash = $Matches[1]; $rel = $Matches[2]
        if ($rel.Contains('..') -or (Get-FileHash -LiteralPath $rel).Hash -ne $hash) { throw "Invalid payload: $rel" }
        $verified[$rel] = $true
    }
    $inputs = @('build/wattle.ico')
    foreach ($a in $apps) {
        if ($a.Version -notmatch '^v?\d+(\.\d+)*$' -or $a.Path -notmatch '^[a-z]+(/[a-z]+)?$') { throw 'Invalid release details.' }
        $name = $a.App
        foreach ($f in @("$name.exe",'index.html','Dictionary-licence.txt','nspell-licence.txt','fflate-licence.txt')) { $inputs += "build/$name/$f" }
    }
    $inputs += 'build/Iris/IrisVoice.exe'
    foreach ($file in $inputs) { if (!$verified.ContainsKey($file)) { throw "Missing manifest entry: $file" } }
    if ($CheckInputs) { Write-Host "Verified $($inputs.Count) inputs. No signing performed."; return }
    if ($env:OS -ne 'Windows_NT') { throw 'Signing requires Windows and a trusted publisher certificate.' }
    if (Test-Path Signed) { throw 'Move the existing Signed folder before rebuilding.' }
    $certs = @(Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert | Where-Object {
        $_.HasPrivateKey -and $_.NotBefore -le (Get-Date) -and $_.NotAfter -gt (Get-Date) -and
        $_.Subject -ne $_.Issuer -and (!$Thumbprint -or $_.Thumbprint -eq $Thumbprint)
    })
    if ($certs.Count -ne 1) { throw 'Need one current publisher certificate in Current User > Personal. If several, supply -Thumbprint.' }
    $cert = $certs[0]
    if (!$cert.Verify()) { throw 'Publisher certificate chain did not verify.' }
    Write-Host "Publisher: $($cert.Subject)"
    $env:WATTLE_CERT_ID = $cert.Thumbprint
    $programs = [Environment]::GetFolderPath('ProgramFilesX86')
    $nsis = Join-Path $programs 'NSIS\makensis.exe'
    if (!(Test-Path $nsis)) { $nsis = (Get-Command makensis.exe).Source }
    $tool = Get-ChildItem "$programs\Windows Kits\10\bin\*\x64\signtool.exe" -ErrorAction SilentlyContinue |
        Sort-Object { [version]$_.Directory.Parent.Name } -Descending | Select-Object -First 1
    if ($tool) { $env:WATTLE_SIGNTOOL = $tool.FullName } else { $env:WATTLE_SIGNTOOL = (Get-Command signtool.exe).Source }
    $stage = (New-Item -ItemType Directory -Path ("staging-" + [guid]::NewGuid())).FullName
    Copy-Item package.nsi,Sign-File.ps1 -Destination $stage
    foreach ($file in $inputs) {
        $dest = Join-Path $stage $file
        New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
        Copy-Item -LiteralPath $file -Destination $dest
    }
    Push-Location $stage
    try {
        New-Item -ItemType Directory dist | Out-Null
        foreach ($file in $inputs) { if ($file.EndsWith('.exe')) { & .\Sign-File.ps1 $file } }
        foreach ($a in $apps) {
            $id = "$($a.App)-$($a.Version)"
            $flags = @('/V2','/DWATTLE_SIGN',"/DAPP=$($a.App)","/DVER=$($a.Version)","/DWEB=https://ebenappel.github.io/$($a.Path)/")
            if ($a.App -eq 'Iris') { $flags += '/DIRIS' }
            & $nsis @flags package.nsi
            if ($LASTEXITCODE -ne 0) { throw "Packaging or uninstaller signing failed: $id" }
            $exe = "dist\$id-Setup.exe"
            & .\Sign-File.ps1 $exe
            Compress-Archive -LiteralPath $exe -DestinationPath "dist\$id-Windows.zip"
        }
        $sums = Get-ChildItem dist -File | Sort-Object Name | ForEach-Object {
            (Get-FileHash -LiteralPath $_.FullName).Hash.ToLowerInvariant() + '  ' + $_.Name
        }
        if (@($sums).Count -ne 8) { throw 'Incomplete outputs.' }
        $sums | Set-Content dist\SHA256SUMS.txt -Encoding ascii
        $cert.Subject,$cert.Thumbprint | Set-Content dist\Publisher.txt -Encoding utf8
    } finally { Pop-Location }
    Move-Item -LiteralPath "$stage\dist" -Destination Signed
    Write-Host 'All four installers verified. See Signed for the EXEs, ZIPs and hashes.'
} finally {
    if ($stage -and (Test-Path -LiteralPath $stage)) { Remove-Item -LiteralPath $stage -Recurse -Force }
    Remove-Item Env:WATTLE_CERT_ID,Env:WATTLE_SIGNTOOL -ErrorAction SilentlyContinue
    Pop-Location
}
