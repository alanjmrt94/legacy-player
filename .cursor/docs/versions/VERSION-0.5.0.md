# Legacy Player v0.5.0 — Fase 4 + tests navegador

**Fecha:** junio 2026  
**Estado:** Fase 4 completada; pruebas manuales confirmadas

## Resumen

Incluye **v0.4.2** (playlist en controles) más **Fase 4** (memoria/lazy-load, perfil ultra-minimal) y **tests automatizados en navegador** (Playwright + QUnit).

## Playlist (desde v0.4.2)

```javascript
LegacyPlayer.bootstrap({
  el: '#player',
  playlist: [
    'https://www.youtube.com/watch?v=aaa',
    'https://www.youtube.com/watch?v=bbb'
  ],
  config: {
    playlist: {
      autoAdvance: true,   // siguiente al terminar
      playOnAdvance: true, // reproducir al pulsar ◀ ▶
      loop: false
    },
    ui: { showPlaylist: true }
  }
});

player.next();
player.prev();
player.currentPlaylistItem();
```

Controles en barra: **◀** `1 / N` **▶** (solo si hay más de un ítem).

## Fase 4 — Memoria y rendimiento

### 4.2 / 4.3 — Lazy-load APIs externas

- `memory.lazyLoadExternalApis: true` (por defecto)
- YouTube, Vimeo, hls.js y polyfills IE8 solo se cargan cuando la tech correspondiente se usa
- Documentado en [BUNDLE-SIZE.md](../../docs/BUNDLE-SIZE.md)

### 4.4 — Buffer HLS

- Ya configurable vía `memory.maxBufferLength` / `hls.maxBufferLength` (sin cambio de API)

### 4.5 — Perfil `ultra-minimal`

- Solo tech `native`, sin UI custom, sin HLS/Vimeo/YouTube en `techOrder`
- URL demo: `?profile=ultra-minimal`

### 4.6 — Comparativa de peso

- [BUNDLE-SIZE.md](../../docs/BUNDLE-SIZE.md) + script `npm run size`

## Tests en navegador

```bash
npm run test:browser   # Playwright + QUnit (Chromium headless)
npm run test:browser:testem   # alternativa Testem si tienes Chrome/Firefox
npm test               # Node + navegador
```

Archivos:

- `test/browser/run-playwright.js`
- `test/testem.json` (opcional)
- `test/browser/legacy-player-test.html`
- `test/browser/legacy-player-spec.js`

## Pruebas manuales confirmadas

| Área | Estado |
|------|--------|
| Demo YouTube + recarga + playlist | OK |
| Controles, CSS, badge v0.4.x | OK |
| Perfiles `minimal` / `auto` | OK |
| Firefox + Cursor IDE | OK |
| `npm start` + `test:legacy` | OK |
| Navegación playlist ◀ ▶ | OK |

## Referencias

- [VERSION-0.4.2.md](./VERSION-0.4.2.md)
- [VERSION-0.4.1.md](./VERSION-0.4.1.md)
- [VERSION-0.4.0.md](./VERSION-0.4.0.md)
- [CHANGELOG.md](../CHANGELOG.md)
