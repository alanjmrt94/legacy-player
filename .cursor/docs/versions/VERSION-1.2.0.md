# Legacy Player v1.2.0 — Tech Orsay (SEF) y HTTP Range

**Fecha:** octubre 2026  
**Estado:** Plugin nativo Samsung, D-pad Maple y servidor HTTP Range. Emulador 4.1: app + mando OK, **sin frames** (EMP). Falta TV / Android / IE8 físicos.

## Cambios

- [x] Tech **`orsay`**: `SAMSUNG-INFOLINK-SEF` / `PLAYER` (Maple no usa `<video>` HTML5)
- [x] Perfil `samsung-orsay`: `techOrder` `orsay` → `native` → `youtube`; `features.orsay`; `orsay.httpBase`
- [x] D-pad Maple: ancla `#lp-key-anchor`, códigos `29460` / `29443` / `4` / `5`, `.lp-focused` sin `focus()` en botones
- [x] Widget: LOC / LAN / NAT / Cargar / URL
- [x] HTTP Range en host (`scripts/serve-orsay-media.js`, puerto 3080) y guest (`guest-http.py`)
- [x] Emulador 4.1: Open App y D-pad; video EMP cerrado (`E0003`)

## Pendiente (requiere hardware)

- [ ] MP4 con frames en **UN40ES6800** (sideload ZIP + HTTP LAN Range)
- [ ] Android 4.4+
- [ ] IE8 real
- [ ] UA y firmware del equipo físico
- [ ] WebVTT en Orsay real
- [ ] SDK Cast, DLNA, CI BrowserStack / Sauce
- [ ] Build ES3 / polyfills extra solo si un modelo lo exige

## Referencias

- [SAMSUNG-EMULATOR.md](../../docs/SAMSUNG-EMULATOR.md)
- [SAMSUNG-WIDGET.md](../../docs/SAMSUNG-WIDGET.md)
- [PLAN-DESARROLLO.md](../../docs/PLAN-DESARROLLO.md)
