param([switch]$NoBrowser, [switch]$Rebuild)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
if ($env:JAVA_HOME) { $env:Path="$env:JAVA_HOME\bin;$env:Path" }
if ($env:PG_BIN) { $env:Path="$env:PG_BIN;$env:Path" }
$java=(Get-Command java.exe -ErrorAction Stop).Source
$jar=Join-Path $PSScriptRoot 'target\notera-1.0.0.jar'
if ($Rebuild -or !(Test-Path -LiteralPath $jar)) {
    $maven=(Get-Command mvn.cmd -ErrorAction SilentlyContinue).Source
    if (!$maven) {
        $maven=Get-ChildItem "$HOME\.m2\wrapper\dists" -Filter mvn.cmd -Recurse -ErrorAction SilentlyContinue |
            Select-Object -First 1 -ExpandProperty FullName
    }
    if (!$maven) { throw 'Install Maven 3.9 or use the bundle with the prebuilt JAR.' }
    & $maven -B -ntp package
    if ($LASTEXITCODE) { throw 'Build failed.' }
}
$started=$false
$env:BIND_ADDRESS='127.0.0.1'
if (!$env:PORT) { $env:PORT='8087' }
if (!$env:DB_URL) {
    $pg=(Get-Command pg_ctl.exe -ErrorAction Stop).Source
    $init=(Get-Command initdb.exe -ErrorAction Stop).Source
    $dir=Join-Path $PSScriptRoot '.local'
    $cluster=Join-Path $dir 'pgdata'
    $secret=Join-Path $dir 'db-password'
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    if (!(Test-Path $cluster)) {
        $bytes=New-Object byte[] 36
        $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create()
        $rng.GetBytes($bytes)
        $rng.Dispose()
        [System.IO.File]::WriteAllText($secret,[Convert]::ToBase64String($bytes))
        & $init -D $cluster -U notera --encoding=UTF8 --locale=C --auth=scram-sha-256 --pwfile=$secret
        if ($LASTEXITCODE) { throw 'Cannot initialise the local PostgreSQL cluster.' }
    }
    $env:DB_PASSWORD=[System.IO.File]::ReadAllText($secret)
    $env:DB_USER='notera'
    $env:DB_URL='jdbc:postgresql://127.0.0.1:55437/postgres'
    & $pg -D $cluster -l "$dir\postgres.log" -o '-h 127.0.0.1 -p 55437 -c max_connections=20 -c shared_buffers=32MB' -w start
    if ($LASTEXITCODE) { throw 'PostgreSQL could not start. Check .local\postgres.log and port 55437.' }
    $started=$true
}
$server=$null
try {
    $url="http://127.0.0.1:$env:PORT/"
    $server=Start-Process -FilePath $java -ArgumentList @('-jar','target/notera-1.0.0.jar') -PassThru -WindowStyle Hidden -RedirectStandardOutput "$PSScriptRoot\target\notera.log" -RedirectStandardError "$PSScriptRoot\target\notera-error.log"
    $up=$false
    for ($n=0;$n -lt 90;$n++) {
        if ($server.HasExited) { throw 'Spring Boot stopped. See target\notera.log.' }
        try {
            $session=Invoke-RestMethod -Uri ($url+'api/session') -TimeoutSec 2
            if ($session.token) { $up=$true; break }
        } catch { Start-Sleep -Milliseconds 600 }
    }
    if (!$up) { throw 'Notera could not start. Check target\notera.log.' }
    Write-Host "Notera is ready at $url"
    if (!$NoBrowser) { Start-Process $url }
    Read-Host 'Press Enter to stop Notera' | Out-Null
} finally {
    if ($server -and !$server.HasExited) { Stop-Process -Id $server.Id; $server.WaitForExit() }
    if ($started) { & $pg -D $cluster -m fast -w stop }
}
