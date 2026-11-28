# `scripts/` — build, widget y emulador

| Script | npm / uso | Rol |
|--------|-----------|-----|
| `build.js` | `npm run build` | Bundles `dist/` |
| `check-dist-fresh.js` | `npm run check:dist` | Drift `src/` vs `dist/` versionado |
| `check-ie8-syntax.js` | (manual) | Sintaxis ES5 / IE8 |
| `download-polyfills.js` | `npm run vendor:polyfills` | Vendor de polyfills |
| `generate-icons.js` | `npm run icons` | Favicon + launcher Samsung |
| `open-browser.js` | vía `npm start` | Abre la demo en el navegador |
| `package-samsung-widget.js` | `npm run widget` | `dist/widgets/{orsay,tizen}` |
| `serve-orsay-media.js` | `npm run emulator:media` | HTTP Range :3080 para Orsay |
| `install-samsung-emulator.sh` | `npm run emulator:install` | VBox + extrae SDK a `emulator/sdk-4.1/` |
| `setup-samsung-emulator.sh` | `npm run emulator:setup` | Importa/configura la VM |
| `run-samsung-emulator.sh` | `npm run emulator:run` | Sync app + media + arranca VM |
| `sync-samsung-emulator-app.sh` | (vía run/setup) | Copia widget → Apps/LegacyPlayer |

Rutas del SDK: **`emulator/sdk-4.1/`** (no `tools/`). Fuente del widget: **`platforms/samsung/`**.
