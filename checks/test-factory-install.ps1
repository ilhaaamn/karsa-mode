$ErrorActionPreference = 'Stop'
$project = Join-Path $env:RUNNER_TEMP 'Factory test'
New-Item -ItemType Directory -Path $project | Out-Null
$env:KARSA_HOME = Join-Path $project '.karsa'
& ./checks/install-factory.ps1 -Project $project
Set-Location $project
$expected = Join-Path $project '.karsa\bin\karsa.cmd'
if ((Get-Command karsa).Source -ne $expected) { throw 'Wrong launcher' }
if (([Environment]::GetEnvironmentVariable('Path', 'User') -split ';') -notcontains (Split-Path $expected)) {
  throw 'Missing user PATH entry'
}
$gitBin = Split-Path (Get-Command git.exe | Select-Object -First 1).Source
$env:Path = "$(Split-Path $expected);$gitBin;$env:SystemRoot\System32"
$health = karsa doctor | ConvertFrom-Json
if (!$health.api -or !$health.dashboard -or $health.sqlite -ne 'ok') { throw 'Factory unhealthy' }
karsa task list
if ($LASTEXITCODE) { throw 'Task list failed' }
Set-Location $env:GITHUB_WORKSPACE
git switch -c factory-registration-test
if ($LASTEXITCODE) { throw "Could not create test branch" }
$env:KARSA_ENTRY = 'orc'
$response = & $expected run start --agent copilot --title 'PowerShell check' --plan
if ($LASTEXITCODE) { throw 'Registration failed' }
$task = $response | ConvertFrom-Json
if (!$task.id -or !$task.context -or $task.agent -ne 'copilot') { throw 'Invalid registration' }

$managed = & $expected run start --managed --agent copilot --title 'Fresh shell' --plan | ConvertFrom-Json
if ($LASTEXITCODE -or !$managed.id -or $managed.PSObject.Properties['context']) { throw 'Unsafe managed registration' }
Remove-Item Env:KARSA_ENTRY
$shell = (Get-Process -Id $PID).Path
$current = & $shell -NoProfile -NonInteractive -Command 'karsa run current' | ConvertFrom-Json
if ($LASTEXITCODE -or $current.id -ne $managed.id) { throw 'Fresh shell did not resolve the managed run' }
& $shell -NoProfile -NonInteractive -Command 'karsa stage start --skill clarify'
if ($LASTEXITCODE) { throw 'Fresh shell could not report progress' }
$recovered = karsa run resume $managed.id | ConvertFrom-Json
if ($LASTEXITCODE -or $recovered.stage -ne 'clarify') { throw 'Missing managed progress' }
