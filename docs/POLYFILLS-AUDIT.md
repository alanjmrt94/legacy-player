# Auditoría de polyfills — Legacy Player

**Fecha:** julio 2026  
**Versión:** 0.8.2 (Fase A)  
**Alcance:** `src/**/*.js` + carga en `src/polyfills/loader.js`

---

## Resumen

| Target | Polyfills cargados | Ubicación |
|--------|-------------------|-----------|
| IE ≤ 8 | console-noop, html5shiv, es5-shim/sham, json3 | `src/polyfills/vendor/` |
| Samsung Orsay (`samsung-orsay`) | Igual que IE8 (tier `orsay`) | Mismo vendor |
| IE 9–10 | console-noop | vendor |
| IE 11 / moderno | Ninguno (tier `null`) | — |
| YouTube SWF (IE ≤ 8 + `swf`) | swfobject + html5-youtube + compat | vendor + CDN |

El código fuente es **ES5 estricto** (sin `Promise`, `fetch`, `let`/`const`, arrow functions).

---

## APIs auditadas por categoría

### Array / Object

| API | ¿Usada? | IE8 | Polyfill |
|-----|---------|-----|----------|
| `Array.push/slice/concat` | Sí | Nativo | — |
| `Object.prototype.hasOwnProperty` | Sí | Nativo | — |
| `Function.prototype.call` | Sí | Nativo | — |
| **`String.prototype.trim`** | Sí (`utils.js`) | No | es5-shim |
| **`Function.prototype.bind`** | Sí (`controls.js`) | No | es5-shim + `LegacyUtils.bind` |

No se usan: `forEach`, `map`, `filter`, `Object.keys`, `Object.assign`, `Array.isArray`.

### DOM / eventos

| API | IE8 | Mitigación |
|-----|-----|------------|
| `addEventListener` | Parcial | `LegacyUtils.addEvent` → `attachEvent` |
| `dispatchEvent` | Parcial | `createEvent` / `fireEvent` en utils |
| `document.createElement` | Sí | — |
| `<video>`, `<track>` | No / limitado | html5shiv; WebVTT no en IE8 |
| `input[type=range]` | No (IE9 texto) | Perfiles TV/ie8: aceptable |
| `querySelector` | IE8 parcial | Fallback `getElementById` |
| Fullscreen API | IE11+ | Desactivado en `ie8` / `samsung-orsay` |

### JSON / red

| API | IE8 | Polyfill |
|-----|-----|----------|
| `XMLHttpRequest` | Sí | — |
| **`JSON.parse`** | No fiable | json3 |
| `xhr.onerror` | No IE8–9 | Manejo por `readyState` |

### Otras

| API | Notas |
|-----|-------|
| `URL.createObjectURL` | IE10+; IE9 usa `FileReader` en `LegacyUtils.createObjectUrl` |
| `location.origin` | Fallback manual en `getPageOrigin` |
| `navigator.serviceWorker` | Solo offline opcional; no IE |
| `ActiveXObject` (Flash) | Detección plugin; opcional con `features.swf` |

---

## Tiers de carga (`LegacyPolyfills.resolveTier`)

| Tier | Cuándo | Scripts |
|------|--------|---------|
| `ie8` | `LegacyUtils.isIE8OrBelow()` | 5 archivos vendor |
| `orsay` | `config.profile === 'samsung-orsay'` | 5 archivos vendor |
| `ie9` | IE 9 o 10 detectado | console-noop |
| `ie11` | IE 11 | (ninguno) |
| `null` | Navegadores modernos | — |

Override manual: `config.memory.polyfillTier`.

YouTube compat (adicional si `features.swf` + IE ≤ 8):

1. `swfobject` (CDN cdnjs)
2. `src/polyfills/vendor/html5-youtube.js`
3. `src/polyfills/vendor/html5-youtube.compat.js`

---

## Archivos en `src/polyfills/vendor/`

| Archivo | Origen | Licencia |
|---------|--------|----------|
| `console-noop.js` | Proyecto | MIT |
| `html5shiv-printshiv.min.js` | cdnjs / html5shiv 3.7.3 | MIT/GPL2 |
| `es5-shim.min.js` | cdnjs / es5-shim 4.5.15 | MIT |
| `es5-sham.min.js` | cdnjs / es5-shim 4.5.15 | MIT |
| `json3.min.js` | cdnjs / json3 3.3.2 | MIT |
| `html5-youtube.js` | [ginpei/html5-youtube.js](https://github.com/ginpei/html5-youtube.js) | MIT |
| `html5-youtube.compat.js` | idem | MIT |

Regenerar: `npm run vendor:polyfills`

---

## Perfiles legacy (Fase A.4)

| Perfil | `splitTechBundles` | `maxBufferLength` | Polyfills |
|--------|-------------------|-------------------|-----------|
| `ie8` | `false` | 15 | tier `ie8` si UA ≤ 8 |
| `samsung-orsay` | `false` | 15 | tier `orsay` siempre |

Demo LAN: [examples/samsung-tv-lan-demo.html](../examples/samsung-tv-lan-demo.html)

---

## No requiere polyfill

- Sintaxis ES6+
- `fetch`, `Promise` en código propio (solo APIs de terceros Vimeo/offline)
- `classList`, `Object.keys`, métodos `Array` modernos

---

## Pendiente (post Fase A)

- [ ] `input[type=range]` degradado a botones en IE9
- [ ] i18n del aviso `.lp-legacy-notice`
- [ ] Validación en Samsung TV física (Maple)
- [ ] XDomainRequest wrapper si config JSON cross-domain en IE8

---

## Referencias

- `src/polyfills/loader.js` — resolución de tiers
- `scripts/download-polyfills.js` — descarga vendor
- `.cursor/PLAN-COMPATIBILIDAD-LEGACY.md` — plan Fase A (local)
