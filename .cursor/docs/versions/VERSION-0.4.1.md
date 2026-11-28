# Legacy Player v0.4.1 — Estabilización Fase 3

**Fecha:** junio 2026  
**Estado:** Parche de correcciones; **testeado manualmente** en esta etapa

## Resumen

Correcciones tras el lanzamiento de v0.4.0: YouTube en Firefox, Service Worker, CSS roto, arranque con `npm start` y build sin warnings.

## Correcciones

### YouTube (Firefox y localhost)

- Eliminado `widget_referer` (provocaba error 153 / postMessage)
- Dominio `youtube-nocookie.com` automático en Firefox (`LegacyUtils.getYouTubeHost`)
- Controles nativos del iframe en Firefox cuando ETP bloquea la API JS (`youtube.firefoxNativeControls`)
- Limpieza del Service Worker **antes** de crear el player; recarga automática si Firefox aún lo controla
- Manejo de error al cargar la iframe API (`script.onerror`)

### Service Worker

- Registro solo con `offline.enabled === true` (no por defecto)
- Estrategia **network-first** (evita JS/CSS obsoletos en caché)
- Desregistro en demo cuando no se usa `?offline=1`

### CSS / UI

- Regla `.lp-vimeo-iframe` incompleta que invalidaba todo el stylesheet posterior (badges, controles, temas)
- Estilos iframe YouTube/Vimeo y badge `.lp-platform-badge`

### Build y desarrollo

- Variable `self` sin usar en `vimeo-tech.js` (warning UglifyJS eliminado)
- `npm start` abre el navegador del sistema con `?profile=auto` (una sola pestaña vía `scripts/open-browser.js`)
- Orden de inicialización corregido en `index.html` (DOM refs antes de `bootstrap`)

## Pruebas manuales (esta etapa)

| Área | Resultado |
|------|-----------|
| Demo `index.html` — perfil `minimal` / `auto` | OK |
| YouTube — carga inicial y botón Cargar | OK (Firefox) |
| Playlist YouTube → Vimeo — anterior/siguiente | OK |
| Barra de controles custom + temas CSS | OK |
| Badge versión v0.4.x y panel demo | OK |
| `npm start` — build + servidor + abrir URL | OK |
| `npm run test:legacy` (24 tests) | OK |

Entorno verificado: **Firefox** (navegador principal) y **Cursor IDE** (Simple Browser).

Pendiente para hitos posteriores: IE8 real, Android 4.4 hardware, Samsung TV físico, suite automatizada en navegador.

## Configuración YouTube nueva

```javascript
config: {
  youtube: {
    privacyEnhanced: false,      // forzar youtube-nocookie en todos los navegadores
    firefoxNativeControls: true  // false = ocultar controles nativos del iframe en Firefox
  }
}
```

## Referencias

- [VERSION-0.4.0.md](./VERSION-0.4.0.md) — Fase 3 (funcionalidad base)
- [DEVICE-PROFILES.md](../../docs/DEVICE-PROFILES.md)
- [CHANGELOG.md](../CHANGELOG.md)
