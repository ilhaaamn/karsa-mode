# Run from PowerShell with Python, Git and Node.js on PATH.
[CmdletBinding()]
param([string]$Project = $HOME)

$ErrorActionPreference = 'Stop'
$Project = (Resolve-Path -LiteralPath $Project).ProviderPath
$base = Join-Path $Project '.karsa'
$bin = Join-Path $base 'bin'
$python = Join-Path $base 'venv\Scripts\python.exe'
$launcher = Join-Path $bin 'karsa.cmd'

Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    npm.cmd --prefix factory/dashboard ci
    if ($LASTEXITCODE) { throw 'Dashboard dependency installation failed.' }
    npm.cmd --prefix factory/dashboard run build
    if ($LASTEXITCODE) { throw 'Dashboard build failed.' }
    if (!(Test-Path -LiteralPath $python -PathType Leaf)) {
        $found = $false
        foreach ($name in 'python.exe', 'py.exe', 'python3.exe') {
            $options = @()
            if ($name -eq 'py.exe') { $options = @('-3') }
            foreach ($exe in (Get-Command $name -CommandType Application -ErrorAction SilentlyContinue)) {
                & $exe.Source @options -I -c 'import sys; sys.exit(sys.version_info < (3, 10))'
                if ($LASTEXITCODE -eq 0) {
                    $found = $true
                    break
                }
            }
            if ($found) { break }
        }
        if (!$found) { throw 'Install Python 3.10+ with python, py or python3 on PATH.' }
        & $exe.Source @options -m venv (Join-Path $base 'venv')
    } else {
        & $python -I -c 'import sys; sys.exit(sys.version_info < (3, 10))'
    }
    if ($LASTEXITCODE) { throw 'Factory requires a working Python 3.10+ virtual environment.' }
    & $python -m pip install -r factory/requirements.txt
    if ($LASTEXITCODE) { throw 'Factory dependency installation failed.' }
    & $python checks/install.py --project $Project --agent codex --factory orc
    if ($LASTEXITCODE) { throw 'Factory installation failed. PATH was not changed.' }
    & $launcher doctor
    if ($LASTEXITCODE) { throw 'Factory check failed. PATH was not changed.' }
} finally {
    Pop-Location
}

# Preserve variable references such as %USERPROFILE% and the registry value type.
$key = [Microsoft.Win32.Registry]::CurrentUser.CreateSubKey('Environment')
try {
    $old = $key.GetValue('Path', $null, 'DoNotExpandEnvironmentNames')
    if (([Environment]::ExpandEnvironmentVariables([string]$old) -split ';') -notcontains $bin) {
        $kind = if ($null -eq $old) { 'ExpandString' } else { $key.GetValueKind('Path') }
        $new = if ($old) { "$old;$bin" } else { $bin }
        $key.SetValue('Path', $new, $kind)
    }
} finally {
    $key.Dispose()
}
if (($env:Path -split ';') -notcontains $bin) {
    $env:Path += ";$bin"
}
if ((Get-Command karsa).Source -ne $launcher) {
    Write-Warning "Another command shadows Karsa. Use $launcher or check Get-Command karsa -All."
}
