# Widget Samsung Smart TV

Esqueleto para instalar Legacy Player como app del launcher, no solo como URL en el navegador. La validación en un televisor físico sigue pendiente.

## Qué hay en el repo

| Ruta | Uso |
|------|-----|
| `samsung/orsay/` | `config.xml` + `index.html` Maple 2012–2014. Vista previa: `http://localhost:3000/samsung/orsay/` |
| `samsung/tizen/` | `config.xml` W3C + `index.html` Tizen TV 2.3+ |
| `npm run icons` | Genera `samsung/orsay/icons/*.png` y `samsung/tizen/icon.png` (512×423) desde `dist/icon_base.png` |
| `npm run widget` | Copia bundle, CSS y polyfills a `dist/widgets/orsay` y `dist/widgets/tizen` |

El televisor **UN40ES6800** (2012) es Orsay, no Tizen. Use el paquete `orsay`.

SDK y emulador VirtualBox: [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md). De cero: `bash scripts/install-samsung-emulator.sh`. Descarga: [history.html](https://developer.samsung.com/smarttv/legacy/tools/history.html) (SDK 4.1). No usar las TV Extension Tizen de [archive.html](https://developer.samsung.com/smarttv/develop/tools/tv-extension/archive.html).

## Iconos del launcher

| Archivo | Tamaño | Campo |
|---------|--------|--------|
| `icons/thumb.png` | 106×87 | `ThumbIcon` |
| `icons/bigthumb.png` | 115×95 | `BigThumbIcon` |
| `icons/list.png` | 85×70 | `ListIcon` |
| `icons/biglist.png` | 95×78 | `BigListIcon` |
| `samsung/tizen/icon.png` | 512×423 | `<icon>` Tizen TV |

## Empaquetar

```bash
npm run build
npm run icons
npm run widget
```

Copie un MP4 H.264 a `dist/widgets/orsay/media/video.mp4` (o Tizen, si el perfil lo admite). El `index.html` del paquete arranca ese archivo. Otra fuente: `index.html?src=http://IP-LAN/video.mp4`.

El layout del paquete repite las rutas del proyecto para que los polyfills sigan resolviendo `dist/` → `src/polyfills/vendor/`:

```
dist/widgets/orsay/
  config.xml
  index.html
  icons/
  media/video.mp4
  dist/legacy-player.js
  src/css/legacy-player.css
  src/polyfills/vendor/
```

`dist/widgets/` no se versiona. Hay que regenerarlo antes de copiarlo a un USB.

## Orsay (ZIP)

1. Entre en `dist/widgets/orsay`.
2. Comprima **el contenido** de esa carpeta (el `config.xml` queda en la raíz del ZIP, no dentro de una carpeta extra).
3. En el televisor, modo desarrollador de Smart Hub (cuenta Samsung, entrada Development; el nombre del menú cambia con el firmware). Apunte el servidor de apps del SDK a la PC, o copie el ZIP al USB e instálelo como aplicación de usuario.
4. El sideload en modo desarrollador no pide certificado de tienda. Publicar en Samsung Apps sí pasa por Seller Office y un certificado de desarrollador.

El perfil que carga el `index.html` es `samsung-orsay` (`ui.tvNavigation: true`). Carga `$MANAGER_WIDGET/Common/API/Widget.js` y llama `sendReadyEvent()` en `onload` (obligatorio en TV y en el emulador 4.1). El debug del widget va activado; el log del emulador usa `alert()`, no `console.log`.

## Tizen (`.wgt`)

1. Abra `dist/widgets/tizen` en Tizen Studio (perfil TV, `required_version` 2.3).
2. El IDE empaqueta un `.wgt` (ZIP con `config.xml`, `author-signature.xml` y `signature1.xml`).
3. Instale con Device Manager (USB o la IP de la TV en modo desarrollador: Apps → permiso de desarrollo).
4. `index.html` registra teclas media con `tizen.tvinputdevice.registerKey` si el objeto `tizen` existe.

El perfil que carga es `samsung-tizen`. El `package` del `config.xml` es `lgcyplayer` (10 caracteres, límite del id de paquete Tizen).

## Sin widget

Si solo quiere probar el reproductor en la TV, sirva el repo por HTTP y abra `examples/samsung-tv-lan-demo.html`. Ver [TRANSCODING.md](./TRANSCODING.md).

Emulador SDK 4.1 (VirtualBox, no Tizen): [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md).
