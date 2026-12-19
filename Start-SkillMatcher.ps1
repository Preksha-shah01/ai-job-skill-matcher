$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
$matcher = $null
try {
  $python = (Resolve-Path 'ml-service/.venv/Scripts/python.exe').Path
  npm.cmd --prefix client run build
  if ($LASTEXITCODE) { throw 'Build failed' }
  $matcher = Start-Process -FilePath $python -WindowStyle Hidden -WorkingDirectory "$PSScriptRoot/ml-service" -ArgumentList '-m uvicorn main:app --port 8000' -PassThru
  Start-Sleep -Seconds 3
  if ($matcher.HasExited) { throw 'Could not start FastAPI on port 8000.' }
  Invoke-RestMethod http://127.0.0.1:8000/health | Out-Null
  Set-Location server
  node --env-file-if-exists=.env dev.js
} finally {
  if ($matcher -and !$matcher.HasExited) { Stop-Process -Id $matcher.Id }
  Pop-Location
}
