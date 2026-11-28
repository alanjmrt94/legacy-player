# Legacy Player v0.1.0

**Fecha:** junio 2026  
**Estado:** versión inicial del núcleo

## Resumen

Primera versión funcional del reproductor unificado. Establece la arquitectura de techs, perfiles de configuración y la demo web básica.

## Características incluidas

### Núcleo

- `LegacyPlayer` con API tipo HTML5 Video:
  - `play()`, `pause()`, `src()`, `currentTime()`, `volume()`, `muted()`, `duration()`, `paused()`
  - Eventos: `ready`, `play`, `pause`, `ended`, `timeupdate`, `error`, etc.
- Registro de techs extensible: `LegacyPlayer.registerTech()`.

### Techs

| Tech | Descripción |
|------|-------------|
| `native` | Reproducción HTML5 `<video>` para archivos locales y URLs directas |
| `youtube` | YouTube iframe API (`YT.Player`) |

### Configuración

- Perfiles: `minimal`, `ie8`, `samsung-tv`.
- Opciones: `preload`, `controls`, `autoplay`, `techOrder`, `ui.*`, `memory.*`.

### Utilidades

- `LegacyUtils.detectSourceType()` — detecta YouTube vs nativo.
- `LegacyUtils.extractYouTubeId()` — extrae ID de URL YouTube.
- `LegacyUtils.loadYouTubeIframeApi()` — carga única de la iframe API.

### Infraestructura

- Build concatenado: `dist/legacy-player.js` / `.min.js`.
- `npm start` — instala, compila y sirve en localhost:3000.
- Código histórico archivado en documentación ([SAMSUNG-LEGACY-REFERENCE.md](./SAMSUNG-LEGACY-REFERENCE.md)); html5-youtube vive en `src/polyfills/vendor/`.

## Limitaciones conocidas (v0.1.0)

- [ ] Sin barra de controles propia (dependía de `<video controls>` o controles de YouTube)
- [ ] Sin navegación por teclado / control remoto integrada
- [ ] Perfil `ie8` sin carga automática de polyfills en el núcleo
- [ ] Sin tests automatizados del núcleo
- [ ] Sin temas visuales diferenciados

> Resueltas en v0.2.0 — ver [VERSION-0.2.0.md](./VERSION-0.2.0.md)

## Uso mínimo

```html
<div id="player"></div>
<script src="dist/legacy-player.js"></script>
<script>
  var player = LegacyPlayer({
    el: '#player',
    src: 'https://www.youtube.com/watch?v=KFstP0C9sVk',
    config: { profile: 'minimal' }
  });
</script>
```

## Archivos principales

```
src/legacy-player.js
src/config.js
src/utils.js
src/techs/native-tech.js
src/techs/youtube-tech.js
index.html
```

## Siguiente versión

Ver [VERSION-0.2.0.md](./VERSION-0.2.0.md) para la Fase 1 completada.
