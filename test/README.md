# `test/` — pruebas

| Entrada | Comando | Qué cubre |
|---------|---------|-----------|
| `legacy-utils-node-test.js` | `npm run test:legacy` | Utils, platform, config, polyfills (Node + `vm`) |
| `orsay-tech-node-test.js` | (incluido en `test:legacy`) | Orsay SEF mock, eventos 9/7, D-pad Maple |
| `browser/` + Playwright | `npm run test:browser` | QUnit en Chromium headless |
| `testem.json` | `npm run test:browser:testem` | Chrome/Firefox local (secundario) |
| `testem-browserstack.json` / `testem-sauce.json` | CI con secrets | IE11 / cloud |

Ver [docs/CI.md](../docs/CI.md).

```bash
npm run test:legacy
npm run test:browser   # si `playwright install` falla en el host, usa Chromium cacheado
npm test
```
