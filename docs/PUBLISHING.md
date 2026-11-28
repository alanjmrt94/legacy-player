# Publicación y repositorio

## Repositorio

| | |
|--|--|
| **Remoto** | Ver `package.json` → `repository.url` / `homepage` |
| **Rama principal** | `main` |
| **Licencia** | [MIT](../LICENSE) |

## Clonar

```bash
git clone <repository-url>
cd legacy-player
npm install
npm run build:all
npm start
```

## Remoto git (mantenedor)

```bash
git remote add origin <repository-url>
git push -u origin main
```

Si `origin` ya existe:

```bash
git remote set-url origin <repository-url>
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
- `site/favicon.ico`, `dist/icons/`

## npm (`package.json`)

El `package.json` describe el proyecto y scripts de build/test:

- `repository`, `homepage`, `bugs`
- `main` → `dist/legacy-player.min.js`

```bash
npm install
```

No ejecutar `npm publish` salvo decisión explícita (nombre disponible + checklist de `files`).

## CI

Pipeline en [`.gitlab-ci.yml`](../.gitlab-ci.yml). Ver [CI.md](./CI.md). No versionar secretos ni archivos `.env`.

## Issues y contribuciones

- Issues: URL en `package.json` → `bugs.url`
- Plan de trabajo: [PLAN-DESARROLLO.md](./PLAN-DESARROLLO.md)

## Demo en línea (opcional)

Se puede publicar la carpeta raíz con **GitHub Pages** (branch `main` / root). Demo: `index.html` (`?profile=auto`).

Limitaciones en Pages: sin Flash en IE8 remoto; YouTube/Vimeo sujetos a CORS/iframe del hosting.
