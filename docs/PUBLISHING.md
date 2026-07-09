# Publicación y repositorio

## Repositorio público (GitHub)

| | |
|--|--|
| **URL** | https://github.com/alanjmrt94/legacy-player |
| **Visibilidad** | Público |
| **Rama principal** | `main` |
| **Licencia** | [MIT](../LICENSE) |

## Clonar

```bash
git clone https://github.com/alanjmrt94/legacy-player.git
cd legacy-player
npm install
npm run build:all
npm start
```

## Remoto git (mantenedor)

```bash
git remote add origin https://github.com/alanjmrt94/legacy-player.git
git push -u origin main
```

Si `origin` ya existe con otra URL:

```bash
git remote set-url origin https://github.com/alanjmrt94/legacy-player.git
git push -u origin main
```

## Distribución del player

Legacy Player **no se consume como paquete npm publicado** en el registry (por ahora). Formas de uso:

| Método | Cuándo |
|--------|--------|
| **Clonar el repo** | Desarrollo, Samsung TV en LAN, despliegue propio |
| **Copiar `dist/`** | Widget, servidor estático, WebView embebido |
| **GitHub Releases** (futuro) | ZIP con `dist/` + CSS para quien no use Node |

Archivos listos para producción:

- `dist/legacy-player.min.js` — bundle completo
- `dist/legacy-player.minimal.min.js` — solo native + núcleo
- `src/css/legacy-player.css`
- `favicon.ico`, `dist/icons/`

## npm (`package.json`)

El `package.json` describe el proyecto y scripts de build/test. Los metadatos apuntan al repositorio GitHub:

- `repository`, `homepage`, `bugs`
- `main` → `dist/legacy-player.min.js` (referencia para herramientas)

Instalar dependencias de desarrollo:

```bash
npm install
```

No ejecutar `npm publish` salvo que se decida publicar en npmjs.com (requiere nombre disponible y checklist de `files`).

## CI

El pipeline está en [`.gitlab-ci.yml`](../.gitlab-ci.yml) (portable a GitLab CI). El repositorio canonical es **GitHub**; para CI en GitHub Actions, adaptar los mismos jobs (`npm test`, `npm run build:all`). Ver [CI.md](./CI.md).

## Issues y contribuciones

- Reportes: https://github.com/alanjmrt94/legacy-player/issues
- Plan de trabajo: [PLAN-DESARROLLO.md](./PLAN-DESARROLLO.md)

## Demo en línea (opcional)

Se puede publicar la carpeta raíz con **GitHub Pages** (`Settings → Pages → branch main / root`). La demo principal es `index.html` (`?profile=auto`).

Limitaciones en Pages: sin Flash en IE8 remoto; YouTube/Vimeo sujetos a CORS/iframe del hosting.
