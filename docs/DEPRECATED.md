# Componentes deprecados

## `player2/` (Video.js 6) — eliminado en v0.9.0

El prototipo **`player2/`** (Video.js 6.13 + jQuery + polyfills IE8) fue **retirado del repositorio** en la versión **0.9.0**.

### Motivo

- Duplicaba funcionalidad ya integrada en `src/legacy-player.js`
- Cargaba **> 500 KB** de JS (Video.js + polyfills) frente a **~21 KB gzip** del bundle full de Legacy Player
- Dificultaba mantener dos APIs (Video.js vs `LegacyPlayer`)

### Sustituto

| Antes (`player2/`) | Ahora |
|--------------------|-------|
| Video.js + controles | `LegacyUIControls` + `LegacyUISettings` |
| Plugin YouTube | `LegacyYouTubeTech` / `LegacyYouTubeCompatTech` |
| Polyfills IE8 en `player2/` | `src/polyfills/vendor/` + `LegacyPolyfills` |
| Perfil Samsung TV | `profile: 'samsung-tv'` / `samsung-orsay` |
| Demo Samsung | [demos/samsung-tv-demo.html](../demos/samsung-tv-demo.html) |

### Migración mínima

```html
<!-- Antes: player2/index.html -->
<div id="player"></div>
<script src="player2/video.min.js"></script>

<!-- Ahora -->
<div id="js-player"></div>
<script src="dist/legacy-player.min.js"></script>
<script>
  LegacyPlayer.bootstrap({
    el: '#js-player',
    src: 'https://www.youtube.com/watch?v=VIDEO_ID',
    config: { profile: 'samsung-tv' }
  });
</script>
```

### Referencias históricas

Fragmentos del prototipo Video.js Samsung están en [SAMSUNG-LEGACY-REFERENCE.md](../.cursor/docs/SAMSUNG-LEGACY-REFERENCE.md). El código activo está solo en `src/` y `dist/`.

Ver [BUNDLE-SIZE.md](./BUNDLE-SIZE.md) para la comparativa de peso con Video.js.
