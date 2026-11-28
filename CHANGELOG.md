# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/).

## [1.3.0] — 2026-11-28

### Añadido

- Playground en [`site/`](site/) (`index.html`, `sw.js`, `offline.html`, `favicon.ico`) con demos en [`site/demos/`](site/demos/).
- Widgets bajo [`platforms/samsung/`](platforms/samsung/); SDK/OVA en [`emulator/`](emulator/) (binarios gitignored).
- `npm run check:dist`, `npm run emulator:media`, política [docs/DIST.md](docs/DIST.md).
- Tests Node Orsay/D-pad (`test/orsay-tech-node-test.js`) y specs browser de perfiles Samsung.
- Docs públicos nuevos: `docs/README.md`, `docs/DIST.md`, `docs/SSL-TLS-LAN.md`; histórico en [`.cursor/docs/`](.cursor/docs/).

### Cambiado

- `examples/` → `site/demos/`; raíz `index.html` redirige a `/site/` (conserva query).
- Service Worker: `/site/sw.js`, scope `/site/`, caché `legacy-player-v1.3.0`.
- Media de demo: clip H.264 corto (test-videos.co.uk); Peach/Blender y GTV dejaron de servir.
- Tooling: Playwright ^1.65 (runner primario), uglify-js 3 (`--ie`), Testem ~3.x, `engines` Node 20.19+ / 22.12+ / 24+ / 26+.
- CI: `check:dist` en unit; Playwright obligatorio; Testem `allow_failure`.

### Corregido

- Orsay: no emitir `play` hasta eventos plugin **9** / **7**; `SetDisplayArea` vía `_displaySize`; mensaje de init sin fallback `<video>` engañoso.
- D-pad Maple cubierto en tests (Enter 29443, seek 417).
- Paths de scripts/widget/icons tras el move a `platforms/` y `emulator/sdk-4.1/`.

### Notas

- Validación en TV física / Android / IE8 real sigue en [plan.pending.md](.cursor/plans/plan.pending.md).
- [.cursor/docs/versions/VERSION-1.3.0.md](.cursor/docs/versions/VERSION-1.3.0.md)

## [1.2.0] — 2026-10-03

### Añadido

- Tech **`orsay`**: plugin SEF / `SAMSUNG-INFOLINK-PLAYER` (Maple no reproduce `<video>` HTML5). El perfil `samsung-orsay` lo usa antes que `native`.
- Widget Orsay: barra LOC / LAN / NAT / Cargar / URL.
- HTTP Range: `scripts/serve-orsay-media.js` (host :3080) y `platforms/samsung/orsay/guest-http.py` (guest :8080).

### Corregido

- **D-pad / foco en Maple:** el mando no llegaba a `document` ni a códigos de PC; `focus()` en el botón quitaba el ancla `#lp-key-anchor`. Handler en ancla/`body` (`window.event`), `.lp-focused` sin robar el ancla, relleno amarillo. Ver [SAMSUNG-WIDGET.md](docs/SAMSUNG-WIDGET.md#d-pad-y-foco-por-qué-fallaba-y-el-parche).

### Cambiado

- `sw.js`: caché `legacy-player-v1.2.0`

### Notas

- Emulador 4.1: widget y D-pad OK; **sin frames MP4** (`E0003`, EMP `42390` refused). NAT/LAN/LOC y HTTP Range no lo arreglan. Siguiente: TV UN40ES6800. Ver [SAMSUNG-EMULATOR.md](docs/SAMSUNG-EMULATOR.md#video-en-el-emulador-41-emp).
- [.cursor/docs/versions/VERSION-1.2.0.md](.cursor/docs/versions/VERSION-1.2.0.md)

## [1.1.0] — 2026-10-01

### Añadido

- **`ui.tvNavigation`** — en perfiles `samsung-*`, las flechas mueven el foco entre botones (clase `.lp-focused`) y Enter activa el botón enfocado. El seek con teclas media (412 / 417) se mantiene.
- Esqueleto de widget **Orsay** (`platforms/samsung/orsay/`) y **Tizen** (`platforms/samsung/tizen/`), guía [docs/SAMSUNG-WIDGET.md](docs/SAMSUNG-WIDGET.md) y `npm run widget`.
- Iconos de launcher Samsung generados por `npm run icons` desde `dist/icon_base.png`.
- Demo `demos/samsung-tv-tracks-demo.html` y capítulos `demos/subtitles/chapters.vtt`.
- Emulador **SDK 4.1** (OVA 2013 / VirtualBox): [docs/SAMSUNG-EMULATOR.md](docs/SAMSUNG-EMULATOR.md), `npm run emulator:install`.
- [.cursor/docs/versions/VERSION-1.1.0.md](.cursor/docs/versions/VERSION-1.1.0.md)

### Cambiado

- `sw.js`: caché `legacy-player-v1.1.0`

### Corregido

- Widget Orsay: `Widget.js` + `sendReadyEvent()` para que el emulador 4.1 abra la app; `alert()` y panel debug para ver logs.

### Notas

- La validación en Android 4.4+, Samsung TV físico e IE8 real sigue pendiente.
- WebVTT en Orsay/Maple no está garantizado: el demo avisa si el motor no expone `textTracks`.

## [1.0.1] — 2026-07-09

### Añadido

- **`npm run icons`** — genera `favicon.ico` (16/32/48) y PNGs desde `dist/icon_base.png`
- [docs/ICONS.md](docs/ICONS.md) — guía de iconos legacy (IE8 / Win98)
- `favicon.ico` multi-resolución y set `dist/icons/icon-*.png`
- `dist/icon_base.png` — fuente maestra del icono

### Cambiado

- `./run` y `run.ps1`: **build → test → serve** (la demo usa `dist/`; build obligatorio antes de servir)
- `index.html`: `rel="shortcut icon"` para IE8
- Checklists del plan con `[x]` / `[ ]` en VERSION-1.0.0, POLYFILLS-AUDIT, CHANGELOG
- Test navegador: `VERSION` acepta semver `x.y.z` (no solo `0.x`)

### Corregido

- `sw.js`: caché `legacy-player-v1.0.1`

## [1.0.0] — 2026-07-09

### Añadido

- **v1.0.0** — release de producción según plan original
- `LegacyPlatform.detectCapabilities()` y `LegacyPlayer.detectCapabilities()` — perfil `auto` con UA + features
- **Picture-in-Picture** parcial: `player.pictureInPicture()`, botón PiP, `features.pip`
- **Chromecast** parcial: `player.cast()`, eventos `castrequest` / `castunavailable`
- **Modo kiosk**: `kiosk.enabled`, clase `.lp-kiosk`, loop de playlist
- **Modo audio-only**: `ui.audioOnly`, clase `.lp-audio-only`
- **ARIA**: `aria-pressed` en play, región `aria-live`, foco en toolbar
- `player.availableQualities()` — alias de `qualities()` para YouTube
- Favicon: `<link rel="icon" href="favicon.ico">` (archivo en raíz del proyecto)
- [docs/API.md](docs/API.md) — API pública y `registerTech`
- [.cursor/docs/versions/VERSION-1.0.0.md](.cursor/docs/versions/VERSION-1.0.0.md)

### Corregido

- Warning uglify `unused variable self` en `_ensureTechLoaded`
- `sw.js`: caché `legacy-player-v1.0.0`

### Notas

- [ ] Pruebas en Android 4.4+ y Samsung TV físico — validación manual pendiente
- [x] Favicon `favicon.ico` en raíz del proyecto
- [x] DLNA — fuera de alcance web; documentado en API.md

## [0.9.0] — 2026-07-09

### Añadido

- **i18n del aviso `.lp-legacy-notice`** — claves ES/EN en `LegacyI18n`; `getLegacyPlaybackNotice(config, ua, lang)`
- **Calidad YouTube en panel** — `YouTubeTech.getQualities()` / `setQuality()`; etiquetas i18n (`qualityHd720`, etc.)
- **`LegacyUtils.isCrossOriginUrl()`** y **`XDomainRequest`** en `loadJson` para config JSON cross-domain en IE8
- **CI GitLab** — `.gitlab-ci.yml` (unit, Playwright, Testem, BrowserStack, Sauce Labs)
- [.cursor/docs/versions/VERSION-0.9.0.md](.cursor/docs/versions/VERSION-0.9.0.md), [docs/CI.md](docs/CI.md), [docs/DEPRECATED.md](docs/DEPRECATED.md)
- Scripts `npm run test:browserstack`, `npm run test:sauce`

### Cambiado

- [docs/TRANSCODING.md](docs/TRANSCODING.md) — guía ampliada (FFmpeg, HLS, proxy nginx/Node, flujo producción)
- [docs/BUNDLE-SIZE.md](docs/BUNDLE-SIZE.md) — medición v0.9.0 y comparativa gzip vs Video.js 6.13
- Panel de ajustes: selector de calidad visible solo si hay más de una opción
- `player2/` (Video.js) **deprecado y eliminado** — ver [DEPRECATED.md](docs/DEPRECATED.md)
- `sw.js`: caché `legacy-player-v0.9.0`

### Tests

- 82 tests en `test/legacy-utils-node-test.js` (`isCrossOriginUrl`, i18n aviso EN, `formatNotice`)

## [0.8.4] — 2026-07-09

### Añadido

- **`swfobject.min.js`** en `vendor/` (sin CDN) — descarga con `npm run vendor:polyfills`
- **`LegacyUtils.getYoutubeIe8Readiness()`** — estado Flash/swfobject/API/modo documento
- **`LegacyUtils.isDocumentModeTooLow()`** — bloquea init si `documentMode < 8`
- **`LegacyUtils.formatYoutubeSwfError()`** — mensajes unificados YouTube SWF + guía `?swf=1`
- **`LegacyUtils.createButton()`** — botones DOM seguros IE8 (evita SCRIPT445)
- **`LegacyUtils.createSliderControl()`** — steppers `−` / `+` en IE8/9; `range` en modernos
- **`LegacyUtils.setInputType()`**, **`preferSliderButtons()`** — degradación `input[type=range]`
- **`LegacyUtils.getYouTubeSwfEmbedUrl()`** — URL SWF con protocolo HTTP/HTTPS correcto
- Demo `index.html`: `?swf=1` sustituye playlist por YouTube (en lugar de MP4)
- CSS `.lp-stepper` para controles de progreso/volumen degradados
- [.cursor/docs/versions/VERSION-0.8.4.md](.cursor/docs/versions/VERSION-0.8.4.md)

### Corregido / reforzado

- **`youtube-compat`**: validación Flash + swfobject + modo documento antes de `init`
- **`legacy-player.js`**: errores YouTube IE8 vía `formatYoutubeSwfError` si falta SWF o tech
- **`getLegacyPlaybackNotice()`**: aviso si modo documento IE &lt; 8
- **`html5-youtube.compat.js`**: embed SWF vía `getYouTubeSwfEmbedUrl` (HTTPS en páginas seguras)
- **`LegacyPolyfills`**: `swfobject` desde vendor local (antes CDN cdnjs en runtime)
- **`LegacyUIControls` / `LegacyUISettings` / `LegacyDebug`**: botones y sliders vía `LegacyUtils`
- **`run.sh` → `run`**: script bash de desarrollo renombrado
- Permisos git: solo `run` ejecutable; `README`, `index.html`, `package*.json` en `100644`
- `sw.js`: caché `legacy-player-v0.8.4`

### Cambiado

- `scripts/check-ie8-syntax.js`: regla `button-type-assign` (`.type = 'button'`)
- `scripts/download-polyfills.js`: incluye `swfobject.min.js`

### Tests

- 78 tests en `test/legacy-utils-node-test.js` (`preferSliderButtons`, `getYouTubeSwfEmbedUrl`, `isDocumentModeTooLow`)

## [0.8.3] — 2026-07-08

### Corregido

- **IE8 SCRIPT1028/SCRIPT1010:** clave reservada `default` en literales; acceso `obj.default` / `.catch` → notación con corchetes
- **`LegacyUtils.loadScript`:** `onreadystatechange` para IE8 (polyfills y scripts externos cargaban en vano con solo `onload`)
- **Rutas de polyfills:** `getPolyfillVendorBase()` resuelve `vendor/` desde la ruta del bundle (`dist/` → `src/polyfills/vendor/`)
- **Detección IE:** `getIECompatibilityInfo()` — el motor (`documentMode`) define perfil/polyfills; UA≠motor se indica sin falso positivo
- **Demo `index.html`:** eventos vía `player.on()` (compatible `attachEvent`); archivo local deshabilitado en IE8
- **Service Worker:** sin registro/desregistro en IE≤8; errores de `unregister` ignorados con debug
- **`querySelector`:** `#id` usa `getElementById` antes que `querySelector`
- **`String.trim`:** `LegacyUtils.trimString()` con fallback antes de cargar es5-shim
- **`JSON.parse`:** comprobación previa en `loadJson`
- **CSS IE8:** fallbacks sólidos para `linear-gradient`/`rgba()`; `filter: alpha()` para `opacity`

### Añadido

- **`LegacyDebug`** — `?debug=1` o `config.debug.enabled`; panel en pantalla + `console` seguro (IE8)
- **`LegacyUtils.getIECompatibilityInfo()`**, `getDocumentMode()`, `getEffectiveIEVersion()`, `getScriptBase()`
- **`LegacyPlatform.formatLabel()`** — etiqueta de navegador detectado en UI
- **`scripts/check-ie8-syntax.js`** — verificación de patrones IE8 en cada `npm run build`
- **`run.ps1` / `run`** — test + build + `npx serve` en puerto 3000
- Perfil por defecto en demo: `auto` (detecta IE8 y carga MP4)
- Badge **Navegador detectado** y **debug ON** en `index.html`
- `console-noop.js` precargado antes del bundle en `index.html`

### Cambiado

- `index.html`: perfil `auto`, parámetro `?debug=1`, detección visible en pantalla
- `sw.js`: caché `legacy-player-v0.8.3`
- Auditoría ampliada en [.cursor/docs/POLYFILLS-AUDIT.md](.cursor/docs/POLYFILLS-AUDIT.md) (sintaxis, runtime, CSS, APIs)

### Tests

- 71 tests en `test/legacy-utils-node-test.js` (UA/motor IE, `trimString`, tiers polyfill)

## [0.8.2] — 2026-07-08

### Añadido (Fase A — polyfills)

- Polyfills versionados en `src/polyfills/vendor/` (html5shiv, es5-shim/sham, json3, html5-youtube)
- Tiers `ie8`, `orsay`, `ie9` en `LegacyPolyfills.resolveTier()`
- `LegacyUtils.bind()` — fallback sin `Function.prototype.bind`
- `npm run vendor:polyfills` — descarga de vendor
- Demo [demos/samsung-tv-lan-demo.html](demos/samsung-tv-lan-demo.html)
- [.cursor/docs/POLYFILLS-AUDIT.md](.cursor/docs/POLYFILLS-AUDIT.md)

### Cambiado

- Perfil `samsung-orsay`: `splitTechBundles: false`, `maxBufferLength: 15`, tier `orsay`
- Perfil `ie8`: `splitTechBundles: false`, sin depender de `old/player2/`

## [0.8.1] — 2026-07-08

### Añadido

- [LICENSE](LICENSE) (MIT, alanjmrt94 / Alan Martinez)
- README actualizado con guía Windows, perfiles IE8 y licencia

### Cambiado

- Referencias de versión y documentación; eliminados enlaces a planes locales (`.cursor/`)
- Demos `index.html`, `demos/*` con perfil `ie8` + MP4 y parámetro `swf`
- Tests ampliados para detección IE y aviso legacy

## [0.8.0] — 2026-07-08

### Añadido

- Toggle **`features.swf`** / `features.flash` para YouTube SWF y MP4 Flash en IE ≤ 8
- Detección **`LegacyUtils.getIEVersion()`**, `isIE8OrBelow()`, `shouldUseYoutubeCompat()`
- Banner **`.lp-legacy-notice`** cuando IE ≤ 8 sin HTML5 ni Flash (`ui.legacyNotice`)
- Ajuste dinámico de `techOrder` en perfil `ie8` según versión IE (`applyLegacyIEProfileTuning`)

### Corregido

- Perfil `ie8` en IE9–11 ya no fuerza `youtube-compat` (SWF); usa iframe API y `native` para MP4
- Polyfills IE8: tier ES5 separado de scripts YouTube SWF
- Aviso legacy no se muestra si `supportsHtml5Video()` (p. ej. IE Ability con MP4 funcional)

## [0.7.0] — 2026-06-12

### Añadido

- Tech **Dailymotion** (`LegacyDailymotionTech`) + detección URL
- **Bundle split**: `dist/legacy-player.minimal.min.js` y `dist/techs/*.js`; `memory.splitTechBundles`
- **Panel de ajustes** (`LegacyUISettings`): volumen, subtítulos, calidad
- **i18n ES/EN** (`LegacyI18n`, `ui.lang`)
- **Logo / branding** (`ui.logo`)
- API `qualities()` / `quality()`; build vía `scripts/build.js`
- Demo [demos/ultra-minimal.html](demos/ultra-minimal.html)

### Documentación

- [VERSION-0.7.0.md](.cursor/docs/versions/VERSION-0.7.0.md) — Camino B completo
- [BUNDLE-SIZE.md](docs/BUNDLE-SIZE.md) actualizado

## [0.6.0] — 2026-06-12

### Añadido

- **WebVTT** en tech `native`: `textTracks()`, `textTrack()`, `hasTextTracks()`, botón **CC** en controles
- **Config JSON externa**: `LegacyPlayer.bootstrapFromConfig({ configUrl })`, `LegacyConfig.parseExternal`, `LegacyConfig.loadJson`
- **Fullscreen** centralizado en `LegacyUtils` (prefijos webkit/moz/ms + `webkitEnterFullscreen` iOS)
- Demo: `?config=demos/config-demo.json`, `demos/subtitles/es.vtt`

### Documentación

- [VERSION-0.6.0.md](.cursor/docs/versions/VERSION-0.6.0.md) — Fase 5 parcial (Camino B)

## [0.5.0] — 2026-06-12

### Añadido

- Controles de **playlist** integrados (◀ contador ▶) en `LegacyUIControls`
- API `currentPlaylistItem()`; atajos Shift+←/→
- Perfil **`ultra-minimal`** (solo `<video>` nativo, sin UI custom)
- Tests navegador: `npm run test:browser` (Playwright + QUnit); `test:browser:testem` opcional
- Script `npm run size` y [BUNDLE-SIZE.md](docs/BUNDLE-SIZE.md)
- `memory.lazyLoadExternalApis` documentado (Fase 4.2–4.3)

### Corregido

- Playlist: autoplay al avanzar (`playlist.playOnAdvance`); limpieza de tech/stage al cambiar pista
- Demo: lista de 2 YouTube; botones sueltos del panel eliminados

### Documentación

- [VERSION-0.4.2.md](.cursor/docs/versions/VERSION-0.4.2.md), [VERSION-0.5.0.md](.cursor/docs/versions/VERSION-0.5.0.md)
- Fase 4 marcada completa en PLAN; pruebas manuales confirmadas

## [0.4.2] — 2026-06-12

### Corregido

- Navegación de playlist en barra del reproductor (ver v0.5.0 para release consolidado)

## [0.4.1] — 2026-06-12

### Corregido

- YouTube en Firefox: `youtube-nocookie.com`, sin `widget_referer`, controles iframe de respaldo
- Service Worker: registro estricto (`enabled === true`), network-first, desregistro en demo sin `?offline=1`
- CSS: regla `.lp-vimeo-iframe` rota que anulaba estilos de controles y badges
- `index.html`: orden de init; limpieza SW antes del player
- Build: warning UglifyJS por `self` sin usar en `vimeo-tech.js`
- `npm start` vuelve a abrir el navegador con `?profile=auto`

### Documentación

- [VERSION-0.4.1.md](.cursor/docs/versions/VERSION-0.4.1.md) — correcciones y matriz de pruebas manuales
- Plan actualizado: Fase 3 testeada en esta etapa (Firefox + demo)

## [0.4.0] — 2026-06-12

### Añadido

- Perfiles **android-legacy**, **samsung-orsay**, **samsung-tizen**
- Detección de plataforma (`LegacyPlatform`, `profile: 'auto'`)
- Tech **flash** para MP4 local en IE8 (Flowplayer 3 + SWFObject)
- Modo **offline** con Service Worker (`sw.js`, `LegacyOffline`)
- `LegacyUtils.createObjectUrl` / `revokeObjectUrl` con fallback FileReader
- Teclas de mando TV ampliadas (Tizen, Orsay, Android media)
- Documentación [VERSION-0.4.0.md](.cursor/docs/versions/VERSION-0.4.0.md) y [DEVICE-PROFILES.md](docs/DEVICE-PROFILES.md)
- Demos: `demos/android-legacy-demo.html`, `demos/samsung-tv-demo.html`

### Cambiado

- Versión `0.4.0`
- Build incluye `platform.js`, `flash-tech.js`, `offline/register.js`

## [0.3.0] — 2026-06-12

### Añadido

- Tech **Vimeo** con Vimeo Player API
- Tech **HLS** con lazy-load de hls.js y soporte nativo Safari/TV
- Detección de codec (`canPlayType`) y evento `formatunsupported`
- API de **playlist**: `playlist()`, `next()`, `prev()`, `playlistIndex()`
- Documentación [TRANSCODING.md](docs/TRANSCODING.md) y [VERSION-0.3.0.md](.cursor/docs/versions/VERSION-0.3.0.md)

### Cambiado

- `techOrder` por defecto incluye `hls` y `vimeo`
- Demo con playlist YouTube + Vimeo y botones anterior/siguiente
- Versión `0.3.0`

## [0.2.0] — 2026-06-12

### Añadido

- Barra de controles propia: play/pausa, progreso, tiempo, volumen, mute, pantalla completa.
- Temas CSS: `default`, `minimal`, `tv` (configurable con `ui.theme`).
- Navegación por teclado y control remoto (`LegacyUIRemote`).
- Carga condicional de polyfills IE8 + `html5-youtube.compat` (`LegacyPolyfills`).
- Tech `youtube-compat` para IE7/8 real.
- API `LegacyPlayer.bootstrap()` para inicialización con polyfills.
- Tests Node de `LegacyUtils` (`npm run test:legacy`).
- Documentación de versiones en `docs/`.

### Cambiado

- YouTube usa controles del iframe desactivados cuando `ui.customControls` es true.
- `<video>` nativo sin atributo `controls` cuando hay UI custom.
- Perfil `minimal` aplica tema `minimal` por defecto.
- Versión expuesta en `LegacyPlayer.VERSION`.

## [0.1.0] — 2026-06-11

### Añadido

- Núcleo `LegacyPlayer` con API unificada.
- Techs `native` y `youtube` (YouTube iframe API).
- Perfiles `minimal`, `ie8`, `samsung-tv`.
- Detección automática de fuente.
- Demo web, build npm, scripts `npm start`.
- Reorganización de código legado en `old/`.

[1.3.0]: .cursor/docs/versions/VERSION-1.3.0.md
[1.2.0]: .cursor/docs/versions/VERSION-1.2.0.md
[1.1.0]: .cursor/docs/versions/VERSION-1.1.0.md
[1.0.1]: .cursor/docs/versions/VERSION-1.0.1.md
[1.0.0]: .cursor/docs/versions/VERSION-1.0.0.md
[0.9.0]: .cursor/docs/versions/VERSION-0.9.0.md
[0.8.4]: .cursor/docs/versions/VERSION-0.8.4.md
[0.7.0]: .cursor/docs/versions/VERSION-0.7.0.md
[0.6.0]: .cursor/docs/versions/VERSION-0.6.0.md
[0.5.0]: .cursor/docs/versions/VERSION-0.5.0.md
[0.4.2]: .cursor/docs/versions/VERSION-0.4.2.md
[0.4.1]: .cursor/docs/versions/VERSION-0.4.1.md
[0.4.0]: .cursor/docs/versions/VERSION-0.4.0.md
[0.3.0]: .cursor/docs/versions/VERSION-0.3.0.md
[0.2.0]: .cursor/docs/versions/VERSION-0.2.0.md
[0.1.0]: .cursor/docs/versions/VERSION-0.1.0.md
