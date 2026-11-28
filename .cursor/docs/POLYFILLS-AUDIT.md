# Auditoría de polyfills — Legacy Player

**Fecha:** julio 2026  
**Versión:** 0.9.0  
**Alcance:** `src/**/*.js` + carga en `src/polyfills/loader.js`

---

## Resumen

| Target | Polyfills cargados | Ubicación |
|--------|-------------------|-----------|
| IE ≤ 8 | console-noop, html5shiv, es5-shim/sham, json3 | `src/polyfills/vendor/` |
| Samsung Orsay (`samsung-orsay`) | Igual que IE8 (tier `orsay`) | Mismo vendor |
| IE 9–10 | console-noop | vendor |
| IE 11 / moderno | Ninguno (tier `null`) | — |
| YouTube SWF (IE ≤ 8 + `swf`) | swfobject + html5-youtube + compat | `vendor/` (local) |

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
| `input[type=range]` | No (IE9 texto) | `createSliderControl` → botones ± en IE≤9 |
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

1. `swfobject.min.js` (vendor local)
2. `html5-youtube.js`
3. `html5-youtube.compat.js` (embed vía `LegacyUtils.getYouTubeSwfEmbedUrl`)

Solo Flash MP4 (sin YouTube compat): se carga únicamente `swfobject.min.js`.

---

## Archivos en `src/polyfills/vendor/`

| Archivo | Origen | Licencia |
|---------|--------|----------|
| `console-noop.js` | Proyecto | MIT |
| `html5shiv-printshiv.min.js` | cdnjs / html5shiv 3.7.3 | MIT/GPL2 |
| `es5-shim.min.js` | cdnjs / es5-shim 4.5.15 | MIT |
| `es5-sham.min.js` | cdnjs / es5-shim 4.5.15 | MIT |
| `json3.min.js` | cdnjs / json3 3.3.2 | MIT |
| `swfobject.min.js` | cdnjs / swfobject 2.2 | MIT |
| `html5-youtube.js` | [ginpei/html5-youtube.js](https://github.com/ginpei/html5-youtube.js) | MIT |
| `html5-youtube.compat.js` | idem (+ parche HTTPS via `getYouTubeSwfEmbedUrl`) | MIT |

Regenerar: `npm run vendor:polyfills`

---

## Perfiles legacy (Fase A.4)

| Perfil | `splitTechBundles` | `maxBufferLength` | Polyfills |
|--------|-------------------|-------------------|-----------|
| `ie8` | `false` | 15 | tier `ie8` si UA ≤ 8 |
| `samsung-orsay` | `false` | 15 | tier `orsay` siempre |

Demo LAN: [site/demos/samsung-tv-lan-demo.html](../site/demos/samsung-tv-lan-demo.html)

---

## No requiere polyfill

- Sintaxis ES6+
- **`default` como clave sin comillas en literales** — usar `'default': value` (IE8 SCRIPT1028)
- **Acceso `obj.default` / `obj.catch`** — usar `obj['default']`, `promise['catch']` (IE8 SCRIPT1010)
- **`btn.type = 'button'`** tras `createElement('button')` — usar `LegacyUtils.createButton` (IE8 SCRIPT445)
- `fetch`, `Promise` en código propio (solo APIs de terceros Vimeo/offline)
- `classList`, `Object.keys`, métodos `Array` modernos

---

## Pendiente (post Fase A)

- [x] i18n del aviso `.lp-legacy-notice` (v0.9.0)
- [ ] Validación en Samsung TV física (Maple)
- [x] XDomainRequest wrapper si config JSON cross-domain en IE8 (v0.9.0)
- [ ] Validación en Android 4.4+ hardware
- [ ] Validación en IE8 real

---

## Auditoría IE8 ampliada (v0.8.3)

### Sintaxis JS (parse-time) — cubierto

| Riesgo | Estado | Mitigación |
|--------|--------|------------|
| `default` / `catch` como clave o `.prop` | Corregido | `'default':`, `['catch']`, `['default']` |
| Arrow functions, template literals, const/let | OK | No usados en `src/` |
| Trailing commas | OK | No usados |
| CI en build | Añadido | `scripts/check-ie8-syntax.js` en `npm run build` |

### Runtime JS — corregido / cubierto

| Riesgo | Severidad | Mitigación |
|--------|-----------|------------|
| `script.onload` no dispara en IE8 | **Crítico** | `onreadystatechange` en `LegacyUtils.loadScript` |
| `String.trim` antes de es5-shim | **Alto** | `LegacyUtils.trimString` con fallback |
| Polyfills 404 desde `demos/` | **Crítico** | `getPolyfillVendorBase()` desde ruta del bundle |
| `addEventListener` en demo | **Alto** | `player.on()` → `LegacyUtils.addEvent` |
| `querySelector` sin guard | Medio | `#id` → `getElementById` primero |
| YouTube SWF HTTP en HTTPS | Mixed content | `getYouTubeSwfEmbedUrl` → `https://` en paginas seguras |
| `JSON.parse` sin guard | Bajo | Comprobación antes de parsear |
| UA vs motor IE distinto | Medio | `getIECompatibilityInfo()` — motor manda |

### CSS — degradación visual

| Propiedad | IE8 | Mitigación |
|-----------|-----|------------|
| `linear-gradient`, `rgba()` | Ignorado | Fallbacks sólidos `#000`, `#222`, `#666` |
| `border-radius` | Ignorado | Cosmético (aceptable) |
| `opacity` | Parcial | `filter: alpha(opacity=N)` añadido |
| `box-sizing` | Ignorado | Layout menor |
| `input[type=range]` | Texto / degradado | Botones stepper en IE8/9 |

### HTML / APIs no disponibles en IE8

| Función | IE8 | Alternativa |
|---------|-----|-------------|
| `<video>` HTML5 | No | MP4 + Flash (`?swf=1`) o aviso legacy |
| YouTube iframe API | No | `html5-youtube` + SWF si Flash instalado |
| Vimeo / Dailymotion | No | Tech deshabilitada (`isLegacyIE`) |
| HLS (.m3u8) | No | Tech no cargada en perfil `ie8` |
| Subtítulos WebVTT | No | Oculto en perfil `ie8` |
| Archivo local (`input.files`) | No | Deshabilitado en demo |
| Service Worker | No | `LegacyOffline.isSupported()` → false |

### Polyfills tier IE8 (orden de carga)

1. `console-noop.js`
2. `html5shiv-printshiv.min.js`
3. `es5-shim.min.js`
4. `es5-sham.min.js`
5. `json3.min.js`
6. (opcional) `swfobject` + `html5-youtube` + `.compat.js`

**Importante:** los polyfills cargan en `bootstrap()` antes del constructor. No invocar APIs modernas antes de eso.

### Palabras reservadas ES3 — evitar como identificador

`break`, `case`, `catch`, `continue`, `debugger`, **`default`**, `delete`, `do`, `else`, `enum`, `export`, `extends`, `false`, `finally`, `for`, `function`, `if`, `import`, `in`, `instanceof`, `new`, `null`, `return`, `super`, `switch`, `this`, `throw`, `true`, `try`, `typeof`, `var`, `void`, `while`, `with`

Usar siempre `obj['nombre']` si el nombre es reservado.

### Meta documento

```html
<meta http-equiv="X-UA-Compatible" content="IE=edge">
```

En IE8 real usa motor IE8. Para pruebas en IE11: F12 → modo documento IE8 (UA y motor deben alinearse; ver `getIECompatibilityInfo`).

---

## Auditoría v0.8.4 — YouTube SWF y controles

### Polyfills

| Cambio | Detalle |
|--------|---------|
| `swfobject` local | Ya no se carga desde CDN en runtime; `vendor/swfobject.min.js` |
| Orden YouTube SWF | swfobject → html5-youtube → compat (secuencial en `loadIfNeeded`) |
| HTTPS embed | `html5-youtube.compat.js` usa `getYouTubeSwfEmbedUrl` |

### Validación previa a init (`youtube-compat`)

| Comprobación | Si falla |
|--------------|----------|
| `documentMode >= 8` | Error modo documento incompatible |
| `window.swfobject.embedSWF` | Error polyfills / `?swf=1` |
| `hasFlashPlugin()` | Error Flash no detectado |
| `window.youtube` | Error API no lista |

Diagnóstico agregado: `getYoutubeIe8Readiness(config)` — log en `LegacyDebug` al bootstrap.

### Controles UI en IE8/9

| API | Uso |
|-----|-----|
| `createButton` | Todos los `<button>` del player (SCRIPT445) |
| `createSliderControl` | Progreso y volumen → steppers `−`/`+` si IE ≤ 9 |
| `setInputType` | `range` degradado a `text` en IE8 |

CSS: clases `.lp-stepper`, `.lp-stepper-btn`, `.lp-stepper-label`.

### CI sintaxis IE8

`scripts/check-ie8-syntax.js` detecta `.type = 'button'` — usar `createButton`.

---

## Referencias

- `src/polyfills/loader.js` — resolución de tiers
- `scripts/download-polyfills.js` — descarga vendor
- [TESTING-IE-LEGACY.md](./TESTING-IE-LEGACY.md) — IE Ability vs IE8 real
- [plan.pending.md](../plans/plan.pending.md) — backlog (polyfills extra solo si Maple lo exige)
