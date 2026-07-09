#!/usr/bin/env bash
# Ejecuta tests, build y sirve el proyecto en http://localhost:3000
set -euo pipefail

npm run test:legacy
npm run build:all
npx serve . -l 3000
