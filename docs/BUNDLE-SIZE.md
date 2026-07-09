# Tamaño del bundle Legacy Player

Medición local. Ejecutar:

```bash
npm run build:all
npm run size
```

## Bundles (v1.0.0)

| Archivo | Bytes (min) | gzip |
|---------|------------:|-----:|
| `dist/legacy-player.min.js` | 98 248 | **23 743** |
| `dist/legacy-player.minimal.min.js` | 49 643 | **14 076** |
| `src/css/legacy-player.css` | 8 640 | ~2 400 |

El bundle **minimal** pesa ~**39 %** menos gzipped que el full (solo `native` + núcleo).

## Lazy-load

| API / script | Cuándo se carga |
|--------------|-----------------|
| YouTube iframe API | Primera fuente YouTube |
| Vimeo Player API | Primera fuente Vimeo |
| Dailymotion `api.dmcdn.net` | Primera fuente Dailymotion |
| hls.js | Primera fuente `.m3u8` sin soporte nativo |
| `dist/techs/*.js` | `memory.splitTechBundles: true` |
| Polyfills IE8 (`vendor/`) | Perfil `ie8` / `samsung-orsay` vía `LegacyPolyfills` |

## Comparativa con Video.js 6 (`player2/` deprecado)

Medición de referencia (julio 2026, unpkg `video.js@6.13.0`):

| Componente | Bytes (min) | gzip | Notas |
|----------|------------:|-----:|-------|
| **Video.js 6.13** (`video.min.js`) | 206 149 | **54 469** | Solo núcleo Video.js |
| **Legacy Player full** | 98 248 | **23 743** | Todas las techs + UI + i18n |
| **Legacy Player minimal** | 49 643 | **14 076** | Solo native + núcleo |

### Prototipo `player2/` (histórico, eliminado v0.9.0)

El stack típico incluía:

| Pieza | Tamaño aprox. (sin gzip) |
|-------|-------------------------|
| Video.js 6.13 | ~206 KB |
| videojs-youtube / plugins | ~30–50 KB |
| jQuery 1.11 | ~94 KB |
| es5-shim + es6-shim + html5shiv | ~80 KB |
| **Total estimado** | **> 500 KB** |

Legacy Player evita jQuery y carga polyfills **solo** en perfiles IE8/Orsay.

### Ratio gzip (núcleo vs núcleo)

| Comparación | Legacy Player full | Video.js 6 solo |
|-------------|-------------------:|----------------:|
| gzip | 23 743 B | 54 469 B |
| **Legacy es ~2,4× más liviano** que Video.js core | | |

Con UI propia, techs YouTube/Vimeo/Dailymotion/HLS y i18n incluidos, el bundle full sigue siendo **menor** que Video.js aislado.

## Meta v1.0.0

- Peso **< 80 KB gzipped** (perfil minimal **full** bundle, sin cargar YouTube) — **cumplido** (23 KB)
- Ultra-minimal **< 15 KB gzip** — **cumplido** (~13 KB)

## Referencias

- [docs/DEPRECATED.md](./DEPRECATED.md) — fin de `player2/`
- `npm run size` en [package.json](../package.json)
