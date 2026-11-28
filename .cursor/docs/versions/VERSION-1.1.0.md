# Legacy Player v1.1.0 — TV: D-pad y widget Samsung

**Fecha:** octubre 2026  
**Estado:** Código, widget, emulador SDK 4.1 y docs. Falta TV / Android / IE8 físicos.

## Cambios

- [x] `ui.tvNavigation` en perfiles `samsung-orsay`, `samsung-tizen` y `samsung-tv`: flechas mueven el foco, Enter activa el botón, clase `.lp-focused`
- [x] Teclas media 412 / 417 siguen haciendo seek
- [x] Esqueleto Orsay (`platforms/samsung/orsay/config.xml`) y Tizen (`platforms/samsung/tizen/config.xml`)
- [x] `npm run widget` → `dist/widgets/`
- [x] Iconos de launcher Samsung desde `dist/icon_base.png`
- [x] Demo `demos/samsung-tv-tracks-demo.html` (WebVTT + capítulos)
- [x] Checklist Orsay y flujo UN40ES6800 en la documentación
- [x] Emulador SDK 4.1 en VirtualBox: UI completo (1024 MB, 64 MB VRAM, VBoxVGA, Hint 1280×800)
- [x] `scripts/install-samsung-emulator.sh` / `npm run emulator:install|setup|run` — de cero si los ZIP están en `emulator/`
- [x] Guía [SAMSUNG-EMULATOR.md](../../docs/SAMSUNG-EMULATOR.md) (descargas history.html, Guest Additions 4.1 vs ISO 7.2)

## Pendiente (requiere hardware o credenciales)

- [ ] Abrir LegacyPlayer en el emulador 4.1 y validar MP4 + D-pad (Open App)
- [ ] Validación en Android 4.4+
- [ ] Validación en Samsung TV físico
- [ ] Validación en IE8 real
- [ ] Ver subtítulos WebVTT en un Orsay real (el demo avisa si no hay `textTracks`)
- [ ] SDK Cast completo
- [ ] DLNA (fuera de alcance web)
- [ ] CI BrowserStack / Sauce con credenciales
- [ ] Build ES3 y polyfills extra: solo si un modelo concreto los exige

## Referencias

- [SAMSUNG-EMULATOR.md](../../docs/SAMSUNG-EMULATOR.md)
- [PLAN-DESARROLLO.md](../../docs/PLAN-DESARROLLO.md)
- [DEVICE-PROFILES.md](../../docs/DEVICE-PROFILES.md)
