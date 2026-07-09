# Plan de desarrollo — Legacy Player

**Última actualización:** julio 2026 (v1.0.1)  
**Estado:** v1.0.x en producción; backlog post-1.0 y Samsung TV  
**Repositorio público:** https://github.com/alanjmrt94/legacy-player

Documento maestro del roadmap. Los hitos cerrados viven en [CHANGELOG.md](../CHANGELOG.md) y `docs/VERSION-*.md`.

Fragmentos de código de prototipos Samsung archivados: [SAMSUNG-LEGACY-REFERENCE.md](./SAMSUNG-LEGACY-REFERENCE.md).

---

## Resumen por fases

| Fase | Tema | Estado |
|------|------|--------|
| 1 | Fundamentos (UI, temas, teclado) | [x] Completada |
| 2 | Fuentes de video (YouTube, Vimeo, HLS, playlists) | [x] Completada |
| 3 | Compatibilidad dispositivos (perfiles, IE8, Android, Samsung) | [x] Código listo |
| 4 | Memoria y rendimiento (lazy-load, ultra-minimal) | [x] Completada |
| 5 | Config, i18n, subtítulos, panel ajustes | [x] Completada |
| 6 | Distribución Samsung TV (widget, empaquetado) | [ ] Pendiente |
| 7 | Validación hardware real | [ ] Pendiente |
| 8 | Mejoras desde prototipo Samsung (archivado) | [ ] Ver abajo |
| 9 | App Samsung TV UN40ES6800 | [ ] Investigación |

---

## Criterios v1.0.0 — estado

- [x] Documentación en español
- [x] Peso &lt; 80 KB gzip (~24 KB full)
- [x] Perfiles IE8 / Android 4 / Samsung (código)
- [x] Favicon e iconos (`dist/icon_base.png` + `npm run icons`)
- [ ] Pruebas en hardware real (Android 4.4+, Samsung TV, IE8)

Ver [VERSION-1.0.0.md](./VERSION-1.0.0.md) y [VERSION-1.0.1.md](./VERSION-1.0.1.md).

---

## Pendiente post-1.0 (general)

- [ ] Validación en **Android 4.4+**
- [ ] Validación en **Samsung TV físico** (Orsay / Tizen)
- [ ] Validación en **IE8 real** (no solo emulación)
- [ ] SDK Cast completo (hoy: eventos `castrequest` / `castunavailable`)
- [ ] DLNA (fuera de alcance web estándar; stack nativo)
- [ ] CI BrowserStack / Sauce con credenciales en GitLab

---

## Fase 6 — Widget Samsung Smart TV

Requerido para instalación en launcher de TV (no solo abrir URL en navegador).

- [ ] Esqueleto `config.xml` Orsay (Maple 2012–2014)
- [ ] Esqueleto `config.xml` Tizen 2.x+
- [ ] Guía empaquetado `.wgt` y despliegue USB / servidor de apps
- [ ] Iconos del widget desde `dist/icon_base.png` (tamaños Samsung)
- [ ] Documentar en [DEVICE-PROFILES.md](./DEVICE-PROFILES.md)

El prototipo histórico **no** incluía widget; solo HTML estático por HTTP LAN (ver [SAMSUNG-LEGACY-REFERENCE.md](./SAMSUNG-LEGACY-REFERENCE.md)).

---

## Fase 8 — Mejoras desde prototipo Samsung (archivado)

Resumen de investigación (jul 2026). Código útil preservado en [SAMSUNG-LEGACY-REFERENCE.md](./SAMSUNG-LEGACY-REFERENCE.md).

### Ya absorbido por Legacy Player v1.0.x

- [x] Perfiles `samsung-orsay`, `samsung-tizen`, `samsung-tv`
- [x] YouTube sin Video.js — `src/techs/youtube-tech.js`
- [x] Polyfills tier Orsay — `src/polyfills/loader.js`
- [x] Teclas media TV — `src/ui/remote.js`
- [x] Tema TV — `src/css/legacy-player.css`
- [x] Demo LAN MP4 — `examples/samsung-tv-lan-demo.html`
- [x] HLS nativo Tizen — `src/techs/hls-tech.js`

### Mejoras a portar (backlog)

#### 8.1 — Navegación D-pad en controles (alta)

- [ ] Modo `ui.tvNavigation: true` (perfiles `samsung-*`): flechas → foco entre botones
- [ ] Enter (13) activa botón enfocado
- [ ] Seek con teclas media (412/417) ya mapeadas en `remote.js`

#### 8.2 — Demo pistas WebVTT / capítulos (media)

- [ ] `examples/samsung-tv-tracks-demo.html`
- [ ] Validar subtítulos en Orsay (WebVTT puede no ser nativo)

#### 8.3 — Documentación Orsay bootstrap (media)

- [ ] Checklist Maple/Orsay en [DEVICE-PROFILES.md](./DEVICE-PROFILES.md)
- [ ] Comparar con tier `orsay` actual

#### 8.4 — Fuentes HTTP en LAN (media)

- [ ] Documentar en [TRANSCODING.md](./TRANSCODING.md): `http://IP-LAN/video.mp4` en Orsay antiguo

#### 8.5 — Build ES3 explícito (baja)

- [ ] Solo si Maple rechaza bundles actuales — ver notas es3ify en referencia Samsung

#### 8.6 — Polyfills extra del prototipo (baja)

- [ ] jQuery, selectivizr, respond.js, etc. — solo si un modelo concreto lo exige

#### 8.7 — React / Video.js (no portar)

- [x] Descartado — [DEPRECATED.md](./DEPRECATED.md)

---

## Fase 9 — Compilar app para Samsung UN40ES6800

**Modelo objetivo:** Samsung **UN40ES6800** (serie ES6800, ~2013, Smart Hub, 1080p).

- [ ] Confirmar plataforma del modelo: **Orsay (Maple)** vs transición Tizen — UA y año de firmware
- [ ] Identificar SDK / IDE Samsung vigente para ese año (Samsung Smart TV SDK, empaquetado `.wgt`)
- [ ] Requisitos de firma, certificado de desarrollador y modo «developer» en la TV
- [ ] Probar perfil `samsung-orsay` empaquetado como widget vs URL LAN (`examples/samsung-tv-lan-demo.html`)
- [ ] Validar códecs: H.264 Main en MP4 progresivo; límites de resolución/bitrate en 40" 1080p
- [ ] Documentar flujo: build → copiar `dist/` + `index.html` al paquete widget → instalar vía USB o servidor de apps
- [ ] Registrar resultados en [DEVICE-PROFILES.md](./DEVICE-PROFILES.md) (sección UN40ES6800)

**Nota:** La ES6800 no expone APIs web modernas; esperar motor Maple, memoria limitada y preferencia por HTTP LAN para MP4.

---

## Artefactos en git vs `.gitignore`

| Ruta | ¿Versionar? | Motivo |
|------|-------------|--------|
| `src/` | Sí | Código fuente |
| `dist/*.js`, `dist/techs/` | Sí (por ahora) | Despliegue en TV sin Node/npm |
| `dist/icon_base.png` | Sí | Fuente del icono |
| `favicon.ico` | Sí | Favicon multi-resolución (16/32/48) |
| `dist/icons/*.png` | Sí | PNGs de referencia; `npm run icons` solo crea faltantes |

---

## Comandos de desarrollo

```bash
./run              # build → test:legacy → serve :3000
npm run icons      # solo genera favicon/icons faltantes
npm run icons:force  # regenerar todo desde icon_base.png
npm run test       # unit + Playwright
npm run size       # peso gzip
```

---

## Referencias cruzadas

- [PUBLISHING.md](./PUBLISHING.md) — GitHub público, clone, push, distribución
- [SAMSUNG-LEGACY-REFERENCE.md](./SAMSUNG-LEGACY-REFERENCE.md) — código archivado de prototipos
- [DEVICE-PROFILES.md](./DEVICE-PROFILES.md) — perfiles Samsung
- [ICONS.md](./ICONS.md) — favicon legacy
- [POLYFILLS-AUDIT.md](./POLYFILLS-AUDIT.md) — IE8 / Orsay
- [API.md](./API.md) — API pública v1.0.x
