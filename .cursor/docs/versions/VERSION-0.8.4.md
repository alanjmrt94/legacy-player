# Legacy Player v0.8.4 — YouTube SWF IE8 y controles legacy

**Fecha:** julio 2026  
**Estado:** Refuerzo ruta YouTube/Flash en IE7/8, UI degradada y diagnóstico

## Resumen

| Área | Cambio |
|------|--------|
| YouTube SWF IE8 | `swfobject` en vendor local; validación previa a init |
| Diagnóstico | `getYoutubeIe8Readiness()`, `formatYoutubeSwfError()` |
| Controles IE8/9 | Sliders `range` → steppers `−` / `+` |
| Botones DOM | `LegacyUtils.createButton` (evita SCRIPT445) |
| HTTPS | `getYouTubeSwfEmbedUrl` en embed SWF |
| Demo | `?swf=1` carga YouTube; `run` reemplaza `run.sh` |
| Permisos git | Solo `run` es ejecutable (`100755`) |

## YouTube SWF en IE7/8

### Requisitos

1. **Motor IE8** — `document.documentMode >= 8` (DOCTYPE HTML5 + `X-UA-Compatible IE=edge`)
2. **Adobe Flash Player** instalado y activo
3. **`features.swf: true`** o URL `?swf=1`
4. Polyfills cargados vía `LegacyPlayer.bootstrap()`:
   - `swfobject.min.js` (vendor local)
   - `html5-youtube.js`
   - `html5-youtube.compat.js`

### Limitaciones conocidas

YouTube retiró soporte Flash en **2017**. Muchos videos ya no reproducen en SWF aunque Flash esté instalado. Sin Flash o sin SWF, use **MP4** (`?profile=ie8`) o un proxy LAN.

### Configuración

```javascript
LegacyPlayer.bootstrap({
  el: '#player',
  src: 'https://www.youtube.com/watch?v=RD83oy7ksUE',
  config: {
    profile: 'ie8',
    features: { swf: true, flash: true }
  }
}, callback);
```

URL de demo: `http://localhost:3000/?profile=ie8&swf=1`

Con `?profile=auto` en IE8, la demo carga MP4 por defecto. Con `?swf=1` sustituye la playlist por un video de YouTube.

### swfobject local (sin CDN)

Antes se cargaba desde cdnjs en runtime. Ahora vive en `src/polyfills/vendor/swfobject.min.js` y se descarga con:

```bash
npm run vendor:polyfills
```

Ventajas: funciona offline, sin dependencia de CDN en TVs/IE8, misma ruta base que el resto de polyfills (`getPolyfillVendorBase()`).

## APIs de diagnóstico

### `LegacyUtils.getYoutubeIe8Readiness(config)`

Objeto con el estado de la ruta SWF (útil con `?debug=1`):

| Campo | Significado |
|-------|-------------|
| `ie8` | Motor IE ≤ 8 |
| `documentMode` | `document.documentMode` o `null` |
| `documentModeOk` | `false` si modo &lt; 8 |
| `swfEnabled` | `features.swf` / `features.flash` |
| `hasFlash` | Plugin Flash detectado |
| `hasSwfobject` | `window.swfobject.embedSWF` disponible |
| `hasYoutubeApi` | `window.youtube` (html5-youtube) cargado |

### `LegacyUtils.isDocumentModeTooLow()`

`true` si `documentMode < 8`. El reproductor y `youtube-compat` abortan init con mensaje claro.

### `LegacyUtils.formatYoutubeSwfError(detail)`

Mensaje unificado para errores YouTube SWF, incluyendo guía `?swf=1` y aviso Flash 2017.

### `LegacyUtils.getYouTubeSwfEmbedUrl(videoId, playerId)`

URL del SWF de YouTube con protocolo acorde a la página (`https:` en HTTPS, `http:` en HTTP). Usado por `html5-youtube.compat.js` para evitar mixed content.

## Controles degradados (IE8/9)

### `LegacyUtils.preferSliderButtons()`

`true` en motor IE ≤ 9. Los controles de progreso y volumen no usan `<input type="range">`.

### `LegacyUtils.createSliderControl(options)`

En IE8/9 devuelve un stepper:

- Botones `−` / `+` (`lp-stepper-btn`)
- Etiqueta de valor (`lp-stepper-label`)
- API: `getValue()`, `setValue()`, `onChange()`, `getFocusables()`

En navegadores modernos devuelve un `<input type="range">` estándar.

### `LegacyUtils.createButton(className)`

Crea `<button type="button">` con `setAttribute('type', 'button')` — evita **SCRIPT445** al asignar `.type` en IE8.

### `LegacyUtils.setInputType(input, typeName)`

Degrada `range` → `text` en IE8 cuando aplica.

Usado en: barra de controles, panel de ajustes, panel debug.

## Tech `youtube-compat`

Validaciones en `init()` antes de embed SWF:

1. Modo documento ≥ 8
2. `swfobject` cargado
3. Flash detectado
4. API `youtube` lista

Errores emiten `formatYoutubeSwfError()` con detalle (polyfills, Flash, modo documento).

## Depuración

Con `?debug=1`, `LegacyPlayer.bootstrap` registra en el panel:

```
youtube-ie8 flash=… swf=… swfobject=… api=… docOk=…
```

Ver también [POLYFILLS-AUDIT.md](./POLYFILLS-AUDIT.md) (sección v0.8.4).

## Demo (`index.html`)

| Parámetro | Efecto |
|-----------|--------|
| `?profile=ie8` | Playlist MP4 (Big Buck Bunny) |
| `?profile=ie8&swf=1` | Playlist YouTube SWF |
| `?profile=auto&debug=1` | Detección + panel debug + readiness YouTube |

## Scripts de desarrollo

| Comando | Descripción |
|---------|-------------|
| `./run` | Build + tests + `npx serve` en puerto 3000 |
| `run.ps1` | Equivalente Windows (PowerShell) |
| `npm start` | Instala, build, sirve y abre navegador |

`run.sh` se renombró a **`run`** (único script bash ejecutable en git).

## Permisos en el repositorio

Corregidos modos git incorrectos:

- `README.md`, `index.html`, `package.json`, `package-lock.json`: `100644`
- `run`: `100755`

## Tests

```bash
npm run test:legacy   # 78 tests (slider, SWF URL, documentMode, …)
npm run build         # incluye check-ie8-syntax.js
```

Nuevas reglas en `check-ie8-syntax.js`: detecta `.type = 'button'` (usar `createButton`).

## Service Worker

Caché actualizada: `legacy-player-v0.8.4` en `sw.js`.

## Referencias

- [CHANGELOG.md](../CHANGELOG.md)
- [DEVICE-PROFILES.md](../../docs/DEVICE-PROFILES.md) — matriz IE8
- [POLYFILLS-AUDIT.md](./POLYFILLS-AUDIT.md) — tiers y vendor
- [CHANGELOG.md § 0.8.3](../CHANGELOG.md) — debug, polyfills, auditoría runtime
