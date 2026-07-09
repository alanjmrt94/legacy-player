# CI / pruebas en navegador

**Repositorio:** https://github.com/alanjmrt94/legacy-player (público). El archivo [`.gitlab-ci.yml`](../.gitlab-ci.yml) define jobs reutilizables; en GitHub se pueden replicar con Actions o ejecutar los mismos comandos en local.

## Pipeline (`.gitlab-ci.yml`)

| Job | Cuándo corre | Descripción |
|-----|--------------|-------------|
| `test:unit` | Siempre | Tests Node + build + `npm run size` |
| `test:browser:playwright` | Siempre | Chromium headless (local/CI) |
| `test:browser:testem` | Siempre | Chrome + Firefox headless vía Testem |
| `test:browserstack` | Si `BROWSERSTACK_*` definidas | IE11, Chrome, Firefox en BrowserStack |
| `test:sauce` | Si `SAUCE_*` definidas | IE11, Chrome en Sauce Labs |

## Comandos locales

```bash
npm test                      # unit + playwright
npm run test:legacy           # solo Node (78+ tests)
npm run test:browser          # Playwright
npm run test:browser:testem   # Testem Chrome/Firefox
npm run test:browserstack     # requiere credenciales
npm run test:sauce            # requiere credenciales
```

## BrowserStack

1. Crear cuenta en [browserstack.com](https://www.browserstack.com/).
2. En **GitHub** → **Settings → Secrets and variables → Actions** (o GitLab → CI/CD → Variables):
   - `BROWSERSTACK_USERNAME`
   - `BROWSERSTACK_ACCESS_KEY` (masked)
3. Testem usa el launcher integrado `browserstack <browser>`.

Config: [test/testem-browserstack.json](../test/testem-browserstack.json)

## Sauce Labs

1. Crear cuenta en [saucelabs.com](https://saucelabs.com/).
2. Variables CI:
   - `SAUCE_USERNAME`
   - `SAUCE_ACCESS_KEY` (masked)
3. Testem launcher `sauce <browser>` (requiere conectividad a Sauce).

Config: [test/testem-sauce.json](../test/testem-sauce.json)

## Notas IE8 real

BrowserStack y Sauce permiten **IE11 en modo documento IE8** (F12). IE8 nativo requiere VM o dispositivo físico; los tests automatizados cubren API del núcleo en Node y regresiones en Chromium/Firefox/IE11.

## Referencias

- [PUBLISHING.md](./PUBLISHING.md) — repositorio GitHub
- [Testem BrowserStack](https://github.com/testem/testem#browserstack)
- [docs/BUNDLE-SIZE.md](./BUNDLE-SIZE.md)
