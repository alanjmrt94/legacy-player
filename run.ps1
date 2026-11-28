# Compila, corre tests Node y sirve el repo en http://localhost:3000
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

npm run build:all
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npm run test:legacy
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npx serve . -l 3000 --no-port-switching
