# Legacy Player v1.0.0 — Release de producción

**Fecha:** julio 2026  
**Estado:** Hito v1.0.0 del plan original

## Criterios v1.0.0

- [x] Documentación en español — CHANGELOG, VERSION-*.md, API, perfiles, transcodificación
- [x] Peso &lt; 80 KB gzip (bundle full) — ~23 KB gzip (`npm run size`)
- [x] IE8+ / Android 4 / Samsung TV (código) — perfiles y polyfills
- [ ] Pruebas hardware real — validación manual del mantenedor pendiente
- [x] Favicon — `favicon.ico` en la raíz del proyecto (junto a `index.html`)

## Novedades v1.0.0

### Detección automática de perfil

- [x] `LegacyPlatform.detectCapabilities()` — touch, HTML5, HLS nativo, TV-like (`matchMedia`), memoria baja
- [x] Perfil `auto` refina sugerencia con UA + features
- [x] API: `LegacyPlayer.detectCapabilities()`

### Modos parciales (backlog integrado)

- [x] Picture-in-Picture — parcial: `features.pip`, botón PiP si soportado
- [x] Chromecast — parcial (eventos): `features.cast`, `ui.showCast`
- [x] Kiosk / señalización — parcial: `kiosk.enabled`, `playlist.loop`
- [x] Solo audio — parcial: `ui.audioOnly`
- [x] ARIA control remoto — mejorado: `aria-pressed`, `aria-live`, foco en toolbar
- [x] Calidad YouTube API — `availableQualities()`, `quality()`
- [x] Plugins / techs — documentado en [API.md](../../docs/API.md) (`registerTech`)

### Correcciones

- [x] Eliminado `var self` no usado en `_ensureTechLoaded` (warning uglify)
- [x] Favicon: `<link rel="icon" href="favicon.ico">` en `index.html`

## Favicon

- [x] `favicon.ico` en la raíz — multi-resolución **16×16, 32×32, 48×48** generado con `npm run icons`
- [x] Fuente: `dist/icon_base.png` — ver [ICONS.md](../../docs/ICONS.md)
- [x] `<link rel="shortcut icon">` + `<link rel="icon">` en `index.html` (IE8)

## Peso del bundle (referencia)

```bash
npm run size
```

| Bundle | gzip (v1.0.0) |
|--------|----------------:|
| `legacy-player.min.js` | ~23 KB |
| `legacy-player.minimal.min.js` | ~13 KB |

Ver [BUNDLE-SIZE.md](../../docs/BUNDLE-SIZE.md).

## Pendiente post-1.0

- [ ] Validación en **Android 4.4+**
- [ ] Validación en **Samsung TV físico** (Orsay / Tizen / Maple)
- [ ] Validación en **IE8 real** (no solo emulación)
- [ ] SDK Cast completo (opcional)
- [ ] Widget Samsung Smart TV (Fase 6)
- [ ] DLNA (requiere stack nativo; fuera de alcance web)

## Referencias

- [CHANGELOG.md](../CHANGELOG.md)
- [API.md](../../docs/API.md)
- [CI.md](../../docs/CI.md)
