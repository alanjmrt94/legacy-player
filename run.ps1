# Compila, ejecuta tests y sirve el proyecto en http://localhost:3000
$ErrorActionPreference = "Stop"

npm run build:all
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npm run test:legacy
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npx serve . -l 3000
