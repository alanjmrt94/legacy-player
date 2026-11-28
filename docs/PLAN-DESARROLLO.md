# Plan de desarrollo — Legacy Player

**Última actualización:** noviembre 2026 (v1.3.0 + P2 deuda)  
**Estado:** v1.3.0; emulador SDK 4.1 (app/D-pad OK, video EMP no); hardware TV/Android/IE8 **bloqueado**  
**Backlog activo (local):** [plan.pending.md](../.cursor/plans/plan.pending.md)  
**Remoto:** `package.json` → `repository.url`

Documento maestro del roadmap. Los hitos cerrados viven en [CHANGELOG.md](../CHANGELOG.md) y [`.cursor/docs/versions/`](../.cursor/docs/versions/). Artefactos: [DIST.md](./DIST.md). Backlog: [plan.pending.md](../.cursor/plans/plan.pending.md). Docs internos Cursor: [`.cursor/docs/`](../.cursor/docs/).

Fragmentos de código de prototipos Samsung archivados: [SAMSUNG-LEGACY-REFERENCE.md](../.cursor/docs/SAMSUNG-LEGACY-REFERENCE.md).  
IE Ability vs IE8 real: [TESTING-IE-LEGACY.md](../.cursor/docs/TESTING-IE-LEGACY.md). TLS/LAN: [SSL-TLS-LAN.md](./SSL-TLS-LAN.md).

---

## Resumen por fases

| Fase | Tema | Estado |
|------|------|--------|
| 1 | Fundamentos (UI, temas, teclado) | [x] Completada |
| 2 | Fuentes de video (YouTube, Vimeo, HLS, playlists) | [x] Completada |
| 3 | Compatibilidad dispositivos (perfiles, IE8, Android, Samsung) | [x] Código listo |
| 4 | Memoria y rendimiento (lazy-load, ultra-minimal) | [x] Completada |
| 5 | Config, i18n, subtítulos, panel ajustes | [x] Completada |
| 6 | Distribución Samsung TV (widget, empaquetado) | [x] Esqueleto + emulador |
| 7 | Validación hardware real | [ ] TV / Android / IE8; emulador Orsay cerrado (sin frames) |
| 8 | Mejoras desde prototipo Samsung (archivado) | [x] Código y docs; ver condicionales |
| 9 | App Samsung TV UN40ES6800 | [x] Investigación documentada |

---

## Criterios v1.0.0 — estado

- [x] Documentación en español
- [x] Peso &lt; 80 KB gzip (~24 KB full)
- [x] Perfiles IE8 / Android 4 / Samsung (código)
- [x] Favicon e iconos (`dist/icon_base.png` + `npm run icons`)
- [ ] Pruebas en hardware real (Android 4.4+, Samsung TV, IE8)

Ver [VERSION-1.0.0.md](../.cursor/docs/versions/VERSION-1.0.0.md), [VERSION-1.0.1.md](../.cursor/docs/versions/VERSION-1.0.1.md), [VERSION-1.1.0.md](../.cursor/docs/versions/VERSION-1.1.0.md), [VERSION-1.2.0.md](../.cursor/docs/versions/VERSION-1.2.0.md) y [VERSION-1.3.0.md](../.cursor/docs/versions/VERSION-1.3.0.md).

---

## Pendiente post-1.0 (general)

- [!] Validación en **Android 4.4+** → [plan.pending.md](../.cursor/plans/plan.pending.md)
- [!] Validación en **Samsung TV físico** (Orsay / Tizen) → plan.pending
- [!] Validación en **IE8 real** (no solo emulación) → plan.pending
- [x] Cast **sender** web (`loadCastSender` + sesión); receiver Cast app → fuera / pending
- [!] DLNA (fuera de alcance web estándar; stack nativo) → plan.pending
- [x] CI BrowserStack / Sauce: jobs listos ([CI.md](./CI.md)); credenciales solo en CI masked
- [x] Política `dist/` versionado + `npm run check:dist` ([DIST.md](./DIST.md))

---

## Fase 6 — Widget Samsung Smart TV

Requerido para instalación en launcher de TV (no solo abrir URL en navegador).

- [x] Esqueleto `config.xml` Orsay (Maple 2012–2014) — `platforms/samsung/orsay/config.xml`
- [x] Esqueleto `config.xml` Tizen 2.x+ — `platforms/samsung/tizen/config.xml`
- [x] Guía empaquetado (ZIP Orsay / `.wgt` Tizen) y despliegue USB / servidor de apps — [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md)
- [x] Iconos del widget desde `dist/icon_base.png` (tamaños Samsung) — `npm run icons`
- [x] Documentar en [DEVICE-PROFILES.md](./DEVICE-PROFILES.md)
- [x] Emulador SDK 4.1 (VirtualBox) y script de cero — [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md), `npm run emulator:install`

El prototipo histórico **no** incluía widget; solo HTML estático por HTTP LAN (ver [SAMSUNG-LEGACY-REFERENCE.md](../.cursor/docs/SAMSUNG-LEGACY-REFERENCE.md)).

---

## Fase 7 — Validación

- [x] **Emulador** Samsung Smart TV SDK 4.1 (OVA 2013): VM, UI, Open App, D-pad. **Video MP4 no pinta** (EMP `E0003`) — [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md#video-en-el-emulador-41-emp)
- [ ] Televisor **UN40ES6800** físico (prioridad: ZIP + HTTP LAN Range)
- [ ] Android 4.4+ físico
- [ ] IE8 real

Próximos pasos detallados: [SAMSUNG-EMULATOR.md — Próximos pasos](./SAMSUNG-EMULATOR.md#próximos-pasos).

---

## Fase 8 — Mejoras desde prototipo Samsung (archivado)

Resumen de investigación (jul 2026). Código útil preservado en [SAMSUNG-LEGACY-REFERENCE.md](../.cursor/docs/SAMSUNG-LEGACY-REFERENCE.md).

### Ya absorbido por Legacy Player v1.0.x

- [x] Perfiles `samsung-orsay`, `samsung-tizen`, `samsung-tv`
- [x] YouTube sin Video.js — `src/techs/youtube-tech.js`
- [x] Polyfills tier Orsay — `src/polyfills/loader.js`
- [x] Teclas media TV — `src/ui/remote.js`
- [x] Tema TV — `src/css/legacy-player.css`
- [x] Demo LAN MP4 — `site/demos/samsung-tv-lan-demo.html`
- [x] HLS nativo Tizen — `src/techs/hls-tech.js`

### Mejoras a portar (backlog)

#### 8.1 — Navegación D-pad en controles (alta)

- [x] Modo `ui.tvNavigation: true` (perfiles `samsung-*`): flechas → foco entre botones
- [x] Enter (13) activa botón enfocado
- [x] Seek con teclas media (412/417) ya mapeadas en `remote.js`

#### 8.2 — Demo pistas WebVTT / capítulos (media)

- [x] `site/demos/samsung-tv-tracks-demo.html`
- [ ] Validar subtítulos en Orsay (WebVTT puede no ser nativo; el demo lo avisa)

#### 8.3 — Documentación Orsay bootstrap (media)

- [x] Checklist Maple/Orsay en [DEVICE-PROFILES.md](./DEVICE-PROFILES.md)
- [x] Comparar con tier `orsay` actual

#### 8.4 — Fuentes HTTP en LAN (media)

- [x] Documentar en [TRANSCODING.md](./TRANSCODING.md): `http://IP-LAN/video.mp4` en Orsay antiguo

#### 8.5 — Build ES3 explícito (baja)

- [ ] Solo si Maple rechaza bundles actuales — ver notas es3ify en referencia Samsung

#### 8.6 — Polyfills extra del prototipo (baja)

- [ ] jQuery, selectivizr, respond.js, etc. — solo si un modelo concreto lo exige

#### 8.7 — React / Video.js (no portar)

- [x] Descartado — [DEPRECATED.md](./DEPRECATED.md)

---

## Fase 9 — Compilar app para Samsung UN40ES6800

**Modelo objetivo:** Samsung **UN40ES6800** (serie ES6800, ~2013, Smart Hub, 1080p).

- [x] Plataforma del modelo documentada: **Orsay (Maple)**, serie ES 2012 — falta leer UA y firmware en el equipo
- [x] SDK / empaquetado identificado: Smart TV SDK 4.1 + OVA 2013 (VirtualBox); `.wgt` es Tizen — [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md), [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md)
- [x] Firma y modo desarrollador documentados (sideload sin certificado de tienda; Seller Office solo para la tienda)
- [x] Probar perfil `samsung-orsay` como widget en el **emulador** 4.1 (abre, D-pad; **sin frames** por EMP)
- [ ] Mismo widget en **TV física** + HTTP LAN Range
- [ ] Validar códecs en el equipo físico: partir de H.264 Baseline/Main, AAC-LC, MP4 progresivo
- [x] Flujo documentado: `npm run emulator:install` o `npm run build` → `npm run widget` → `dist/widgets/orsay` → USB / servidor de apps
- [x] Resultados de la investigación en [DEVICE-PROFILES.md](./DEVICE-PROFILES.md) (sección UN40ES6800)

**Nota:** La ES6800 no expone APIs web modernas; esperar motor Maple, memoria limitada y preferencia por HTTP LAN para MP4.

---

## Artefactos en git vs `.gitignore`

Política completa: [DIST.md](./DIST.md) (artefactos versionados + `npm run check:dist`).

| Ruta | ¿Versionar? | Motivo |
|------|-------------|--------|
| `src/` | Sí | Código fuente |
| `dist/*.js`, `dist/techs/` | Sí | TV sin Node; CI `npm run check:dist` |
| `dist/icon_base.png` | Sí | Fuente del icono |
| `site/favicon.ico` | Sí | Favicon multi-resolución (16/32/48) |
| `dist/icons/*.png` | Sí | PNGs de referencia; `npm run icons` solo crea faltantes |
| `dist/widgets/` | No | `npm run widget` |
| `emulator/*.zip`, `emulator/*.tar.gz` | No | SDK Samsung ~1 GB (`.gitignore`) |
| `emulator/sdk-4.1/` | No | Extracción local del SDK / OVA |
| `platforms/samsung/` | Sí | Fuente widget Orsay/Tizen |
| `platforms/samsung/orsay/http-bases.js` | No | IP LAN del host; versionar `http-bases.example.js` |
| `site/` (+ `site/demos/`) | Sí | Playground + demos HTML/JSON |

---

## Comandos de desarrollo

```bash
./run              # build → test:legacy → serve :3000
npm run icons      # solo genera favicon/icons faltantes (incluye launcher Samsung)
npm run widget     # dist/widgets/orsay y dist/widgets/tizen (después de build)
npm run emulator:install   # VirtualBox + SDK 4.1 + VM (ZIP en emulator/)
npm run emulator:run       # arrancar emulador
npm run test       # unit + Playwright
npm run size       # peso gzip
npm run check:dist # drift dist/ tras build (CI)
```

---

## Referencias cruzadas

- [DIST.md](./DIST.md) — política `dist/` versionado
- [CI.md](./CI.md) — pipeline, credenciales opcionales, Testem
- [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md) — widget Orsay / Tizen
- [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md) — SDK 4.1, VM VirtualBox (1 GB, VBoxVGA, Hint 1280×800, Additions 4.1)
- [VERSION-1.3.0.md](../.cursor/docs/versions/VERSION-1.3.0.md)
- [VERSION-1.2.0.md](../.cursor/docs/versions/VERSION-1.2.0.md)
- [VERSION-1.1.0.md](../.cursor/docs/versions/VERSION-1.1.0.md)
- [PUBLISHING.md](./PUBLISHING.md) — GitHub público, clone, push, distribución
- [SAMSUNG-LEGACY-REFERENCE.md](../.cursor/docs/SAMSUNG-LEGACY-REFERENCE.md) — código archivado de prototipos
- [DEVICE-PROFILES.md](./DEVICE-PROFILES.md) — perfiles Samsung
- [TESTING-IE-LEGACY.md](../.cursor/docs/TESTING-IE-LEGACY.md) — IE Ability vs IE8 real
- [SSL-TLS-LAN.md](./SSL-TLS-LAN.md) — HTTP LAN / proxy TLS
- [ICONS.md](./ICONS.md) — favicon legacy
- [POLYFILLS-AUDIT.md](../.cursor/docs/POLYFILLS-AUDIT.md) — IE8 / Orsay
- [API.md](./API.md) — API pública v1.3.0
