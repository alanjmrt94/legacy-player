# API pública — Legacy Player v1.3.0

Documentación de la API estable para integradores y plugins (techs).

## Inicialización

```javascript
LegacyPlayer.bootstrap({
  el: '#player',
  src: 'https://www.youtube.com/watch?v=VIDEO_ID',
  config: {
    profile: 'auto',
    ui: { lang: 'es' }
  }
}, function(err, player) {
  if (!err) player.play();
});
```

Desde JSON externo:

```javascript
LegacyPlayer.bootstrapFromConfig({
  el: '#player',
  configUrl: 'demos/config-demo.json'  /* relativo a /site/ */
});
```

## Detección de plataforma

```javascript
var info = LegacyPlayer.detectPlatform();
// info.suggestedProfile, info.isTV, info.capabilities, ...

var caps = LegacyPlayer.detectCapabilities();
// caps.touch, caps.html5Video, caps.hlsNative, caps.tvLike, caps.lowMemory
```

Con `profile: 'auto'`, `LegacyPlatform.resolveProfile()` combina **UA + feature detection** (`matchMedia`, `deviceMemory`, `canPlayType`).

## Reproducción

| Método | Descripción |
|--------|-------------|
| `player.play()` | Reproduce |
| `player.pause()` | Pausa |
| `player.src(url)` | Carga fuente (getter sin argumentos) |
| `player.currentTime(sec)` | Posición |
| `player.duration()` | Duración |
| `player.volume(0–1)` | Volumen |
| `player.muted(bool)` | Silencio |
| `player.paused()` | Estado pausa |

## Playlist

```javascript
player.playlist(['url1', 'url2'], 0);
player.next();
player.prev();
player.playlistIndex(1);
```

## Calidad (YouTube y techs compatibles)

```javascript
var levels = player.availableQualities();
// [{ id: 'auto', label: 'Automática' }, { id: 'hd720', label: '720p' }, ...]

player.quality('hd720');
player.on('qualitychange', function(e) {
  console.log(e.detail.quality);
});
```

Alias: `player.qualities()` === `player.availableQualities()`.

## Subtítulos WebVTT

```javascript
player.textTracks();
player.textTrack(0);
player.on('texttrackchange', function() {});
```

## Picture-in-Picture (parcial)

Solo navegadores con `document.pictureInPictureEnabled` y `<video>` nativo.

```javascript
if (player.pictureInPicture()) {
  // entró en PiP
}
player.pictureInPicture(false); // salir
```

Config: `features.pip: true` (por defecto), `ui.showPiP: true`.

## Chromecast (sender web)

Con `features.cast: true`, `player.cast()` carga el sender de Google (`cast_sender.js`) si hace falta y pide una sesión (`chrome.cast.requestSession`). Solo Chrome/Edge con extensión Cast; perfiles Orsay/IE8 llevan `cast: false`.

```javascript
config: { features: { cast: true }, ui: { showCast: true } }

player.on('castrequest', function() { /* sesión pedida */ });
player.on('castconnected', function(e) { /* e.detail.session */ });
player.on('castunavailable', function(e) {
  // 'disabled' | 'unsupported' | 'session-failed'
});

player.cast();
```

Helpers: `LegacyUtils.loadCastSender(cb)`, `LegacyUtils.requestCastSession(cb)`, `LegacyUtils.isCastAvailable()`.

No incluye app **receiver** Cast ni media custom en el dispositivo. **DLNA:** fuera de alcance web (stack nativo); ver roadmap pendiente.

## Modos especiales

### Kiosk / señalización

```javascript
config: {
  kiosk: { enabled: true, loop: true, hideCursor: true },
  autoplay: true,
  playlist: { loop: true }
}
```

Clase CSS: `.lp-kiosk`.

### Navegación con mando (`ui.tvNavigation`)

Activa en `samsung-orsay`, `samsung-tizen` y `samsung-tv`. Las flechas mueven el foco (clase `.lp-focused`) y Enter ejecuta el botón. Seek y salto de 30 s siguen en las teclas media (412 / 417 / 447 / 448). Mayús+flecha sigue cambiando de ítem en la playlist.

En Orsay/Maple el D-pad no llega por `document.onkeydown`: hace falta el ancla `#lp-key-anchor` y `body onkeydown` (códigos `29460` / `29443`, no 38/13). No usar `element.focus()` en los botones o el mando deja de funcionar. Detalle: [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md#d-pad-y-foco-por-qué-fallaba-y-el-parche).

```javascript
config: { ui: { tvNavigation: true, keyboard: true } }
```

Con `tvNavigation: false` (resto de perfiles), izquierda/derecha hacen seek y arriba/abajo cambian el volumen.

### Solo audio

```javascript
config: { ui: { audioOnly: true } }
```

Oculta el video visualmente; el audio sigue reproduciendo.

## Eventos

`ready`, `play`, `pause`, `ended`, `timeupdate`, `volumechange`, `error`, `src`, `qualitychange`, `castrequest`, `castconnected`, `castunavailable`, `enterpictureinpicture`, `playlistindex`, `texttrackchange`, `formatunsupported`.

```javascript
player.on('ready', function() {});
```

## Sistema de plugins (techs)

Registrar una tech personalizada:

```javascript
function MyTech(options) {
  this.options = options;
}

MyTech.isSupported = function() {
  return true;
};

MyTech.prototype.init = function(callback) {
  callback(null, this);
};

MyTech.prototype.play = function() {};
MyTech.prototype.pause = function() {};
MyTech.prototype.setSrc = function(src) {};
MyTech.prototype.getSrc = function() { return ''; };
MyTech.prototype.getCurrentTime = function() { return 0; };
MyTech.prototype.setCurrentTime = function(t) {};
MyTech.prototype.getDuration = function() { return 0; };
MyTech.prototype.getVolume = function() { return 1; };
MyTech.prototype.setVolume = function(v) {};
MyTech.prototype.isMuted = function() { return false; };
MyTech.prototype.setMuted = function(m) {};
MyTech.prototype.isPaused = function() { return true; };
MyTech.prototype.on = function(type, fn) { return this; };
MyTech.prototype.off = function(type, fn) { return this; };
MyTech.prototype.destroy = function() {};

LegacyPlayer.registerTech('mytech', MyTech);

LegacyPlayer.bootstrap({
  el: '#player',
  src: 'my://resource',
  config: { techOrder: ['mytech', 'native'] }
});
```

Opcional para calidad en panel: `getQualities()` y `setQuality(id)`.

Sincronizar registry tras cargar script externo:

```javascript
LegacyPlayer.syncTechRegistry();
```

## Constantes

```javascript
LegacyPlayer.VERSION; // '1.0.0'
LegacyPlayer.detectSourceType(url); // 'youtube' | 'native' | ...
LegacyPlayer.config.resolve({ profile: 'ie8' });
```

## Referencias

- [DEVICE-PROFILES.md](./DEVICE-PROFILES.md)
- [VERSION-1.0.0.md](../.cursor/docs/versions/VERSION-1.0.0.md)
