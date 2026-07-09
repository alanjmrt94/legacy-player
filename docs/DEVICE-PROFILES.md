# Guía de perfiles por dispositivo

Referencia para desplegar Legacy Player en navegadores y dispositivos antiguos.

## Resumen de perfiles

| Perfil | Dispositivo objetivo | Techs | HLS | Vimeo | Flash |
|--------|---------------------|-------|-----|-------|-------|
| `minimal` | Escritorio moderno / genérico | native, youtube, vimeo | No | Sí | No |
| `android-legacy` | Android 4.4–5.x WebView | native, youtube | No | No | No |
| `samsung-orsay` | Samsung TV 2011–2014 (Orsay) | native, youtube | No | No | No |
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
- Memoria limitada (~128–256 MB en modelos 2012–2013)

### User-Agent típico

```
SmartHub; SMART-TV; U; Maple2012
```

### Despliegue en widget

- Servir `dist/legacy-player.min.js` + CSS desde el paquete del widget
- Usar `preload: 'metadata'`
- Probar con [Samsung Orsay SDK](https://developer.samsung.com/smarttv/develop/specifications/tv-model-groups.html) si está disponible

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
- Controles grandes y navegación por mando (ver teclas en demo TV)

## Internet Explorer 8 (`ie8`)

### Fuentes soportadas

| Fuente | Tech | IE Ability IE7/8 | IE8 real |
|--------|------|------------------|----------|
| MP4 / M4V URL | `native` | ✅ (motor Edge bajo emulación) | `flash` o no disponible sin Flash |
| MP4/FLV local o URL | `flash` | No (sin plugin) | Sí con Flash (`?swf=1`) |
| YouTube | `youtube-compat` (SWF) / iframe | ❌ | SWF + Flash (`?swf=1`) |
| Vimeo | — | ❌ (perfil deshabilita vimeo) | ❌ |
| HTML5 `<video>` | `native` | ✅ en IE Ability | ❌ en IE8 real |

> Hallazgos confirmados en IE Ability (jul 2026): `?profile=ie8` reproduce MP4; YouTube/Vimeo no en IE7/IE8 emulado. Detalle en `.cursor/TESTING-IE-LEGACY.md`.

### Requisitos

- Plugin Adobe Flash Player 9+
- Polyfills ES5 cargados vía `LegacyPlayer.bootstrap()`
- `swfobject.min.js` en vendor (local, sin CDN)
- URL `?profile=ie8&swf=1` o `features.swf: true` para YouTube SWF

### Demo IE8

| URL | Comportamiento |
|-----|----------------|
| `?profile=ie8` | Playlist MP4 (Big Buck Bunny) |
| `?profile=ie8&swf=1` | Playlist YouTube SWF |
| `?profile=ie8&swf=1&debug=1` | Panel debug con `youtube-ie8` readiness |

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
    swUrl: '/sw.js',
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
| Orsay (si disponible) | `samsung-orsay` | MP4 + YouTube |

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

## Samsung UN40ES6800 (mejora futura)

Modelo de referencia para empaquetado como app/widget — **Fase 9** del [plan de desarrollo](./PLAN-DESARROLLO.md).

| Aspecto | Notas |
|---------|--------|
| Año / plataforma | ~2013, Smart Hub — probable **Orsay (Maple)** |
| Perfil sugerido | `samsung-orsay` |
| Fuente de video | MP4 H.264 por **HTTP LAN**; evitar HLS.js |
| Empaquetado | Investigación pendiente: SDK Samsung, `.wgt`, `config.xml` |
| Prueba sin widget | `http://IP-PC:3000/examples/samsung-tv-lan-demo.html` |

- [ ] Confirmar UA y firmware en el equipo físico
- [ ] Documentar compilación/instalación cuando se investigue el SDK

Ver [SAMSUNG-LEGACY-REFERENCE.md](./SAMSUNG-LEGACY-REFERENCE.md) para patrones del prototipo probado en TV.
