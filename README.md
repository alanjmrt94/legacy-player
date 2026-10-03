# Legacy Player

Reproductor de video web para navegadores y dispositivos antiguos: **Internet Explorer 8+**, Android 4/5 y Samsung Smart TV (Orsay / Tizen).

**Repositorio:** [github.com/alanjmrt94/legacy-player](https://github.com/alanjmrt94/legacy-player) (público)

Para propósitos de investigación Legacy. Si bien es funcional, aún se requieren algunas pruebas en dispositivos reales (documentado más abajo).

**Versión actual:** 1.2.0 — ver [CHANGELOG.md](CHANGELOG.md)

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

Abre: `http://localhost:3000/?profile=auto`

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
| `/?profile=auto` | Detección automática de plataforma |
| `/?profile=auto&debug=1` | Auto + panel de depuración en pantalla (IE8) |
| `/?profile=ie8` | IE legacy — demo MP4 (Big Buck Bunny) |
| `/?profile=ie8&swf=1` | IE7/8 con Flash/SWF — playlist YouTube en demo |
| `/?profile=ie8&swf=1&debug=1` | SWF + panel debug con diagnóstico `youtube-ie8` |
| `/?debug=1` | Logs y panel debug (`LegacyDebug`) |
| `/?config=examples/config-demo.json` | Subtítulos WebVTT |
| `examples/ultra-minimal.html` | Bundle minimal, solo `<video>` |
| `examples/samsung-tv-lan-demo.html` | MP4 en red local, perfil Orsay |
| `examples/samsung-tv-tracks-demo.html` | WebVTT y capítulos, foco con D-pad |
| `samsung/orsay/` | Widget Orsay (vista previa en el servidor local) |
| `examples/legacy-player-demo.html` | Índice de perfiles |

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

O en la demo: `?debug=1`. Los logs se muestran en un panel en pantalla (no depende de F12). Ver [docs/POLYFILLS-AUDIT.md](docs/POLYFILLS-AUDIT.md) para compatibilidad IE8.

## Estructura del proyecto

```
src/           Código fuente (ES5)
dist/          Bundles compilados (listos para TV/WebView)
docs/          Guías y notas de versión
examples/      Demos y configs JSON
test/          Tests Node + navegador
scripts/       Build y utilidades
emulator/      ZIP/tar del SDK 4.1 (no versionado; ver docs/SAMSUNG-EMULATOR.md)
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
- **Versionados:** `favicon.ico`, `dist/icons/*.png` (no se regeneran si ya existen; ver [docs/ICONS.md](docs/ICONS.md))
- Regenerar tras cambiar la fuente: `npm run icons:force`

## Documentación

- [CHANGELOG.md](CHANGELOG.md) — historial de cambios
- [docs/VERSION-1.2.0.md](docs/VERSION-1.2.0.md) — tech Orsay SEF, D-pad Maple, HTTP Range (v1.2.0)
- [docs/VERSION-1.1.0.md](docs/VERSION-1.1.0.md) — navegación TV, widget Samsung (v1.1.0)
- [docs/VERSION-1.0.1.md](docs/VERSION-1.0.1.md) — favicon, iconos y `run` (v1.0.1)
- [docs/VERSION-1.0.0.md](docs/VERSION-1.0.0.md) — release v1.0.0
- [docs/API.md](docs/API.md) — API pública, plugins (`registerTech`), calidad YouTube
- [docs/VERSION-0.9.0.md](docs/VERSION-0.9.0.md) — i18n legacy, calidad YouTube, XDR, CI (v0.9.0)
- [docs/VERSION-0.8.4.md](docs/VERSION-0.8.4.md) — YouTube SWF IE8, controles legacy (v0.8.4)
- [docs/CI.md](docs/CI.md) — pipeline GitLab, BrowserStack, Sauce Labs
- [docs/DEPRECATED.md](docs/DEPRECATED.md) — fin del prototipo Video.js
- [docs/POLYFILLS-AUDIT.md](docs/POLYFILLS-AUDIT.md) — polyfills IE8 / Orsay (Fase A)
- [docs/DEVICE-PROFILES.md](docs/DEVICE-PROFILES.md) — perfiles por dispositivo
- [docs/TRANSCODING.md](docs/TRANSCODING.md) — H.264 para dispositivos antiguos
- [docs/PUBLISHING.md](docs/PUBLISHING.md) — repositorio GitHub, clone, push, distribución
- [docs/PLAN-DESARROLLO.md](docs/PLAN-DESARROLLO.md) — plan maestro, Fase 9 UN40ES6800
- [docs/SAMSUNG-WIDGET.md](docs/SAMSUNG-WIDGET.md) — empaquetado Orsay (ZIP) y Tizen (`.wgt`)
- [docs/SAMSUNG-EMULATOR.md](docs/SAMSUNG-EMULATOR.md) — emulador SDK 4.1 en VirtualBox
- [docs/SAMSUNG-LEGACY-REFERENCE.md](docs/SAMSUNG-LEGACY-REFERENCE.md) — fragmentos de prototipos Samsung archivados
- [docs/ICONS.md](docs/ICONS.md) — favicon e iconos desde `dist/icon_base.png`

## Licencia

[MIT](LICENSE) — Copyright (c) 2026 **alanjmrt94** (Alan Martinez) — alanjmartinez94@gmail.com

Puedes usar, modificar y distribuir el software manteniendo este aviso de copyright y la licencia.

Incluye código derivado de [html5-youtube.js](https://github.com/ginpei/html5-youtube.js) (Ginpei, MIT).
