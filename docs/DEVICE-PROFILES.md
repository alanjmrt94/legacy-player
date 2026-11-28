# Guía de perfiles por dispositivo

Referencia para desplegar Legacy Player en navegadores y dispositivos antiguos.

## Resumen de perfiles

| Perfil | Dispositivo objetivo | Techs | HLS | Vimeo | Flash |
|--------|---------------------|-------|-----|-------|-------|
| `minimal` | Escritorio moderno / genérico | native, youtube, vimeo | No | Sí | No |
| `android-legacy` | Android 4.4–5.x WebView | native, youtube | No | No | No |
| `samsung-orsay` | Samsung TV 2011–2014 (Orsay) | orsay, native, youtube | No | No | No |
| `samsung-tizen` | Samsung Tizen 2.x+ | native, hls, youtube | Sí | No | No |
| `samsung-tv` | Smart TV genérico | todos | Sí | Sí | No |
| `ie8` | Internet Explorer 7/8 | youtube, flash | No | No | Sí |
| `auto` | Detecta automáticamente | según perfil | — | — | — |

## Android 4/5 (`android-legacy`)

### Requisitos de video

- **Formato recomendado:** H.264 + AAC en contenedor MP4 (baseline profile)
- Evitar WebM en Android 4.3 y anteriores
- YouTube funciona vía iframe API

### Integración WebView

```javascript
LegacyPlayer.bootstrap({
  el: '#player',
  config: { profile: 'android-legacy' }
}, function(err, player) {
  player.src('https://example.com/video.mp4');
});
```

### Pruebas

1. Emulador Android 4.4 (API 19) con WebView
2. Dispositivo físico con Chrome 30–43 o WebView embebido
3. Verificar controles táctiles (botones ≥ 44 px)

## Samsung Orsay (`samsung-orsay`)

### Limitaciones

- Motor JavaScript Maple — evitar ES6, APIs modernas
- Sin HLS.js (muy pesado); usar MP4 progresivo o YouTube
- **Sin `<video>` HTML5 usable** en TV 2012: el video va por plugin `SAMSUNG-INFOLINK-SEF` / `PLAYER` (`techOrder`: `orsay`, `native`). En el emulador 4.1 el plugin devuelve `InitPlayer`/`StartPlayback` = 1 y luego **`E0003`**: el EMP no pinta. NAT/LAN/LOC y Range no lo arreglan. Ver [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md#video-en-el-emulador-41-emp).
- Memoria limitada (~128–256 MB en modelos 2012–2013)

### User-Agent típico

```
SmartHub; SMART-TV; U; Maple2012
```

### Despliegue

- Widget: [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md) (`npm run widget` → `dist/widgets/orsay`)
- Sin widget: `site/site/demos/samsung-tv-lan-demo.html` por HTTP en la LAN
- `preload: 'metadata'`
- `ui.tvNavigation: true` (por defecto en este perfil): flechas mueven el foco, Enter activa el botón, seek con teclas media 412/417. En Maple el D-pad va al ancla `#lp-key-anchor`, no a `document` — [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md#d-pad-y-foco-por-qué-fallaba-y-el-parche).

### Arranque Maple / Orsay

El tier `orsay` (`memory.polyfillTier`, o el perfil `samsung-orsay`) carga los mismos cinco scripts que IE8, desde `src/polyfills/vendor/`:

1. `console-noop.js`
2. `html5shiv-printshiv.min.js`
3. `es5-shim.min.js`
4. `es5-sham.min.js`
5. `json3.min.js`

No se cargan jQuery, selectivizr ni respond.js. El bundle de Orsay no parte techs (`splitTechBundles: false`, `maxBufferLength: 15`).

Checklist antes de abrir la app en la TV:

- [x] DOCTYPE y scripts servidos por HTTP (Maple no abre bien `file://` para video)
- [x] MP4 H.264 progresivo, mismo origen o `http://IP-LAN/...` — ver [TRANSCODING.md](./TRANSCODING.md)
- [x] Polyfills tier `orsay` (los cinco de arriba), no el tier IE9
- [x] Sin HLS.js
- [x] Controles grandes (tema `tv`) y `tvNavigation`
- [ ] Confirmar en el equipo que `<track>` / WebVTT no está (el demo `site/demos/samsung-tv-tracks-demo.html` lo indica)

## Samsung Tizen (`samsung-tizen`)

### Capacidades

- `<video>` con H.264 y HLS nativo (`.m3u8`)
- YouTube iframe API soportado en Tizen 2.4+
- Mejor rendimiento que Orsay; aún limitaciones de RAM

### User-Agent típico

```
Linux; Tizen 2.4.0 ... TV Safari
```

### Recomendaciones

- Preferir streams HLS nativos sobre hls.js cuando `canPlayType('application/vnd.apple.mpegurl')` devuelve `maybe` o `probably`
- Controles grandes y `ui.tvNavigation` (flechas = foco). Teclas media: registrarlas en el widget Tizen — [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md)

## Internet Explorer 8 (`ie8`)

### Fuentes soportadas

| Fuente | Tech | IE Ability IE7/8 | IE8 real |
|--------|------|------------------|----------|
| MP4 / M4V URL | `native` | ✅ (motor Edge bajo emulación) | `flash` o no disponible sin Flash |
| MP4/FLV local o URL | `flash` | No (sin plugin) | Sí con Flash (`?swf=1`) |
| YouTube | `youtube-compat` (SWF) / iframe | ❌ | SWF + Flash (`?swf=1`) |
| Vimeo | — | ❌ (perfil deshabilita vimeo) | ❌ |
| HTML5 `<video>` | `native` | ✅ en IE Ability | ❌ en IE8 real |

> Hallazgos confirmados en IE Ability (jul 2026): `?profile=ie8` reproduce MP4; YouTube/Vimeo no en IE7/IE8 emulado. Detalle en [TESTING-IE-LEGACY.md](../.cursor/docs/TESTING-IE-LEGACY.md).

### Requisitos

- Plugin Adobe Flash Player 9+
- Polyfills ES5 cargados vía `LegacyPlayer.bootstrap()`
- `swfobject.min.js` en vendor (local, sin CDN)
- URL `?profile=ie8&swf=1` o `features.swf: true` para YouTube SWF

### Demo IE8

| URL | Comportamiento |
|-----|----------------|
| `/site/?profile=ie8` | Playlist MP4 (Big Buck Bunny) |
| `/site/?profile=ie8&swf=1` | Playlist YouTube SWF |
| `/site/?profile=ie8&swf=1&debug=1` | Panel debug con `youtube-ie8` readiness |

Perfil actual: `index.html` con `LegacyPlayer.bootstrap()`.

### Diagnóstico YouTube SWF

```javascript
var r = LegacyUtils.getYoutubeIe8Readiness({ features: { swf: true } });
// r.hasFlash, r.hasSwfobject, r.hasYoutubeApi, r.documentModeOk
```

Si `documentModeOk` es `false`, use DOCTYPE HTML5 y meta `X-UA-Compatible IE=edge`.

## Modo offline

Activar solo en HTTPS o `localhost`:

```javascript
config: {
  offline: {
    enabled: true,
    swUrl: '/site/sw.js',
    scope: './'
  }
}
```

Recursos en caché: JS, CSS, HTML de demo. Los streams de video **no** se cachean (requieren red).

## Detección automática

```javascript
var info = LegacyPlayer.detectPlatform();
console.log(info.suggestedProfile);

LegacyPlayer.bootstrap({
  el: '#player',
  config: { profile: 'auto' }
}, callback);
```

## Matriz de pruebas recomendada

| Plataforma | Perfil | Fuente de prueba |
|------------|--------|------------------|
| Chrome desktop | `minimal` | YouTube + MP4 |
| Android 4.4 emulator | `android-legacy` | MP4 H.264 |
| Tizen TV simulator | `samsung-tizen` | HLS + YouTube |
| IE8 VM | `ie8` | YouTube + MP4 Flash |
| SDK 4.1 VirtualBox (2013 emulator) | `samsung-orsay` | Widget `Apps/LegacyPlayer` — [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md) |
| Orsay físico | `samsung-orsay` | MP4 LAN + YouTube |

## Solución de problemas

| Síntoma | Causa probable | Acción |
|---------|----------------|--------|
| Video negro en Android 4 | Codec H.265/HEVC | Transcodificar a H.264 — ver [TRANSCODING.md](./TRANSCODING.md) |
| YouTube no carga en TV | Restricciones iframe / red | Comprobar conexión; probar ID de video distinto |
| HLS no reproduce en Orsay | Perfil incorrecto | Usar `samsung-orsay` (HLS desactivado) |
| Archivo local falla en IE9 | Sin `createObjectURL` | Usar `LegacyUtils.createObjectUrl` (incluye fallback) |
| YouTube SWF falla en IE8 | Flash deshabilitado o video retirado (2017) | `?swf=1`; comprobar `getYoutubeIe8Readiness()`; probar MP4 |
| Modo documento IE5–7 | DOCTYPE o emulación incorrecta | DOCTYPE HTML5; F12 → IE8; ver `isDocumentModeTooLow()` |
| Sliders no responden en IE8 | `input[type=range]` no soportado | v0.8.4+: steppers `−`/`+` automáticos |

## Samsung UN40ES6800

Modelo de referencia para el widget Orsay. Investigación de plataforma (octubre 2026); **no** se midió UA ni firmware en un equipo.

| Aspecto | Notas |
|---------|--------|
| Año / plataforma | Serie ES6800, ~2012, Smart Hub 1080p. Motor **Orsay (Maple)**. Tizen llega a las Samsung TV hacia 2015; esta serie no es Tizen |
| Perfil | `samsung-orsay` |
| Fuente de video | MP4 H.264 + AAC por **HTTP LAN**. Sin HLS.js. Punto de partida: Main/High, yuv420p, `faststart`, 1080p — validar bitrate en el equipo |
| Empaquetado | ZIP con `config.xml` en la raíz (`npm run widget`). El `.wgt` es el paquete Tizen, no el de esta TV |
| SDK | Samsung Smart TV SDK 4.1 + OVA 2013 — [history.html](https://developer.samsung.com/smarttv/legacy/tools/history.html), guía [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md) |
| Firma | Modo desarrollador de Smart Hub: sideload sin certificado de tienda. Samsung Apps exige Seller Office |
| Prueba emulador | SDK 4.1: app + D-pad OK; **sin frames** (EMP). No sustituye la TV — [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md) |

- [ ] Leer UA y versión de firmware en el equipo físico
- [x] Flujo de compilación/instalación documentado en [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md)
- [x] Widget en emulador 4.1 (Open App → LegacyPlayer; video EMP cerrado)
- [ ] Sideload + MP4 HTTP LAN en UN40ES6800

Ver [SAMSUNG-LEGACY-REFERENCE.md](../.cursor/docs/SAMSUNG-LEGACY-REFERENCE.md) para patrones del prototipo probado en TV.
