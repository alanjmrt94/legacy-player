# Pruebas IE legacy — hallazgos confirmados

**Fecha original:** 8 de julio de 2026 (v0.7.x)  
**Entorno:** IE Ability (extensión Edge), `http://localhost:3000`, `?profile=ie8`  
**Estado:** referencia; no extrapolar a IE8 real ni Orsay sin hardware.

---

## Resumen

| Fuente | IE Ability IE7/8 | IE Ability IE9–11 | IE8 real / Orsay |
|--------|------------------|-------------------|------------------|
| **MP4 remoto** | Sí (motor Edge) | Sí | IE8 real: Flash o sin `<video>`; Orsay: SEF / LAN |
| **YouTube** | No | Limitado / iframe | SWF + Flash (`swf=1`) o no |
| **Vimeo** | No (`features.vimeo: false` en `ie8`) | Variable | No en perfil `ie8` |

Con `?profile=ie8`, la demo prioriza **MP4** vía tech `native`. YouTube/Vimeo que fallen en IE7/IE8 emulado es **esperado**, no regresión de MP4.

---

## IE Ability ≠ IE8 real

IE Ability cambia UA / document mode, pero el motor sigue siendo **Edge/Chromium** (tiene `<video>`).

| Capa | IE Ability “IE8” | IE8 real |
|------|------------------|----------|
| User-Agent | `MSIE 8.0` | `MSIE 8.0` |
| Motor | Edge / Chromium | Trident |
| `<video>` HTML5 | Sí | No |
| MP4 sin Flash | Sí | No (tech `flash` / SWF) |

**Orsay/Maple:** validar en TV física. Ver [plan.pending.md](../plans/plan.pending.md) y [DEVICE-PROFILES.md](../../docs/DEVICE-PROFILES.md).

---

## URLs de prueba

```
http://localhost:3000/site/?profile=ie8
http://localhost:3000/site/?profile=ie8&swf=1&debug=1
http://localhost:3000/site/demos/ultra-minimal.html
```

| # | URL | Modo | Esperado |
|---|-----|------|----------|
| 1 | `/?profile=ie8` | Ability IE7/8 | MP4 sí · YouTube/Vimeo no |
| 2 | `/?profile=ie8` | Ability IE9–11 | MP4 sí · YouTube variable |
| 3 | `/?profile=ie8&swf=1` | Ability | Sin Flash en Edge → YouTube SWF no |
| 4 | `/?profile=ie8&swf=1` | IE8 VM + Flash | YouTube SWF / MP4 Flash |
| 5 | `/?profile=minimal` | IE9–11 | YouTube + Vimeo |

---

## Aviso `.lp-legacy-notice`

| Condición | ¿Mostrar? |
|-----------|-----------|
| UA IE≤8 + sin HTML5 `<video>` (IE8 real) | Sí |
| UA IE≤8 + sí hay `<video>` (IE Ability) | No |
| UA IE≤8 + `swf=1` + Flash | No |

Desactivar: `config.ui.legacyNotice: false`. i18n: `LegacyI18n`.

---

## Referencias

- [DEVICE-PROFILES.md](../../docs/DEVICE-PROFILES.md) — perfiles `ie8`, `samsung-orsay`
- [POLYFILLS-AUDIT.md](./POLYFILLS-AUDIT.md)
- [SSL-TLS-LAN.md](../../docs/SSL-TLS-LAN.md) — HTTP LAN / proxy (TLS fuera del TV)
- `site/demos/media-urls.json` — Big Buck Bunny
