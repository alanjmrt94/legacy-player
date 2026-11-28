# Legacy Player v0.3.0 — Fase 2

**Fecha:** junio 2026  
**Estado:** Fase 2 (Fuentes de video) completada

## Resumen

Amplía las fuentes soportadas con **Vimeo**, **HLS** opcional, **detección de codecs**, **playlists** y documentación de transcodificación.

## Novedades

### 2.1 — Vimeo

- Tech `vimeo` con Vimeo Player API (`player.vimeo.com/api/player.js`)
- Detección de URLs `vimeo.com/...` y `player.vimeo.com/video/...`
- Desactivado en perfil `ie8`

### 2.2 — HLS (.m3u8)

- Tech `hls` con lazy-load de [hls.js](https://github.com/video-dev/hls.js)
- HLS nativo en Safari / algunos TVs (`canPlayType('application/vnd.apple.mpegurl')`)
- Activado en perfiles `default` y `samsung-tv`; desactivado en `minimal` e `ie8`
- Buffer configurable: `memory.maxBufferLength` / `hls.maxBufferLength`

### 2.3 — Detección de codec

- `LegacyUtils.canPlaySrc()` y `getMimeTypeForSrc()`
- Evento `formatunsupported` en tech `native`

### 2.4 — Transcodificación

- Documentado en [TRANSCODING.md](../../docs/TRANSCODING.md)

### 2.5 — Playlist

```javascript
LegacyPlayer.bootstrap({
  el: '#player',
  playlist: [
    'https://www.youtube.com/watch?v=aaa',
    'https://vimeo.com/76979871'
  ],
  config: {
    playlist: { autoAdvance: true, loop: false }
  }
});

player.next();
player.prev();
player.playlist(['url1', 'url2'], 0);
player.playlistIndex();
```

## Configuración nueva

```javascript
config: {
  techOrder: ['native', 'hls', 'youtube', 'vimeo'],
  features: {
    hls: true,
    vimeo: true,
    codecCheck: true
  },
  hls: {
    scriptUrl: 'https://cdn.jsdelivr.net/npm/hls.js@1.5.7/dist/hls.min.js',
    maxBufferLength: 30
  },
  playlist: {
    autoAdvance: true,
    loop: false
  }
}
```

## Tests

```bash
npm run test:legacy   # incluye detección Vimeo/HLS
```

## Pendiente (Fase 3+)

- [ ] Dailymotion
- [ ] Tests en navegador (Testem)
- [ ] Lazy-load de techs (no cargar API Vimeo si no se usa)

Ver [CHANGELOG.md](../CHANGELOG.md) para el estado actual del proyecto.
