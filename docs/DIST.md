# Política de `dist/` (artefactos versionados)

Artefactos regenerables que el consumidor necesita **sí se versionan** (Samsung TV / WebView a menudo no tiene Node/npm).

## Qué se versiona

| Ruta | Motivo |
|------|--------|
| `dist/legacy-player.js` (+ `.min.js`) | Bundle full para demos y widget |
| `dist/legacy-player.minimal.js` (+ `.min.js`) | Bundle liviano |
| `dist/techs/*.js` | Techs sueltos si `splitTechBundles` |
| `dist/icon_base.png`, `dist/icons/*.png` | Iconos / launcher Samsung |

## Qué no se versiona

| Ruta | Motivo |
|------|--------|
| `dist/widgets/` | Regenerado con `npm run widget` (`.gitignore`) |
| `emulator/*.zip`, `*.tar.gz` | SDK ~1 GB; solo `emulator/README.md` + `.gitkeep` |
| `emulator/sdk-4.1/` | Extracción local del OVA/SDK |
| `node_modules/` | Dependencias |

Ver también [`dist/README.md`](../dist/README.md), [`emulator/README.md`](../emulator/README.md), [`platforms/samsung/README.md`](../platforms/samsung/README.md).


## Flujo (rebuild + `git diff --exit-code`)

```bash
npm run build          # regenera dist/ desde src/
npm run check:dist     # falla si el rebuild cambió archivos versionados sin commit
```

En CI (`test:unit`): `build` → `check:dist` → el job falla si hay drift `src/` vs `dist/`.

## Iconos

Fuente: `dist/icon_base.png`. Regenerar faltantes: `npm run icons` (o `icons:force`). Ver [ICONS.md](./ICONS.md).
