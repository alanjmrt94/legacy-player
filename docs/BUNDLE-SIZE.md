# Tamaño del bundle Legacy Player

Medición local (junio 2026). Ejecutar:

```bash
npm run build:all
npm run size
```

## Bundles

| Archivo | Uso |
|---------|-----|
| `dist/legacy-player.min.js` | Completo: todas las techs + UI + i18n + ajustes |
| `dist/legacy-player.minimal.min.js` | **Ultra-minimal**: solo native + núcleo (~menor gzip) |
| `dist/techs/*.js` | Carga bajo demanda con `memory.splitTechBundles: true` |

## Resultados de referencia (v0.7.0)

| Archivo | Bytes | gzip |
|---------|------:|-----:|
| `dist/legacy-player.min.js` | 75 281 | **16 584** |
| `dist/legacy-player.minimal.min.js` | 32 690 | **8 985** |
| `src/css/legacy-player.css` | 6 794 | — |

El bundle **minimal** pesa ~**46 %** menos gzipped que el full (solo native + núcleo).

## Lazy-load

| API | Cuándo se carga |
|-----|-----------------|
| YouTube iframe API | Primera fuente YouTube |
| Vimeo Player API | Primera fuente Vimeo |
| Dailymotion `api.dmcdn.net` | Primera fuente Dailymotion |
| hls.js | Primera fuente `.m3u8` sin soporte nativo |
| Tech script (`dist/techs/`) | Perfil `minimal` + `splitTechBundles: true` |

## Comparativa con `old/player2/` (Video.js 6)

| Componente | Notas |
|------------|-------|
| `old/player2` + polyfills IE8 | > 500 KB sin gzip |
| Legacy Player `minimal` (full bundle) | Un JS; APIs externas lazy |
| Legacy Player `minimal.min.js` | Solo native; ideal embed TV/WebView |

## Meta v1.0.0

Peso **< 80 KB gzipped** (perfil minimal full bundle, sin cargar YouTube).  
Ultra-minimal debe ser claramente menor — medir con `npm run size`.
