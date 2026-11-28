# Legacy Player v0.7.0 — Camino B completo

**Fecha:** junio 2026  
**Estado:** Fase 5 parcial + Dailymotion + bundle split

## Resumen

Consolida el roadmap **v0.6.x / Camino B**:

| Item | Estado |
|------|--------|
| WebVTT + config JSON | ✅ (desde v0.6.0) |
| Dailymotion | ✅ tech + detección |
| Bundle split ultra-minimal | ✅ `legacy-player.minimal.js` + `dist/techs/` |
| Panel de ajustes (volumen, CC, calidad) | ✅ `LegacyUISettings` |
| i18n ES/EN | ✅ `LegacyI18n` |
| Logo / branding | ✅ `ui.logo` |

## WebVTT + config JSON

Ver también [VERSION-0.6.0.md](./VERSION-0.6.0.md).

```javascript
LegacyPlayer.bootstrapFromConfig({
  el: '#player',
  configUrl: 'site/demos/config-demo.json'
});
```

Demo: `?config=site/demos/config-demo.json`

Video de prueba: [Big Buck Bunny (Blender)](https://download.blender.org/peach/bigbuckbunny_movies/) — `BigBuckBunny_640x360.m4v`. Catálogo: `site/demos/media-urls.json`.

## Dailymotion

Detección automática de URLs `dailymotion.com/video/…` y `dai.ly/…`.

```javascript
player.src('https://www.dailymotion.com/video/x7tfy3');
```

Config:

```javascript
features: { dailymotion: true },
techOrder: [..., 'dailymotion'],
dailymotion: { apiScript: 'https://api.dmcdn.net/all.js' }
```

## Bundle split (ultra-minimal)

| Archivo | Contenido |
|---------|-----------|
| `dist/legacy-player.minimal.min.js` | utils, config, native, núcleo — **sin** techs externas ni UI |
| `dist/legacy-player.min.js` | Bundle completo |
| `dist/techs/youtube.js` | YouTube + compat |
| `dist/techs/vimeo.js` | Vimeo |
| `dist/techs/dailymotion.js` | Dailymotion |
| `dist/techs/hls.js` | HLS |
| `dist/techs/flash.js` | Flash IE8 |

Perfil `minimal` con `memory.splitTechBundles: true` carga techs bajo demanda.

Demo minimal: [site/demos/ultra-minimal.html](../site/demos/ultra-minimal.html)

```bash
npm run size   # compara full vs minimal (gzip)
```

## Panel de ajustes

Botón **⚙** en la barra (si `ui.settingsPanel !== false`):

- Volumen
- Selector de subtítulos (WebVTT)
- Calidad (auto en native; extensible por tech)

## i18n ES / EN

```javascript
config: { ui: { lang: 'en' } }  // 'es' por defecto
```

Strings en `src/ui/i18n.js`; controles y panel usan `LegacyI18n.t()`.

## Logo / branding

```javascript
config: {
  ui: {
    logo: {
      src: 'logo.png',
      alt: 'Mi marca',
      url: 'https://ejemplo.com',
      position: 'top-left'  // top-right
    }
  }
}
```

## API nueva

- `player.qualities()` / `player.quality(id)`
- `LegacyPlayer.syncTechRegistry()`

## Tests

```bash
npm test
```

Cubre: Dailymotion detect, i18n, textTracks, parseExternal, playlist.

## Pendiente v0.9+

- [ ] Validación en hardware real (IE8, Android 4.4, Samsung TV)
- [ ] Widget Samsung Smart TV (Fase 6)
