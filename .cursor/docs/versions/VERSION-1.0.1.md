# Legacy Player v1.0.1 — Favicon e iconos

**Fecha:** julio 2026  
**Estado:** Parche post-1.0.0

## Cambios

- [x] `favicon.ico` multi-resolución (16×16, 32×32, 48×48) desde `dist/icon_base.png`
- [x] `npm run icons` + `scripts/generate-icons.js` (ImageMagick, metadatos limpios)
- [x] PNGs de referencia en `dist/icons/` (versionados; regenerar con `npm run icons:force`)
- [x] `rel="shortcut icon"` en `index.html` (IE8)
- [x] `./run`: orden **build → test → serve**

## Generar iconos

```bash
npm run icons
```

Ver [ICONS.md](../../docs/ICONS.md).

## Pendiente (sin cambios respecto a v1.0.0)

- [ ] Validación en Android 4.4+
- [ ] Validación en Samsung TV físico
- [ ] Validación en IE8 real

## Referencias

- [CHANGELOG.md](../CHANGELOG.md)
- [VERSION-1.0.0.md](./VERSION-1.0.0.md)
