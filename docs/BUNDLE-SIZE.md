# Tamaño del bundle Legacy Player

Medición local (junio 2026). Ejecutar:

```bash
npm run build:all
npm run size
```

## Resultados de referencia

| Archivo | Bytes | gzip (aprox.) |
|---------|------:|--------------:|
| `dist/legacy-player.js` | ver `npm run size` | ~ |
| `dist/legacy-player.min.js` | ver `npm run size` | ~ |
| `src/css/legacy-player.css` | ver `npm run size` | ~ |

## Comparativa con `old/player2/` (Video.js 6)

| Componente | Notas |
|------------|-------|
| `old/player2` + polyfills IE8 | ~15 scripts siempre cargados; > 500 KB sin gzip |
| Legacy Player `minimal` | Un solo `legacy-player.min.js`; APIs externas (YouTube, Vimeo, HLS) **lazy-load** |
| Perfil `ultra-minimal` | Solo tech `native`; sin UI custom ni CSS obligatorio en embed |

## Lazy-load (Fase 4)

Las APIs externas **no** se cargan al arrancar:

| API | Cuándo se carga |
|-----|-----------------|
| YouTube iframe API | Primera fuente YouTube |
| Vimeo Player API | Primera fuente Vimeo |
| hls.js | Primera fuente `.m3u8` sin soporte nativo |
| Polyfills IE8 | Solo perfil `ie8` en IE real |
| SWFObject + Flash | Solo perfil `ie8` con MP4 local |

Config: `memory.lazyLoadExternalApis: true` (por defecto).

## Meta v1.0.0

Peso total **< 80 KB gzipped** (perfil minimal, sin YouTube) — medir con `npm run size` tras cada release.
