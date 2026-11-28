# Legacy Player v0.4.0 — Fase 3

**Fecha:** junio 2026  
**Estado:** Fase 3 (Compatibilidad dispositivos) completada

## Resumen

Perfiles dedicados para **Android 4/5**, **Samsung Orsay**, **Samsung Tizen**, **detección automática de plataforma**, **fallback Flash en IE8** y **modo offline** con Service Worker.

## Novedades

### 3.1 — Perfil Android 4/5 (`android-legacy`)

- Techs: `native` + `youtube` (sin HLS ni Vimeo)
- UI táctil (`ui.touchFriendly`)
- `preload: 'none'` y buffer reducido
- Demo: `demos/android-legacy-demo.html`

### 3.2 — Perfil Samsung Orsay (`samsung-orsay`)

- Subset mínimo JS: `native` + `youtube`
- Sin HLS (motor Maple limitado)
- Tema TV, controles grandes, teclas de mando Orsay

### 3.3 — Perfil Samsung Tizen (`samsung-tizen`)

- Basado en aprendizajes del prototipo Samsung (Video.js) sin reutilizar Video.js
- Techs: `native`, `hls`, `youtube`
- HLS nativo en Tizen 2.4+

### 3.4 — Fallback Flash (IE8)

- Tech `flash` con Flowplayer 3 SWF + SWFObject
- Activado en perfil `ie8` para MP4/FLV locales
- Polyfills IE8 cargados de forma condicional

### 3.5 — Modo offline

- `sw.js` — precache de assets estáticos
- `LegacyOffline.register()` — activar con `config.offline.enabled: true`
- Página `offline.html` cuando no hay red
- URL demo: `?offline=1` (requiere HTTPS o localhost)

## Detección automática

```javascript
config: { profile: 'auto' }
```

| User-Agent | Perfil sugerido |
|------------|-----------------|
| IE ≤ 8 | `ie8` |
| Samsung Orsay / Maple | `samsung-orsay` |
| Tizen | `samsung-tizen` |
| Android &lt; 6 | `android-legacy` |
| Otros | `minimal` |

API pública:

```javascript
LegacyPlayer.detectPlatform();
// { platform, device, suggestedProfile, isTV, isLegacyIE, ... }
```

## Archivos locales (IE9+)

```javascript
LegacyUtils.createObjectUrl(file, function(err, url) {
  player.src(url);
});
LegacyUtils.revokeObjectUrl(url);
```

Fallback con `FileReader` (data URL) cuando `URL.createObjectURL` no existe.

## Teclas de mando TV

Ampliadas en `LegacyUIRemote`: 415, 413, 412, 417, 447, 448, 10009, 461.

## Configuración Flash

```javascript
config: {
  features: { flash: true },
  flash: {
    swfUrl: 'https://releases.flowplayer.org/swf/flowplayer-3.2.18.swf'
  }
}
```

## Build

Orden de concatenación actualizado: incluye `platform.js`, `flash-tech.js`, `offline/register.js`.

Ver también [DEVICE-PROFILES.md](../../docs/DEVICE-PROFILES.md).

---

> **v0.4.1** — Parche de estabilización y pruebas manuales: [VERSION-0.4.1.md](./VERSION-0.4.1.md)
