param([Parameter(Mandatory=$true)][string]$File)
$ErrorActionPreference = 'Stop'
$target = (Resolve-Path -LiteralPath $File).Path
$id = $env:WATTLE_CERT_ID
if ($id -notmatch '^[0-9A-Fa-f]{40}$' -or !$env:WATTLE_SIGNTOOL) { throw 'Run Sign-Suite.ps1 first.' }
& $env:WATTLE_SIGNTOOL sign /s My /sha1 $id /fd SHA256 /tr http://timestamp.digicert.com /td SHA256 $target
if ($LASTEXITCODE -ne 0) { throw "Signing or timestamping failed: $File" }
& $env:WATTLE_SIGNTOOL verify /pa /all /tw $target
if ($LASTEXITCODE -ne 0) { throw "Signature verification failed: $File" }
$sig = Get-AuthenticodeSignature -LiteralPath $target
if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Thumbprint -ne $id -or !$sig.TimeStamperCertificate) {
    throw "Wrong publisher, missing timestamp or invalid signature: $File"
}
