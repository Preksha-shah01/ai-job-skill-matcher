$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$python = (Resolve-Path '../ml-service/.venv/Scripts/python.exe').Path
$service = Start-Process -WindowStyle Hidden -FilePath $python -WorkingDirectory '../ml-service' -ArgumentList '-m uvicorn main:app --port 8019' -PassThru
try {
  Start-Sleep -Seconds 3
  if ($service.HasExited) { throw 'Test matcher failed to start' }
  node --test test.js
  if ($LASTEXITCODE) { throw 'API tests failed' }
  if (Test-Path e2e.js) {
    node e2e.js
    if ($LASTEXITCODE) { throw 'Browser checks failed' }
  }
} finally {
  if (!$service.HasExited) { Stop-Process -Id $service.Id }
}
