# Legacy Player v0.9.0 — Roadmap cerrado y CI

**Fecha:** julio 2026  
**Estado:** Pendientes de plan documentados e implementados

## Resumen

| Área | Cambio |
|------|--------|
| Transcodificación | [TRANSCODING.md](../../docs/TRANSCODING.md) ampliado (FFmpeg, HLS, proxy, flujo) |
| Peso vs Video.js | [BUNDLE-SIZE.md](../../docs/BUNDLE-SIZE.md) con medición v0.9.0 y ratio gzip |
| i18n aviso legacy | `.lp-legacy-notice` vía `LegacyI18n` (ES/EN) |
| Calidad YouTube | `getQualities` / `setQuality` en panel ⚙ |
| Config JSON IE8 | `XDomainRequest` en `loadJson` cross-domain |
| CI | `.gitlab-ci.yml` + BrowserStack/Sauce vía Testem |
| `player2/` (Video.js) | Deprecado — [DEPRECATED.md](../../docs/DEPRECATED.md) |

## i18n del aviso legacy

Claves en `LegacyI18n`:

- `legacyNoticeDocMode` — modo documento &lt; 8
- `legacyNoticeNoSwf` — sin Flash/SWF
- `legacyNoticeNoFlash` — `?swf=1` sin plugin

```javascript
config: { ui: { lang: 'en' } }
```

`LegacyUtils.getLegacyPlaybackNotice(config, ua, lang)` usa i18n si está cargado.

## Calidad YouTube en panel

La tech `youtube` expone:

- `getQualities()` — niveles de `getAvailableQualityLevels()` con etiquetas i18n
- `setQuality(id)` — `setPlaybackQuality` / `default` para auto

El panel de ajustes muestra el selector solo si hay más de una opción.

## Config JSON cross-domain (IE8)

`LegacyUtils.loadJson(url)`:

1. Si la URL es **cross-origin** y existe `XDomainRequest` → usa XDR (GET, timeout 30 s)
2. Si no → `XMLHttpRequest` (mismo origen o navegadores modernos)

`LegacyUtils.isCrossOriginUrl(url)` compara protocolo, host y puerto.

## CI

Ver [CI.md](../../docs/CI.md).

| Job | Requisito |
|-----|-----------|
| `test:unit` | Siempre |
| `test:browser:playwright` | Siempre |
| `test:browserstack` / `test:sauce` | Variables opcionales en CI (ver [CI.md](../../docs/CI.md); no documentar valores) |

## Deprecación `player2/`

El directorio **player2/** (Video.js 6) fue eliminado. Migración y sustitutos en [DEPRECATED.md](../../docs/DEPRECATED.md).

## Tests

```bash
npm run test:legacy   # isCrossOriginUrl, i18n notice, loadJson
npm run build
```

## Referencias

- [CHANGELOG.md](../CHANGELOG.md)
- [VERSION-0.8.4.md](./VERSION-0.8.4.md)
