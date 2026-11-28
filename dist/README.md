# `dist/` — artefactos de build

Bundles e iconos listos para TV/WebView **sin Node**. Política completa: [docs/DIST.md](../docs/DIST.md).

## Se versiona

- `legacy-player.js` / `.min.js` / `.minimal.*`
- `techs/*.js`
- `icon_base.png`, `icons/*.png`

Tras cambiar `src/`:

```bash
npm run build
npm run check:dist   # CI exige parity con lo commiteado
```

## No se versiona

- `widgets/` — salida de `npm run widget` (`.gitignore`)

Fuente del player: `src/`. Widget: `platforms/samsung/`. Playground: [`site/`](../site/).
