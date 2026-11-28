# Legacy Player v0.2.0 — Fase 1

**Fecha:** junio 2026  
**Estado:** Fase 1 (Fundamentos) completada

## Resumen

Añade interfaz de controles propia, temas configurables, navegación por teclado/control remoto, compatibilidad IE8 integrada en el flujo de arranque y tests básicos del núcleo.

## Novedades respecto a v0.1.0

### 1.1 — UI de controles propia

Barra inferior integrada (`LegacyUIControls`) con:

- Play / Pausa
- Tiempo actual / duración
- Barra de progreso (seek)
- Mute / volumen
- Pantalla completa (con prefijos vendor)

Activada por defecto con `ui.customControls: true`. Desactivar para usar controles nativos del `<video>` o del iframe YouTube:

```javascript
config: {
  ui: { customControls: false }
}
```

### 1.2 — Temas CSS

| Tema | Perfil típico | Descripción |
|------|---------------|-------------|
| `default` | General | Barra oscura estándar |
| `minimal` | `minimal` | Controles compactos, menos chrome |
| `tv` | `samsung-tv` | Botones grandes, foco visible para control remoto |

```javascript
config: {
  ui: { theme: 'tv', largeControls: true }
}
```

Clases aplicadas al contenedor: `lp-theme-{theme}`, `lp-large-controls`, `lp-has-controls`.

### 1.3 — Teclado y control remoto

`LegacyUIRemote` escucha teclas globales y en la barra de controles:

| Tecla | Acción |
|-------|--------|
| Espacio / K | Play / Pausa |
| ← / → | Seek ±5 segundos |
| ↑ / ↓ | Volumen ±5 % |
| M | Mute |
| F | Pantalla completa |
| Esc / 10009 | Salir de pantalla completa (10009 = Back en algunas TVs) |
| Tab | Ciclar foco entre controles |

Desactivar: `ui.keyboard: false`.

### 1.4 — Compatibilidad IE8

`LegacyPlayer.bootstrap()` carga polyfills solo cuando:

- `config.profile === 'ie8'` **y**
- el navegador es IE ≤ 8 (`LegacyUtils.isLegacyIE()`)

Scripts de YouTube compat en `src/polyfills/vendor/`. En IE8 real se usa `LegacyYouTubeCompatTech` (html5-youtube compat).

```javascript
LegacyPlayer.bootstrap({
  el: '#player',
  src: 'https://www.youtube.com/watch?v=KFstP0C9sVk',
  config: { profile: 'ie8' }
}, function(err, player) {
  if (!err) { player.play(); }
});
```

En navegadores modernos con `?profile=ie8` no se cargan polyfills pesados; se usa `YT.Player` normal.

### 1.5 — Tests

```bash
npm run test:legacy
```

Ejecuta `test/legacy-utils-node-test.js` (detección de fuentes, `formatTime`, `extend`, etc.).

### 1.6 — npm start

Ya incluido en v0.1.0; sin cambios funcionales relevantes.

## API nueva / cambiada

| API | Descripción |
|-----|-------------|
| `LegacyPlayer.bootstrap(options, callback)` | Inicializa con polyfills IE8 si aplica |
| `LegacyPlayer.VERSION` | `'0.2.0'` |
| `LegacyPolyfills.loadIfNeeded(config, cb)` | Carga scripts IE8 |
| `LegacyUIControls` | Barra de controles (interno) |
| `LegacyUIRemote` | Teclado / mando (interno) |

## Estructura de archivos (v0.2.0)

```
src/
  polyfills/loader.js
  ui/controls.js
  ui/remote.js
  techs/youtube-compat-tech.js
  css/legacy-player.css   # incluye temas
test/legacy-utils-node-test.js
.cursor/docs/versions/VERSION-0.1.0.md
.cursor/docs/versions/VERSION-0.2.0.md

CHANGELOG.md
```

## Build

El bundle incluye todos los módulos en orden:

```
utils → config → polyfills → techs → ui → legacy-player
```

```bash
npm run build:all
```

## Demo

```bash
npm start
# http://localhost:3000/?profile=minimal
# http://localhost:3000/?profile=samsung-tv
# http://localhost:3000/?profile=ie8
```

## Pendiente para v0.3.0 (Fase 2)

- [ ] Vimeo / Dailymotion
- [ ] HLS opcional
- [ ] Detección `canPlayType`
- [ ] Playlists
- [ ] Tests en navegador (Testem / BrowserStack)

Ver [CHANGELOG.md](../CHANGELOG.md) para el estado actual del proyecto.
