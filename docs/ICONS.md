# Iconos y favicon

Fuente maestra: **`dist/icon_base.png`** (PNG cuadrado, recomendado ≥ 256×256).

Salidas **versionadas en git**: `site/favicon.ico`, `dist/icons/icon-*.png`.

## Generar iconos

Requisito: [ImageMagick](https://imagemagick.org/) (`convert`, `identify`).

```bash
npm run icons
```

El script `scripts/generate-icons.js`:

1. Lee `dist/icon_base.png`
2. Elimina metadatos (`-strip`: EXIF, perfiles ICC, comentarios)
3. Escribe PNGs en `dist/icons/` y `site/favicon.ico`

### Comportamiento incremental (por defecto)

| Situación | Qué hace `npm run icons` |
|-----------|--------------------------|
| Archivo de salida **ya existe** | **No lo sobrescribe** (omite) |
| Archivo de salida **eliminado** o nunca creado | Lo genera desde `icon_base.png` |
| Cambió `icon_base.png` y quiere refrescar todo | `npm run icons:force` o borrar salidas y `npm run icons` |

Tras clonar el repo **no hace falta** ejecutar `icons` si `site/favicon.ico` y `dist/icons/` ya vienen en el commit.

Para forzar regeneración completa:

```bash
npm run icons:force
```

## Archivos

| Archivo | Versionado | Uso |
|---------|------------|-----|
| `dist/icon_base.png` | Sí | Fuente maestra |
| `site/favicon.ico` | Sí | Navegadores legacy (IE8, Win98+) |
| `dist/icons/icon-16.png` | Sí | Referencia 16×16 |
| `dist/icons/icon-32.png` | Sí | Referencia 32×32; cabecera demo |
| `dist/icons/icon-48.png` | Sí | Referencia 48×48 |
| `dist/icons/icon-64.png` | Sí | Documentación / UI |
| `dist/icons/icon-128.png` | Sí | Documentación / UI |
| `platforms/samsung/orsay/icons/thumb.png` | Sí, si se generó | Launcher Orsay 106×87 |
| `platforms/samsung/orsay/icons/bigthumb.png` | Sí, si se generó | Launcher Orsay 115×95 |
| `platforms/samsung/orsay/icons/list.png` | Sí, si se generó | Launcher Orsay 85×70 |
| `platforms/samsung/orsay/icons/biglist.png` | Sí, si se generó | Launcher Orsay 95×78 |
| `platforms/samsung/tizen/icon.png` | Sí, si se generó | Launcher Tizen TV 512×423 |

## Tamaños en `favicon.ico`

| Tamaño | Motivo |
|--------|--------|
| **16×16** | Obligatorio — barra de direcciones, favoritos, IE5–8, Windows 98 |
| **32×32** | Recomendado — pestañas IE7/8, Windows XP+ |
| **48×48** | Opcional en ICO — iconos grandes en escritorio Windows |

Formato: **`.ico` multi-resolución** (no PNG ni SVG como favicon en IE8).

## HTML (IE8)

En `site/index.html`:

```html
<link rel="shortcut icon" href="favicon.ico" type="image/x-icon">
<link rel="icon" href="favicon.ico" type="image/x-icon">
```

`shortcut icon` es el fallback clásico de Internet Explorer.

## Flujo de trabajo

1. Editar `dist/icon_base.png`
2. `npm run icons:force` (o eliminar `site/favicon.ico` y `dist/icons/*.png` y luego `npm run icons`)
3. Commitear `icon_base.png`, `site/favicon.ico` y `dist/icons/` juntos
4. Verificar en navegador: `http://localhost:3000/site/` (forzar recarga si el favicon estaba en caché)

## Compatibilidad legacy

- **IE8 / Win98:** solo `favicon.ico`; no usar `<link rel="icon" type="image/png">`
- Diseño simple y alto contraste: a 16 px no se aprecian detalles finos
- Transparencia: soportada en IE7+; en Win98 muy antiguo puede degradarse

## Referencias

- [VERSION-1.0.0.md](../.cursor/docs/versions/VERSION-1.0.0.md) — criterio favicon v1.0.0
- `scripts/generate-icons.js` — implementación
