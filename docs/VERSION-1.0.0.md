# Legacy Player v1.0.0 — Release de producción

**Fecha:** julio 2026  
**Estado:** Hito v1.0.0 del plan original

## Criterios v1.0.0

| Criterio | Estado |
|----------|--------|
| Documentación en español | ✅ CHANGELOG, VERSION-*.md, API, perfiles, transcodificación |
| Peso &lt; 80 KB gzip (bundle full) | ✅ ~23 KB gzip (`npm run size`) |
| IE8+ / Android 4 / Samsung TV (código) | ✅ Perfiles y polyfills |
| Pruebas hardware real | ⏳ Pendiente de validación manual del mantenedor |
| Favicon | ✅ Colocar `favicon.ico` en la **raíz del proyecto** (junto a `index.html`) |

## Novedades v1.0.0

### Detección automática de perfil

- `LegacyPlatform.detectCapabilities()` — touch, HTML5, HLS nativo, TV-like (`matchMedia`), memoria baja
- Perfil `auto` refina sugerencia con UA + features
- API: `LegacyPlayer.detectCapabilities()`

### Modos parciales (backlog integrado)

| Función | Estado | Config |
|---------|--------|--------|
| Picture-in-Picture | Parcial | `features.pip`, botón PiP si soportado |
| Chromecast | Parcial (eventos) | `features.cast`, `ui.showCast` |
| Kiosk / señalización | Parcial | `kiosk.enabled`, `playlist.loop` |
| Solo audio | Parcial | `ui.audioOnly` |
| ARIA control remoto | Mejorado | `aria-pressed`, `aria-live`, foco en toolbar |
| Calidad YouTube API | ✅ | `availableQualities()`, `quality()` |
| Plugins / techs | Documentado | [API.md](./API.md) `registerTech` |

### Correcciones

- Eliminado `var self` no usado en `_ensureTechLoaded` (warning uglify)
- Favicon: `<link rel="icon" href="favicon.ico">` en `index.html`

## Favicon

Coloque su archivo en:

```
legacy-player/favicon.ico
```

(misma carpeta que `index.html` y `package.json`).

## Peso del bundle (referencia)

```bash
npm run size
```

| Bundle | gzip (v1.0.0) |
|--------|----------------:|
| `legacy-player.min.js` | ~23 KB |
| `legacy-player.minimal.min.js` | ~13 KB |

Ver [BUNDLE-SIZE.md](./BUNDLE-SIZE.md).

## Pendiente post-1.0

- Validación en **Android 4.4+** y **Samsung TV físico**
- SDK Cast completo (opcional)
- DLNA (requiere stack nativo)

## Referencias

- [CHANGELOG.md](../CHANGELOG.md)
- [API.md](./API.md)
- [CI.md](./CI.md)
