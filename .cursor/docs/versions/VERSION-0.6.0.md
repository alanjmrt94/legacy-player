# Legacy Player v0.6.0 — Fase 5 (Camino B)

**Fecha:** junio 2026  
**Estado:** WebVTT, config JSON externa, fullscreen mejorado

## Resumen

Primera entrega del **Camino B** (Fase 5 parcial):

- **5.4** Subtítulos WebVTT en tech `native`
- **5.1** Config JSON externa (`bootstrapFromConfig`)
- **5.6** Fullscreen cross-browser (`LegacyUtils` + fallback iOS `webkitEnterFullscreen`)

## Subtítulos WebVTT

Solo en reproducción **native** (`<video>` + `<track>`).

```javascript
LegacyPlayer.bootstrap({
  el: '#player',
  src: 'video.mp4',
  textTracks: [
    {
      src: 'subtitles/es.vtt',
      srclang: 'es',
      label: 'Español',
      kind: 'subtitles',
      default: true
    }
  ],
  config: { ui: { showSubtitles: true } }
});

player.textTracks();      // lista de pistas
player.textTrack(0);      // activar pista 0
player.textTrack(-1);     // desactivar
player.hasTextTracks();
```

En la barra: botón **CC** (cicla off → pista 1 → … → off).

También vía config:

```javascript
config: {
  subtitles: {
    enabled: true,
    tracks: [ /* ... */ ]
  }
}
```

## Config JSON externa

```javascript
LegacyPlayer.bootstrapFromConfig({
  el: '#player',
  configUrl: 'site/demos/config-demo.json'
}, function(err, player) {
  if (!err) { player.play(); }
});
```

Demo: `http://localhost:3000/site/?config=site/demos/config-demo.json`

Formato del JSON (completo o solo config):

```json
{
  "profile": "minimal",
  "src": "video.mp4",
  "playlist": [],
  "textTracks": [],
  "config": {
    "ui": { "theme": "minimal" }
  }
}
```

API auxiliar: `LegacyConfig.parseExternal(json)`, `LegacyConfig.loadJson(url, cb)`.

## Fullscreen

Centralizado en `LegacyUtils`:

- `requestFullscreen` / `exitFullscreen` / `toggleFullscreen` / `isFullscreen`
- Prefijos: standard, webkit, moz, ms
- Fallback: `video.webkitEnterFullscreen()` (iOS Safari)

El botón de la barra refleja estado en eventos `fullscreenchange*`.

## Pruebas

```bash
npm run test:legacy
npm run test:browser
npm start
# Subtítulos + config:
# http://localhost:3000/site/?config=site/demos/config-demo.json
```

## Pendiente v0.6.x

- **5.2** Panel de ajustes en UI
- **5.3** i18n (ES/EN)
- **5.5** Logo / branding
- **2.1b** Dailymotion
