# Legacy Player

Reproductor de video web pensado para navegadores y dispositivos antiguos: Internet Explorer 7–9, Android 4/5 y Samsung Smart TV.

**Versión actual:** 0.7.0 — ver [CHANGELOG.md](CHANGELOG.md) y [docs/VERSION-0.7.0.md](docs/VERSION-0.7.0.md)

## Metas del proyecto

- [x] Reproducir videos locales (MP4 y formatos soportados por el dispositivo)
- [x] Reproducir videos por URL directa
- [x] Reproducir YouTube y otras plataformas — YouTube, Vimeo, Dailymotion
- [ ] Compatibilidad con IE 7/8/9 — IE8 con compat + Flash MP4; falta prueba real IE7/9
- [ ] Bajo uso de memoria (configurable) — Fase 4: lazy-load APIs, perfil `ultra-minimal`, `memory.*`
- [x] API tipo HTML5 Video emulada
- [x] Interfaz y opciones configurables — controles y temas v0.2

Ver progreso detallado en [PLAN-DESARROLLO.md](PLAN-DESARROLLO.md).

## Inicio rápido

```bash
npm start
```

Abre en Firefox o Chrome: `http://localhost:3000/?profile=auto`

Perfiles: `minimal` · `ultra-minimal` · `android-legacy` · `samsung-orsay` · `samsung-tizen` · `samsung-tv` · `ie8` · `auto`

Modo offline (localhost): `?offline=1`

Config JSON externa: `?config=examples/config-demo.json` (subtítulos WebVTT)

### Perfiles

| Perfil | Tema | Uso |
|--------|------|-----|
| `minimal` | `minimal` | Escritorio, bajo consumo |
| `ultra-minimal` | (ninguno) | Solo `<video>` nativo, sin UI custom |
| `android-legacy` | `minimal` | WebView Android 4/5, táctil |
| `samsung-orsay` | `tv` | Samsung TV 2011–2014 (Orsay) |
| `samsung-tizen` | `tv` | Samsung Tizen 2.x+ |
| `samsung-tv` | `tv` | Smart TV genérico |
| `ie8` | `default` | IE7/8 (YouTube SWF + Flash MP4) |
| `auto` | (detecta) | Elige perfil según User-Agent |

Guía completa: [docs/DEVICE-PROFILES.md](docs/DEVICE-PROFILES.md)

## Uso básico

```html
<div id="player"></div>
<link rel="stylesheet" href="src/css/legacy-player.css">
<script src="dist/legacy-player.js"></script>
<script>
  LegacyPlayer.bootstrap({
    el: '#player',
    src: 'https://www.youtube.com/watch?v=KFstP0C9sVk',
    config: {
      profile: 'minimal',
      ui: {
        customControls: true,
        theme: 'minimal',
        keyboard: true
      }
    }
  }, function(err, player) {
    if (!err) { player.on('ready', function() { player.play(); }); }
  });
</script>
```

### Teclado / mando

Espacio play/pausa · ←/→ seek · Shift+←/→ playlist · ↑/↓ volumen · M mute · F fullscreen · Esc salir

## Estructura

```
src/
  legacy-player.js
  config.js, utils.js
  polyfills/loader.js
  techs/          # native, youtube, youtube-compat
  ui/             # controls, remote
  css/
dist/
docs/             # VERSION-0.1.0.md, VERSION-0.2.0.md
examples/
old/              # Archivo histórico
```

## Scripts npm

| Comando | Descripción |
|---------|-------------|
| `npm start` | Instala, compila y sirve en :3000 |
| `npm run build:all` | Genera `dist/legacy-player.js` |
| `npm run test:legacy` | Tests de `LegacyUtils` (Node) |
| `npm run test:browser` | Tests QUnit en navegador (Testem) |
| `npm test` | `test:legacy` + `test:browser` |
| `npm run size` | Tamaño del bundle (ver `docs/BUNDLE-SIZE.md`) |
| `npm run test:youtube` | Tests del fork en `old/` |
| `npm run download-video` | MP4 de prueba en `examples/` |

## Documentación de versiones

- [v0.1.0 — núcleo inicial](docs/VERSION-0.1.0.md)
- [v0.7.0 — Camino B: Dailymotion, split, i18n, logo](docs/VERSION-0.7.0.md)
- [v0.5.0 — Fase 4 + tests navegador + playlist](docs/VERSION-0.5.0.md)
- [v0.4.2 — playlist en controles](docs/VERSION-0.4.2.md)
- [Plan de desarrollo](PLAN-DESARROLLO.md)

## IE 7/8

En IE real, `LegacyPlayer.bootstrap` con `profile: 'ie8'` carga polyfills y usa `html5-youtube.compat`.

Demo manual archivada: `old/examples/full-player.compat.html`

## Licencia

MIT — incluye código derivado de [html5-youtube.js](https://github.com/ginpei/html5-youtube.js) (Ginpei, MIT).
