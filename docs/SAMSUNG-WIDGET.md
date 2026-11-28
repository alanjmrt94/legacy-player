# Widget Samsung Smart TV

Esqueleto para instalar Legacy Player como app del launcher, no solo como URL en el navegador. La validación de **video en un televisor físico** sigue pendiente. El emulador 4.1 abre el widget y el D-pad; **no pinta MP4** (EMP) — [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md#próximos-pasos).

## Qué hay en el repo

| Ruta | Uso |
|------|-----|
| `platforms/samsung/orsay/` | `config.xml` + `index.html` Maple 2012–2014. Vista previa: `http://localhost:3000/platforms/samsung/orsay/` |
| `platforms/samsung/orsay/http-bases.example.js` | Plantilla NAT/LAN/LOC. `http-bases.js` lo genera el sync (no se versiona) |
| `platforms/samsung/tizen/` | `config.xml` W3C + `index.html` Tizen TV 2.3+ |
| `npm run icons` | Genera `platforms/samsung/orsay/icons/*.png` y `platforms/samsung/tizen/icon.png` (512×423) desde `dist/icon_base.png` |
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
| `platforms/samsung/tizen/icon.png` | 512×423 | `<icon>` Tizen TV |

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

## D-pad y foco (por qué fallaba y el parche)

Comprobado en el emulador **2013 Smart TV Emulator** (SDK 4.1). El mouse del host casi no llega al widget: hay que usar el **mando de la derecha**.

### Por qué no se movía el foco

1. **Códigos Orsay, no PC.** El mando inyecta `KEY_UP` `29460`, `KEY_DOWN` `29461`, `KEY_ENTER` `29443`, `KEY_LEFT`/`KEY_RIGHT` `4`/`5`. Escuchar solo `37–40` y `13` no alcanza.
2. **Maple no entrega el D-pad a `document`.** El template del SDK pone un `<a href="javascript:void(0);">` y las teclas llegan a **`onkeydown` de ese ancla y de `body`**, con `window.event.keyCode`. `addEventListener` / `document.onkeydown` solos no reciben el mando.
3. **`focus()` en el botón robaba el ancla.** Al marcar LAN con `.lp-focused` también se hacía `el.focus()` en el `<button>`. El ancla perdía el foco; el botón no tenía handler Maple; **no salía `key` en el debug** y el amarillo no se movía.
4. **`body.onkeydown` solo cubría Return / rojo / verde** y, al asignarse después, pisaba un posible handler de flechas.
5. **`outline` CSS no se ve en Maple.** El ítem activo tiene que ser relleno sólido (amarillo `#ffcc00`, texto negro, borde blanco). El resto de botones va gris; si todos llevan borde amarillo, no se distingue el foco.
6. **`alert()` del arranque** quita el foco del widget. Hay que devolverlo al ancla.

Síntoma típico: LAN ya aparece amarillo (clase inicial) pero las flechas no hacen nada y el panel debug no lista `key …`.

### Qué se hizo

- Ancla `#lp-key-anchor` en el HTML con `onkeydown="LegacyOrsayApp.keyDown();"`; lo mismo en `body` y en LAN / NAT / Cargar / URL.
- `LegacyOrsayApp.keyDown` lee `window.event` y delega en `player.remote.handleKey`.
- Con `tvNavigation`, **no** se hace `focus()` en botones: solo se pone/quita `.lp-focused`. El DOM focus se queda en el ancla (salvo el `<input>` URL).
- `setInterval` + `window.onShow` vuelven a enfocar el ancla (tras `alert` o pérdida de foco).
- Códigos extra (`29460`, `29443`, `4`, `5`, `TVKeyValue`, panel) en `src/ui/remote.js`.
- Foco visible: `.lp-focused` con fondo amarillo y borde blanco (`!important` donde Maple ignora `outline`).

En debug, cada flecha debe loguear `key` y un número; el bloque amarillo recorre LAN → NAT → Cargar → URL y los controles. **Enter** activa. **Rojo** = LAN, **verde** = NAT.

Detalle del emulador: [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md#d-pad-y-foco-en-el-emulador-4.1).

## Tizen (`.wgt`)

1. Abra `dist/widgets/tizen` en Tizen Studio (perfil TV, `required_version` 2.3).
2. El IDE empaqueta un `.wgt` (ZIP con `config.xml`, `author-signature.xml` y `signature1.xml`).
3. Instale con Device Manager (USB o la IP de la TV en modo desarrollador: Apps → permiso de desarrollo).
4. `index.html` registra teclas media con `tizen.tvinputdevice.registerKey` si el objeto `tizen` existe.

El perfil que carga es `samsung-tizen`. El `package` del `config.xml` es `lgcyplayer` (10 caracteres, límite del id de paquete Tizen).

## Sin widget

Si solo quiere probar el reproductor en la TV, sirva el repo por HTTP y abra `site/demos/samsung-tv-lan-demo.html`. Ver [TRANSCODING.md](./TRANSCODING.md).

Emulador SDK 4.1 (VirtualBox, no Tizen): [SAMSUNG-EMULATOR.md](./SAMSUNG-EMULATOR.md).
