# CI / pruebas en navegador

Pipeline definido en [`.gitlab-ci.yml`](../.gitlab-ci.yml). URL del remoto: `package.json` → `repository.url`.

## Pipeline (`.gitlab-ci.yml`)

| Job | Cuándo corre | Descripción |
|-----|--------------|-------------|
| `test:unit` | Siempre | Tests Node + **build** + **`check:dist`** + `size` |
| `test:browser:playwright` | Siempre | Chromium headless (**runner primario**) |
| `test:browser:testem` | Siempre | Chrome + Firefox vía Testem 1.x (**secundario**, `allow_failure`) |
| `test:browserstack` | Si `BROWSERSTACK_*` definidas | IE11 / Chrome / Firefox en BrowserStack |
| `test:sauce` | Si `SAUCE_*` definidas | IE11 / Chrome en Sauce Labs |

BrowserStack y Sauce llevan `allow_failure: true` (flaky / cuota). Sin secrets el job **no se crea** (`rules: if`).

## Credenciales opcionales (GitLab / GitHub)

Los jobs `test:browserstack` y `test:sauce` solo se crean si existen las variables de entorno documentadas en [`.gitlab-ci.yml`](../.gitlab-ci.yml) (`rules: if`). Cargarlas como **masked** en CI/CD; **nunca** pegar valores en el repo ni en issues.

Sin esas variables el pipeline local (unit + Playwright) alcanza para PRs.

## Comandos locales

```bash
npm test                      # unit + playwright
npm run test:legacy           # Node (utils + Orsay/D-pad)
npm run build && npm run check:dist   # drift src/ vs dist/
npm run test:browser          # Playwright
npm run test:browser:testem   # Testem (opcional)
npm run test:browserstack     # requiere credenciales
npm run test:sauce            # requiere credenciales
```

## Tooling

- **Playwright ^1.65:** pruebas browser oficiales. `npm run test:browser` intenta `playwright install chromium` y, si el host no es soportado, usa Chromium cacheado.
- **Testem ~3.21:** matriz Chrome/Firefox secundaria (`allow_failure` en CI). Engines: Node 20.19+ / 22.12+ / 24+ / **26+** (Node 25 queda fuera a propósito).
- **uglify-js 3.x:** minify con `--ie` (quirks IE; reemplaza `--ie8` de la 2.x).
- **Node:** `package.json` → `engines` alineado a Testem/Playwright actuales.

## Artefactos `dist/`

Ver [DIST.md](./DIST.md) — `dist/` versionado + `npm run check:dist`.

## Notas IE8 real

BrowserStack/Sauce: **IE11 en modo documento IE8**. IE8 nativo sigue siendo validación manual (hardware pendiente).

## Referencias

- [DIST.md](./DIST.md)
- [PUBLISHING.md](./PUBLISHING.md)
- [BUNDLE-SIZE.md](./BUNDLE-SIZE.md)
