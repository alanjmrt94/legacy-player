# Legacy Player

Reproductor de video web para navegadores y dispositivos antiguos: **Internet Explorer 8+**, Android 4/5 y Samsung Smart TV (Orsay / Tizen).

**Repositorio:** [github.com/alanjmrt94/legacy-player](https://github.com/alanjmrt94/legacy-player) (público)

Para propósitos de investigación Legacy. Si bien es funcional, aún se requieren algunas pruebas en dispositivos reales (documentado más abajo).

**Versión actual:** 1.3.0 — ver [CHANGELOG.md](CHANGELOG.md)

## Objetivo

Reproducir video en entornos legacy con bajo consumo de memoria:

- Videos de **YouTube**, Vimeo y Dailymotion (según navegador)
- **MP4** local, por URL o en red LAN
- Perfiles optimizados para **Samsung TV** e **IE8**
- API unificada similar a HTML5 `<video>`

## Inicio rápido

```bash
git clone https://github.com/alanjmrt94/legacy-player.git
cd legacy-player
```

### Windows (PowerShell)

```powershell
npm install
npm run build:all
npx serve . -l 3000
```

Abre: `http://localhost:3000/site/?profile=auto` (la raíz `/` redirige a `site/`)

### Linux / macOS

```bash
npm start
# o, tras tests + build:
./run
```

El script **`run`** ejecuta `npm run build:all`, `npm run test:legacy` y sirve en `http://localhost:3000`. En Windows use `run.ps1`.

### Demos útiles

| URL | Descripción |
|-----|-------------|
| `/site/?profile=auto` | Detección automática de plataforma |
| `/site/?profile=auto&debug=1` | Auto + panel de depuración en pantalla (IE8) |
| `/site/?profile=ie8` | IE legacy — demo MP4 (Big Buck Bunny) |
| `/site/?profile=ie8&swf=1` | IE7/8 con Flash/SWF — playlist YouTube en demo |
| `/site/?profile=ie8&swf=1&debug=1` | SWF + panel debug con diagnóstico `youtube-ie8` |
| `/site/?debug=1` | Logs y panel debug (`LegacyDebug`) |
| `/site/?config=demos/config-demo.json` | Subtítulos WebVTT |
| `/site/demos/ultra-minimal.html` | Bundle minimal, solo `<video>` |
| `/site/demos/samsung-tv-lan-demo.html` | MP4 en red local, perfil Orsay |
| `/site/demos/samsung-tv-tracks-demo.html` | WebVTT y capítulos, foco con D-pad |
| `/platforms/samsung/orsay/` | Widget Orsay (vista previa en el servidor local) |
| `/site/demos/legacy-player-demo.html` | Índice de perfiles |

## Perfiles

| Perfil | Uso |
|--------|-----|
| `minimal` | Escritorio, bajo consumo |
| `ultra-minimal` | Solo video nativo, sin UI custom |
| `android-legacy` | WebView Android 4/5 |
| `samsung-orsay` | Samsung TV 2011–2014 (Orsay) |
| `samsung-tizen` | Samsung Tizen 2.x+ |
| `samsung-tv` | Smart TV genérico |
| `ie8` | IE7/8 y compatibilidad legacy |
| `auto` | Detecta plataforma por User-Agent |

Guía detallada: [docs/DEVICE-PROFILES.md](docs/DEVICE-PROFILES.md)

## Uso básico

```html
<div id="player"></div>
<link rel="stylesheet" href="src/css/legacy-player.css">
<script src="dist/legacy-player.js"></script>
<script>
  LegacyPlayer.bootstrap({
    el: '#player',
    src: 'https://www.youtube.com/watch?v=KFstP0C9sVk',
    config: {
      profile: 'minimal',
      ui: { theme: 'minimal', keyboard: true }
    }
  }, function(err, player) {
    if (!err) { player.on('ready', function() { player.play(); }); }
  });
</script>
```

### IE7/8 y Flash (opcional)

```javascript
config: {
  profile: 'ie8',
  features: { swf: true }  // YouTube SWF + MP4 vía Flash; requiere plugin
}
```

En URL: `?profile=ie8&swf=1`

**YouTube en IE7/8:** requiere Adobe Flash + `?swf=1` (carga `swfobject` desde vendor, `html5-youtube.compat`). YouTube retiró Flash en 2017; muchos videos no reproducen. Sin Flash use MP4 (`?profile=ie8`) o proxy LAN.

Diagnóstico en consola/panel debug: `LegacyUtils.getYoutubeIe8Readiness(config)`.

### Depuración (IE8+)

```javascript
config: { debug: { enabled: true, panel: true } }
```

O en la demo: `?debug=1`. Los logs se muestran en un panel en pantalla (no depende de F12). Ver [`.cursor/docs/POLYFILLS-AUDIT.md`](.cursor/docs/POLYFILLS-AUDIT.md) para compatibilidad IE8.

## Estructura del proyecto

```
src/           Código fuente (ES5)
dist/          Bundles + iconos PNG (npm / TV / WebView)
site/          Playground local (index, SW, favicon) + demos/
platforms/     Widgets por plataforma (`samsung/…`)
docs/          Guías públicas
test/          Tests Node + navegador
scripts/       Build y utilidades
emulator/      ZIP/tar del SDK 4.1 (no versionado)
index.html     Redirección → site/ (conserva query)
```

## Scripts npm

| Comando | Descripción |
|---------|-------------|
| `npm run build` | Genera `dist/legacy-player.js` y bundles |
| `npm run test:legacy` | Tests unitarios (Node) |
| `npm run test:browser` | Tests QUnit + Playwright |
| `npm run test:browserstack` | Testem en BrowserStack (requiere credenciales CI) |
| `npm run test:sauce` | Testem en Sauce Labs (requiere credenciales CI) |
| `npm test` | Todos los tests |
| `npm run size` | Tamaño de bundles — [docs/BUNDLE-SIZE.md](docs/BUNDLE-SIZE.md) |
| `npm run check:dist` | Falla si `dist/` no coincide con el último build — [docs/DIST.md](docs/DIST.md) |
| `npm run emulator:media` | HTTP Range :3080 para Orsay (`scripts/serve-orsay-media.js`) |
| `npm run download-video` | Baja un MP4 H.264 corto a `site/demos/video.mp4` |
| `npm run vendor:polyfills` | Descarga polyfills a `src/polyfills/vendor/` |
| `npm run icons` | Favicon, PNGs y iconos de launcher Samsung |
| `npm run widget` | Paquetes en `dist/widgets/` (después de `build`) |
| `npm run emulator:install` | VirtualBox + SDK 4.1 + VM (de cero; ZIP en `emulator/`) |
| `npm run emulator:setup` | Reaplica config de la VM (apagada) |
| `npm run emulator:run` | Sync LegacyPlayer y arranca el emulador |

## Compatibilidad IE / Samsung TV

- **IE9–11:** MP4 nativo, YouTube iframe API
- **IE7/8 real:** MP4 y YouTube vía Flash (`features.swf`); controles degradan sliders a botones `−`/`+`; sin Flash no hay `<video>` HTML5
- **IE Ability (Edge):** emula UA IE7/8 pero el motor puede reproducir MP4; YouTube/Vimeo no en esos modos
- **Samsung Orsay:** priorizar MP4 HTTP en red local — ver [docs/DEVICE-PROFILES.md](docs/DEVICE-PROFILES.md)

## Favicon e iconos

- **Fuente:** `dist/icon_base.png`
- **Versionados:** `site/favicon.ico`, `dist/icons/*.png` (no se regeneran si ya existen; ver [docs/ICONS.md](docs/ICONS.md))
- Regenerar tras cambiar la fuente: `npm run icons:force`

## Documentación

Índice: [docs/README.md](docs/README.md). Releases: [CHANGELOG.md](CHANGELOG.md).

**Proyecto (`docs/`)** — API, perfiles, transcoder/LAN, widget/emulador Samsung, CI, dist, iconos, roadmap: ver el índice.

**Interno Cursor (`.cursor/docs/`)** — polyfills audit, IE Ability, referencia Samsung legacy, notas `VERSION-*`. Backlog: [`.cursor/plans/plan.pending.md`](.cursor/plans/plan.pending.md).

## Licencia

[MIT](LICENSE) — Copyright (c) 2026 **alanjmrt94** (Alan Martinez) — alanjmartinez94@gmail.com

Puedes usar, modificar y distribuir el software manteniendo este aviso de copyright y la licencia.

Incluye código derivado de [html5-youtube.js](https://github.com/ginpei/html5-youtube.js) (Ginpei, MIT).
