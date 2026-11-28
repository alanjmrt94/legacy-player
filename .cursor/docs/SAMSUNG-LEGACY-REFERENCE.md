# Referencia Samsung — prototipos históricos (archivados)

**Nota:** La carpeta `old/` fue eliminada del repositorio en v1.0.x. Este documento conserva fragmentos útiles para el [plan de desarrollo](../../docs/PLAN-DESARROLLO.md).

## Contexto

| Prototipo | Qué era | ¿TV real? |
|-----------|---------|-----------|
| **Samsung Player** (Video.js 6.13) | HTML + polyfills IE8 + plugin YouTube | Sí — HTTP en LAN |
| **SamsungLegacyPlatform** | React 0.14 + webpack ES3 (CRA, TodoMVC) | No — solo toolchain |

Ningún prototipo usaba APIs Samsung nativas (`webapis`, Orsay Plugin, `sf*`). El despliegue efectivo fue **servir HTML/JS por HTTP** desde la red local.

---

## Orden de carga polyfills (Samsung Player)

Referencia para checklist Orsay/Maple si el tier `orsay` actual falla en TV física:

```html
<!-- En <head>, antes del reproductor -->
<script src="html5shiv-printshiv.min.js"></script>
<script src="fetch-ie8.min.js"></script>
<link rel="stylesheet" href="video-js.min.css" />
<script src="respond.min.js"></script>
<script src="media.match.min.js"></script>
<script src="video-6.13.0.min.js"></script>
<script src="videojs-ie8.js"></script>
<script src="vjs4.youtube.js"></script>

<!-- Tras <video>, antes de usar el player -->
<script src="jquery.min.js"></script>
<script src="es5-shim.min.js"></script>
<script src="es5-sham.min.js"></script>
<script src="json3.min.js"></script>
<script src="es6-shim.min.js"></script>
<script src="es6-sham.min.js"></script>
<script src="minifill.min.js"></script>
<script src="selectivizr-min.js"></script>
```

**Equivalente actual:** `LegacyPolyfills` tier `orsay` — `console-noop`, `html5shiv`, `es5-shim`, `es5-sham`, `json3` (sin jQuery ni Video.js).

---

## YouTube con Video.js (histórico)

```html
<video
  id="vid1"
  class="video-js vjs-default-skin"
  controls
  preload="auto"
  width="640"
  height="360"
  data-setup='{ "techOrder": ["youtube"], "src": "http://www.youtube.com/watch?v=VIDEO_ID" }'>
</video>
```

**Equivalente actual:**

```javascript
LegacyPlayer.bootstrap({
  el: '#player',
  src: 'https://www.youtube.com/watch?v=VIDEO_ID',
  config: { profile: 'samsung-orsay' }
});
```

Usar **HTTP** para MP4 en LAN en modelos Orsay antiguos; YouTube hoy requiere HTTPS/iframe API (`youtube-tech.js`).

---

## Eventos en Maple (attachEvent)

Del plugin `vjs4.youtube` — patrón IE8/Maple:

```javascript
function addEventListener(element, event, cb) {
  if (!element.addEventListener) {
    element.attachEvent(event, cb);
  } else {
    element.addEventListener(event, cb, true);
  }
}
```

**Equivalente actual:** `LegacyUtils.addEvent` en `src/utils.js`.

---

## Servidor dev en LAN (TV en la misma red)

```javascript
// webpackDevServer.config.js (histórico)
const host = process.env.HOST || '0.0.0.0';
// disableHostCheck: true  — acceso desde IP de la TV
```

**Equivalente actual:** `./run` / `npx serve . -l 3000` + `site/demos/samsung-tv-lan-demo.html`.

---

## Build ES3 para Maple (webpack histórico)

```javascript
// webpack.config.prod.js — es3ify-webpack-plugin al final de plugins
const es3ifyPlugin = require('es3ify-webpack-plugin');
// plugins: [ ..., new es3ifyPlugin() ]

// uglify / compress (histórico)
compress: {
  screw_ie8: false
}
```

**Equivalente actual:** `scripts/check-ie8-syntax.js` + Uglify en `scripts/build.js`. Aplicar es3ify solo si un modelo Maple rechaza el bundle.

---

## Video.js + YouTube en React (laboratorio)

```javascript
// samsung-react-ie8/App.js (histórico)
<video
  id="vid1"
  class="video-js vjs-default-skin"
  controls
  width="640" height="264"
  data-setup='{ "techOrder": ["youtube"],
    "sources": [{ "type": "video/youtube",
      "src": "https://www.youtube.com/watch?v=VIDEO_ID" }] }'>
</video>
```

No portar React/Video.js — ver [DEPRECATED.md](../../docs/DEPRECATED.md).

---

## Demo multi-pista VTT (referencia de prueba)

El prototipo incluía `elephantsdream` con MP4 + varios `.vtt` + capítulos (estilo Video.js examples).

**Backlog:** `demos/samsung-tv-tracks-demo.html` con WebVTT del proyecto actual (`site/demos/subtitles/es.vtt`).

---

## Referencias

- [PLAN-DESARROLLO.md](../../docs/PLAN-DESARROLLO.md) — Fase 6, 8 y UN40ES6800
- [DEVICE-PROFILES.md](../../docs/DEVICE-PROFILES.md) — perfiles `samsung-*`
