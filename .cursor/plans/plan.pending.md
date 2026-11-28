# Roadmap pendiente — Legacy Player

**Última actualización:** 2026-11-28  
**Estado:** único plan activo de backlog  
**Roadmap maestro:** [docs/PLAN-DESARROLLO.md](../../docs/PLAN-DESARROLLO.md)

Checklist: `[ ]` · `[-]` · `[x]` · `[!]` bloqueado

---

## Prioridad 1 — Validación hardware `[!]` BLOQUEADO

### Prep PC

- [!] `npm run build && npm run widget`
- [!] `platforms/samsung/orsay/http-bases.js` (IP LAN real)
- [!] `node scripts/serve-orsay-media.js` (:3080, Range 206)
- [!] Firewall TCP 3080; MP4 H.264 + AAC + `faststart` ([TRANSCODING.md](../../docs/TRANSCODING.md))
- [!] Sideload ZIP `dist/widgets/orsay`

### Samsung UN40ES6800

- [!] Widget + UA/firmware → [DEVICE-PROFILES.md](../../docs/DEVICE-PROFILES.md)
- [!] LAN :3080; eventos `9` / `7` / `13` + frames
- [!] D-pad, seek, volumen, Return, reload `src` sin leak SEF
- [!] Memoria: varios videos seguidos sin fuga (manual)
- [!] WebVTT en Orsay (opcional tras video OK)

### Otros targets

- [!] Android 4.4+ físico (WebView); WebM por dispositivo si aplica
- [!] IE8 real (VM + Flash / sin Flash) — no solo IE Ability ([TESTING-IE-LEGACY.md](../docs/TESTING-IE-LEGACY.md))

---

## Software (no bloqueado por TV)

- [ ] `media.baseUrl` / `proxyUrl` + `LegacyUtils.resolveMediaUrl` ([SSL-TLS-LAN.md](../../docs/SSL-TLS-LAN.md))
- [ ] `scripts/lan-proxy-server.js` opcional con whitelist de hosts
- [ ] Ampliar tests techs/UI de playback
- [ ] Analytics hooks (`on('play')`, etc.) si hace falta producto
- [ ] Publicar npm `@legacy-player/core` (si se decide)
- [ ] APK WebView Android 4/5 — **proyecto aparte**
- [x] Commit local auditoría + P2 + layout v1.3.0

### Smoke manual desktop (opcional)

- [ ] WebVTT + CC con `/site/?config=demos/config-demo.json`
- [ ] Panel ⚙ + `ui.lang: "en"`
- [ ] Dailymotion URL real; `/site/demos/ultra-minimal.html`

---

## Fuera de alcance / externo

- [!] DLNA (stack nativo)
- [!] Cast **receiver** app (sender web ya en el player)
- [!] Secrets CI BrowserStack/Sauce ([CI.md](../../docs/CI.md))
- [!] Build ES3 / polyfills extra solo si un Maple concreto lo exige

---

## No reabrir

- [x] EMP emulador 4.1 (`E0003`)
- [x] Widget Orsay / D-pad / HTTP Range / SEF tech (v1.2)
- [x] Polyfills vendor + `POLYFILLS-AUDIT` + aviso i18n IE
- [x] Cast sender, `check:dist`, PiP/kiosk/audio-only/ARIA (v1.0+)
- [x] Docs públicos vs Cursor: `docs/` = proyecto; [`.cursor/docs/`](../docs/) = histórico/auditorías
- [x] SSL-TLS-LAN en docs públicos; TESTING-IE / POLYFILLS / VERSION-* / LEGACY-REFERENCE en `.cursor/docs`
- [x] Layout v1.3.0: `site/` + `platforms/samsung/` + `emulator/` (sin binarios)
