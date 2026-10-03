# Emulador Samsung Smart TV 4.1 (Orsay / 2012–2013)

Guía para probar Legacy Player con el **SDK Legacy 4.1** y el OVA **2013 Smart TV Emulator** en **VirtualBox 7.2** (host Linux). No sustituye una TV física (UN40ES6800). El emulador de **Tizen Studio** no sirve para esta generación.

**El widget abre y el D-pad funciona. El video no:** el decoder EMP del OVA 2013 en VirtualBox 7 no pinta frames (`E0003` / `42390` refused). Detalle y próximos pasos más abajo.

Configuración comprobada (oct 2026): con la VM **apagada** se aplicaron RAM 1024 MB, 64 MB de video, VBoxVGA, Hint 1280×800 y modos custom; al arrancar el UI del emulador se ve **completo** (ya no recortado a 640×480).

## Dónde descargar

Hace falta una cuenta en [Samsung Developers](https://developer.samsung.com/). Los ZIP no tienen URL directa estable: hay que aceptar la licencia **I AGREE AND DOWNLOAD** en cada ítem.

### Orsay / UN40ES6800 (este proyecto)

Página principal:

**https://developer.samsung.com/smarttv/legacy/tools/history.html**

Sección **Samsung TV SDK 4.1** (11 abril 2013). Bajar:

| Archivo local | En la página |
|---------------|----------------|
| `2013_Smart_TV_Emulator_4_1_VB.zip` | **Emulator Image for Virtual Box** (~779 MB) |
| `2013_Samsung_TV_SDK_4_1_LNX.tar.gz` | **IDE for Linux (32bit)** (~293 MB) |

En Windows o macOS, el mismo bloque tiene IDE for Windows / macOS. El OVA del emulador es el mismo.

Contexto de plataforma: [Samsung Smart TV Legacy Platform](https://developer.samsung.com/smarttv/legacy/overview.html) (Emulator 3.5 = 2012; el OVA 4.1 incluye 2011/2012/2013).

### No usar para el ES6800

**https://developer.samsung.com/smarttv/develop/tools/tv-extension/archive.html**

Ahí están las **TV Extension de Tizen** (8.x–10.x). No arrancan Maple/Orsay. Al final hay un bloque *TV SDK for Samsung Legacy Platform (2012–2015)* con otro **I AGREE AND DOWNLOAD**: atajo al SDK Legacy, no al emulador Tizen de arriba.

Tizen actual (otro hardware): [TV Extension Download](https://developer.samsung.com/smarttv/develop/tools/tv-extension/download.html).

## Paquetes en el repo

| Archivo | Origen | Dónde dejarlo |
|---------|--------|----------------|
| `2013_Smart_TV_Emulator_4_1_VB.zip` | [history.html](https://developer.samsung.com/smarttv/legacy/tools/history.html) → SDK 4.1 → Emulator Image | `emulator/` (gitignored) |
| `2013_Samsung_TV_SDK_4_1_LNX.tar.gz` | [history.html](https://developer.samsung.com/smarttv/legacy/tools/history.html) → SDK 4.1 → IDE for Linux | `emulator/` (gitignored) |

Extracción local (tampoco se versiona): `tools/samsung-sdk-4.1/` — OVA + `Samsung_TV_SDK_4_Linux/`.

```bash
mkdir -p tools/samsung-sdk-4.1
unzip emulator/2013_Smart_TV_Emulator_4_1_VB.zip -d tools/samsung-sdk-4.1
tar -xzf emulator/2013_Samsung_TV_SDK_4_1_LNX.tar.gz -C tools/samsung-sdk-4.1
```

Host: `sudo apt-get install -y virtualbox virtualbox-qt virtualbox-dkms virtualbox-guest-additions-iso`

El ISO de Additions queda en `/usr/share/virtualbox/VBoxGuestAdditions.iso` (versión del host, p. ej. 7.2.6).

## Instalación de cero

1. Copiar los dos archivos de [history.html](https://developer.samsung.com/smarttv/legacy/tools/history.html) a `emulator/`.
2. VT-x / AMD-V activo en la BIOS.
3. Un comando:

```bash
bash scripts/install-samsung-emulator.sh
```

Equivale a: instalar VirtualBox + extraer ZIP/tar → `tools/samsung-sdk-4.1/` → build del widget → `Apps/LegacyPlayer` → importar OVA y dejar la VM con la tabla de abajo.

```bash
bash scripts/install-samsung-emulator.sh --start   # lo mismo y arranca la GUI
npm run emulator:install
npm run emulator:setup     # solo reaplicar config (VM apagada)
npm run emulator:run       # sync + startvm
```

## Extraer a mano (si no usa el install)

```bash
mkdir -p tools/samsung-sdk-4.1
unzip emulator/2013_Smart_TV_Emulator_4_1_VB.zip -d tools/samsung-sdk-4.1
tar -xzf emulator/2013_Samsung_TV_SDK_4_1_LNX.tar.gz -C tools/samsung-sdk-4.1
bash scripts/setup-samsung-emulator.sh
```

El **UN40ES6800** (2012) no tiene VRAM de GPU de PC. Es SoC **MStar X10 ~900 MHz** (un núcleo efectivo; el “dual core” de marketing era de ES7000/8000). DRAM compartida típica **256–512 MB**. Un framebuffer 1080p son ~8 MB de esa RAM.

**No copie esos números a VirtualBox.** El guest es Ubuntu 12 + el binario del emulador.

Ubuntu 12.04 escritorio: mínimo 512 MB, usable 1 GB. El OVA trae 1024 MB. 768 MB arranca; menos de 512 MB no.

## Configuración final de la VM (comprobada)

Nombre: **`2013_Smart_TV_Emulator`**.

| Recurso | OVA original | Valor que funciona |
|---------|--------------|---------------------|
| Guest OS | Ubuntu 32-bit | Igual (`3.2.0-35-generic-pae`, dic 2012) |
| CPU | 1 | **1** |
| PAE | On | **On** |
| RAM | 1000 MB | **1024 MB** |
| Video Memory | 12 MB | **64 MB** (con 12 MB el guest se queda en 640×480 y se recorta el UI) |
| Graphics Controller | VBoxVGA | **VBoxVGA** — no VMSVGA ni VBoxSVGA |
| 3D | Off | **Off** |
| VT-x / AMD-V host | — | **On en BIOS** |
| Nested VT-x/AMD-V | Off | **On** (`--nested-hw-virt on`) |
| Clipboard | Off | Bidireccional (opcional) |
| Shared folder | `Apps` → `D:\Share\Apps` | `Apps` → `tools/samsung-sdk-4.1/Samsung_TV_SDK_4_Linux/Apps` |
| Maximum Guest Screen Size | Automatic → 640×480 | **Hint 1280×800** (no Automatic) |
| Auto-resize Guest Display | Off | **On** |
| Scale Factor | — | **100 %** (`GUI/Scale` false). Scale agranda píxeles; no recupera el recorte |
| CustomVideoMode1–3 | — | 1280×720, 1280×800, 1920×1080 ×32 |
| Guest Additions | **4.1.12_Ubuntu** | Dejarlas. Ver sección Additions |
| CD Guest Additions 7.2 | — | Montado en IDE 1-0 si existe el ISO del host |

`widget.info` de LegacyPlayer pide **1280×720** (panel TV). El hint del guest es **1280×800** para dejar barra Open App / Refresh / Stop.

### BIOS / UEFI del host (obligatorio)

Sin esto VirtualBox 7 falla con `VERR_VMX_MSR_ALL_VMX_DISABLED`:

1. Reiniciar → firmware.
2. Activar **Intel VT-x** o **AMD-V / SVM**.
3. Comprobar: `grep -E 'vmx|svm' /proc/cpuinfo`.

### Cómo aplicar (VM apagada)

Cambiar RAM, VRAM o extra data **con la VM encendida no alcanza**. Apagar (ACPI o Power Off), aplicar, volver a arrancar.

```bash
VM='2013_Smart_TV_Emulator'

VBoxManage modifyvm "$VM" --memory 1024 --cpus 1 --pae on
VBoxManage modifyvm "$VM" --vram 64 --graphicscontroller vboxvga --accelerate3d off
VBoxManage modifyvm "$VM" --hwvirtex on --nested-hw-virt on
VBoxManage modifyvm "$VM" --clipboard-mode bidirectional

VBoxManage setextradata "$VM" GUI/AutoresizeGuest true
VBoxManage setextradata "$VM" GUI/MaxGuestResolution 1280x800
VBoxManage setextradata "$VM" GUI/LastGuestSizeHint "1280,800"
VBoxManage setextradata "$VM" GUI/Scale false
VBoxManage setextradata "$VM" GUI/ScaleFactor 1
VBoxManage setextradata "$VM" "CustomVideoMode1" "1280x720x32"
VBoxManage setextradata "$VM" "CustomVideoMode2" "1280x800x32"
VBoxManage setextradata "$VM" "CustomVideoMode3" "1920x1080x32"
```

En la GUI de VirtualBox (VM apagada): **Settings → Display**

- Video Memory **64 MB**
- Graphics Controller **VBoxVGA**
- Maximum Guest Screen Size **Hint**, Width **1280**, Height **800**
- Scale Factor 100 %

**View → Auto-resize Guest Display** al tener la ventana abierta.

`scripts/setup-samsung-emulator.sh` aplica lo mismo (y monta el ISO de Additions si está instalado).

`setvideomodehint` con la VM **encendida** y Additions 4.1 **no cambió** el modo (se quedó en 640×480). No depender de eso.

## Guest Additions

| Qué | Valor |
|-----|--------|
| En el guest | 4.1.12 (Revision 77245) |
| Kernel | Linux 3.2.0-35-generic-pae |
| Usuario TTY | `smarttv` / `1q2w3E` (también `root`). El prompt `smarttvemulator login:` es el **hostname**, no el usuario. |
| Guest control (VBox 7 → run en el guest) | **No listo** (`guest execution service is not ready`) |
| Graphics Mode (facility) | A veces active; el hint 7.2 igual no redimensiona con GA 4.1 |

ISO 7.2 del host: paquete `virtualbox-guest-additions-iso`, montado en el IDE.

**No hace falta instalar las Additions 7.2** si el emulador ya se ve completo. El kernel 3.2 casi seguro **no compila** `vboxvideo` 7.2. Forzarlas puede romper el driver 4.1 que sí pinta.

Si se quiere intentar a mano: en la VM, montar el CD y `sudo ./VBoxLinuxAdditions.run` (hace falta `build-essential` y headers 3.2, que el OVA suele no traer).

## App Legacy Player

El emulador lista widgets en `Apps/<Nombre>/` (`config.xml` + `widget.info`).

```bash
npm run build
npm run widget
bash scripts/sync-samsung-emulator-app.sh
bash scripts/setup-samsung-emulator.sh   # solo si hay que reimportar o reaplicar config (apaga la VM)
bash scripts/run-samsung-emulator.sh
```

En la ventana **2013 SmartTV Emulator** (no el menú File/Machine de VirtualBox):

1. Esperar el splash Samsung SMART TV.
2. **Open App** (no basta con marcar la fila) → **LegacyPlayer** → **Open** (**Refresh** si no aparece).
3. Perfil `samsung-orsay`, campo **URL** + **Cargar**, panel debug.
4. Flechas = foco; Enter = botón; teclas media = seek. Return llama `sendReturnEvent`.

**Stop** cierra la app.

El visor de logs del emulador muestra **`alert()`**, no `console.log`. El widget manda el arranque y los errores con `alert`. En pantalla aparece el panel **Debug Legacy Player**.

La franja gris de URL está **fuera** del `#player` (si se superpone, Maple no deja clicar). El **mouse no llega al widget** en el emulador 4.1: usar el mando de la derecha.

### D-pad y foco en el emulador 4.1

El mando lateral **sí** mueve LOC / LAN / NAT / Cargar / URL y los botones del player (bloque amarillo). **Enter** confirma; **rojo** = LAN, **verde** = NAT. En debug debe aparecer `key` y el código.

No funcionaba porque Maple entrega el D-pad al `<a id="lp-key-anchor">` (y a `body onkeydown` / `window.event`), no a `document`. Además el mando usa códigos Orsay (`29460` / `29443` / `4` / `5`), no 38/13 de PC. Hacer `focus()` en el botón amarillo sacaba el ancla; las teclas se perdían y no había log `key`. El parche: handler en el ancla y en `body`, clase `.lp-focused` sin robar el foco del ancla, relleno amarillo (Maple ignora `outline`). Relato completo: [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md#d-pad-y-foco-por-qué-fallaba-y-el-parche).

## Video HTTP en el emulador (hallazgo)

Comprobado en el OVA **2013 Smart TV Emulator** (guest `smarttv`, widget en `file:///home/smarttv/Apps/LegacyPlayer/`, NIC VirtualBox **NAT**).

El widget **sí abre** (`sendReadyEvent`, polyfills, tech `orsay`, SEF `1.113`). El plano de video **no**.

| Log | Qué significa |
|-----|----------------|
| `tech orsay` / `orsay plugin SEF 1.113` | El plugin Samsung está instanciado |
| `orsay InitPlayer http://10.0.2.2:3080/media/video.mp4` | URL HTTP (no usar `file:///home/smarttv/Apps/...`: el player no lee el shared folder) |
| `orsay InitPlayer ret 1` y `StartPlayback ret 1` | El plugin **aceptó** la URL y el play; **no** implica que haya frames |
| `orsay http probe 0` | `XMLHttpRequest` desde el widget `file://` hacia `http://10.0.2.2:3080` termina en **status 0**. En Maple eso es habitual (origen cruzado / `file://`). **No prueba** que el plugin carezca de red: el XHR y el plano SEF no usan el mismo camino |
| `orsay http probe 200` | Maple **sí** llegó al MP4 (HEAD). El player de hardware **no** usa ese XHR |
| `orsay event -50000 E0003` | El EMP rechazó el stream (~10 s). No hay eventos `7` / `9` / `13` |
| Sin `orsay event` 7 / 9 / 13 | No llegaron callbacks de stream/render/tiempo: no hay reproducción observable |
| Centro negro + barra de controles | HTML (barra, debug, URL) se pinta; el video de hardware no |

Conclusiones:

1. **`file://` del Apps compartido no sirve** para el plugin. Hay que HTTP.
2. El servidor del host debe hablar **HTTP Range (`206`)**; `python -m http.server` no alcanza. Usar `node scripts/serve-orsay-media.js` (puerto **3080**, `0.0.0.0`). Comprobar en el host: `curl -I -H 'Range: bytes=0-1023' http://127.0.0.1:3080/media/video.mp4`.
3. **`10.0.2.2`** es el host visto desde un guest NAT. `http probe 0` no invalida esa IP; si el plugin sigue sin frames, probar la IP LAN del host (Wi‑Fi/Ethernet), p. ej. `http://192.168.x.x:3080/media/video.mp4`. `sync-samsung-emulator-app.sh` escribe `http-bases.js` (gitignored; plantilla `http-bases.example.js`) y el `index.html` muestra la LAN en el estado.
4. El MP4 de prueba conviene **H.264 Baseline + AAC** (`faststart`). Perfil Main a menudo no decodifica en 2012.
5. El `<object>` SEF debe ir a **0×0**; el recuadro lo da `SetDisplayArea` (si el object llena 1280×600 puede tapar el plano). Fondo HTML **transparente** (`widget.info` Alpha Blending = Yes) para no tapar el video con negro opaco.
6. El fallback **`<video>` HTML5 está desactivado** cuando hay SEF/PLAYER: Maple no lo pinta y tapaba el plano. En TV 2012 física no hay HTML5 video fiable.

Campo **URL** + **Cargar** en el widget: no hace falta dejar fija `10.0.2.2`. También `?src=`.

`npm run emulator:run` sincroniza la app y levanta el servidor Range en 3080.

## Video en el emulador 4.1 (EMP)

Comprobado en octubre 2026 (OVA **2013 Smart TV Emulator**, VirtualBox 7, widget `LegacyPlayer`). **El plano MP4 no se puede arreglar desde el widget.**

### Qué sí funciona

- App: `sendReadyEvent`, polyfills `orsay`, tech `orsay`, SEF **1.113**.
- D-pad: foco amarillo, LAN / NAT / LOC / Cargar / URL.
- Red guest: DHCP en **`eth1`** (no `eth0`). Maple hace HEAD HTTP (`probe 200`) a NAT (`10.0.2.2:3080`), LAN (`http://<IP-LAN-del-host>:3080`) y **LOC** (`http://127.0.0.1:8080/media/video.mp4`).
- Servidor Range en el host (`scripts/serve-orsay-media.js`, puerto **3080**). Servidor Range **dentro del guest** (`samsung/orsay/guest-http.py`, puerto **8080**), arrancado por `guest-net.sh` vía `/etc/rc.local`.
- MP4 de prueba: H.264 **Baseline** + AAC, `faststart` (`media/video.mp4`).

### Qué no funciona

`InitPlayer` / `StartPlayback` **ret 1** y pantalla negra. A los ~10 s: `orsay event -50000 E0003 E0003` (repetido). Nunca llegan eventos `7` / `9` / `13`.

En `/tmp/legacy-player-media-http.log` el player **no hace GET Range (206)**. Solo HEAD de Maple (`SmartTV Safari`). Los GET `ua=-` de octubre eran el `<video>` HTML5 (luego desactivado). El EMP no pide el archivo ni al host ni a `127.0.0.1:8080`.

En el visor del emulador: `CBrokerProxyEmp` → `127.0.0.1:42390 Connection refused`. El proceso que decodifica y pinta **no está escuchando**. El JS del plugin contesta 1; no hay tubo de video.

### Qué se descartó

| Hipótesis | Resultado |
|-----------|-----------|
| Certificados / HTTPS | El clip es HTTP; no aplica |
| Firewall / NAT / LAN | Maple HEAD 200; Python del guest llegó a `/health` |
| `file://` en la carpeta compartida Apps | El player no lee vboxsf |
| MP4 Main / bitrate bajo | Se pasó a Baseline ~800 kb/s + AAC estéreo |
| HTML5 tapando el plano | Fallback desactivado con SEF |
| `StartPlayback` sin `0` / retry 1,5 s | Sigue `E0003` |
| AC97 muted / resolución VBox 1366×661 | Ruido de audio/display, no del MP4 |
| URL solo en el host | **LOC** en el guest: mismo `E0003` |

### TTY (`Ctrl+Alt+F2`)

Usuario **`smarttv`**, clave **`1q2w3E`**. El prompt muestra el hostname `smarttvemulator`.

**Ctrl+Alt+F2 mata X y el EMP.** Tras F7 el escritorio vuelve; el decoder no. Mensajes típicos: `XIO error 11`, `Server is already active` (`/tmp/.X0-lock`). Una sola vez:

```bash
sh /home/smarttv/Apps/LegacyPlayer/guest-net.sh
sudo reboot
```

Eso deja `eth1` en DHCP y arranca `guest-http.py`. **No volver a F2.** El log VirtualBox **AC97 muted** es el mixer al boot, no el MP4.

Si tras un reboot **sin TTY** sigue `42390` refused y `E0003` en LOC/LAN/NAT, el OVA en VirtualBox 7 no levanta EMP.

### Log HTTP del host

Cada GET/HEAD a 3080 queda en `/tmp/legacy-player-media-http.log` (IP de origen, Range, User-Agent). Si al pulsar **LAN** / **NAT** no aparece una línea nueva, **el guest no está tocando el puerto 3080**. LOC no pasa por este log (el GET iría a `:8080` dentro de la VM).

```bash
tail -f /tmp/legacy-player-media-http.log
curl -sS http://127.0.0.1:3080/health
```

Abrir 3080 en firewalld (zona `block` por defecto y `home` en `lo`):

```bash
sudo firewall-cmd --zone=home --add-port=3080/tcp
sudo firewall-cmd --zone=block --add-port=3080/tcp
```

## Próximos pasos

El emulador 4.1 **ya no es el cuello de botella del widget** (abre, D-pad, HTTP). **No seguir iterando URL / codec / Range ahí:** el EMP no pinta.

1. **TV UN40ES6800 (prioridad).** Sideload del ZIP Orsay (`npm run widget` → `dist/widgets/orsay`, `config.xml` en la raíz). Smart Hub en modo desarrollador. Guía: [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md).
2. **HTTP LAN en la TV**, no `file://` ni `10.0.2.2`. En la PC: `node scripts/serve-orsay-media.js` (puerto **3080**, Range 206). Abrir 3080 en el firewall. URL del campo: `http://<IP-LAN-de-la-PC>:3080/media/video.mp4`.
3. **Códec en el equipo:** partir de H.264 Baseline o Main, AAC-LC, MP4 progresivo, `faststart`. Validar bitrate/resolución en el UN40 (1080p puede ir justo de RAM). Ver [TRANSCODING.md](./TRANSCODING.md).
4. **Criterio de éxito en TV:** eventos `7` / `9` / `13` (o tiempo que avanza) y frames visibles. `InitPlayer ret 1` solo no basta. Si hay `E0003` en hardware, entonces sí revisar URL, Range y perfil H.264.
5. **Leer UA y firmware** en el equipo y anotarlos en [DEVICE-PROFILES.md](./DEVICE-PROFILES.md#samsung-un40es6800).
6. **No hace falta** otro giro en VirtualBox (otro OVA, Tizen Studio, HTML5, TTY) para “ver el azul”. Tizen no emula Maple. Un SDK 3.5 / host Windows de 2013 no está en el alcance.
7. Tras la TV: Android 4.4+ e IE8 reales (siguen pendientes).

## Terminal en la VM (ifconfig / wget)

Solo para DHCP o `guest-net.sh` **una vez**. F2 mata el EMP; después hay que `sudo reboot`, no F7.

El visor **2013 SmartTV Emulator** no es una consola. La red se mira en el Ubuntu del guest:

1. Clic en la ventana de VirtualBox para que capture teclado.
2. **Ctrl+Alt+F2** (o F1) con el foco en la VM.
3. En `smarttvemulator login:` el usuario es **`smarttv`** (no `smarttvemulator`). Clave **`1q2w3E`**. `root` usa la misma clave.
4. Comandos:

```bash
/sbin/ifconfig -a
sudo dhclient eth1
ping -c 2 10.0.2.2
python -c "import urllib; print urllib.urlopen('http://10.0.2.2:3080/health').read()"
```

5. Volver al emulador: **Ctrl+Alt+F7** (o F8) / Host+F7.

Si `ifconfig` no muestra `inet addr` en `eth1` (en este OVA no hay `eth0`): `sudo dhclient eth1` (clave `1q2w3E`). `wget` suele no estar; usar `python`/`curl`.

Volver al TTY gráfico: **Ctrl+Alt+F7**. Si ya corriste `guest-net.sh`, preferí **reboot** en vez de F7: F7 no revive el EMP.

## Qué prueba y qué no

- Sí: widget Orsay, D-pad, bundle ES5, polyfills `orsay`, HEAD HTTP (NAT/LAN/LOC), servidor Range en host y en guest.
- No (emulador): **frames MP4** — EMP caído (`E0003`, `42390` refused). Ver [EMP](#video-en-el-emulador-41-emp).
- No: Tizen, YouTube 1080p fiable, firmware/UA reales del UN40ES6800 (hace falta la TV).

## Problemas frecuentes

| Síntoma | Causa | Qué hacer |
|---------|--------|-----------|
| `VERR_VMX_MSR_ALL_VMX_DISABLED` | VT-x/AMD-V off en BIOS | Activar en firmware; `--hwvirtex on` |
| UI recortado / “medio emulador” / título `2013 SmartTV Emul` | Guest en **640×480** (Automatic + 12 MB VRAM) | Apagar VM; 64 MB; Hint **1280×800**; VBoxVGA; CustomVideoMode; arrancar de nuevo. **View → Scaled Mode** solo estira, no muestra el resto del UI |
| Hint en Display no se puede editar | Maximum Guest Screen Size = Automatic | Pasar a **Hint** |
| Cambios de Display no hacen efecto | VM estaba **running** | Power off, aplicar, start |
| Open App vacío | Shared folder o app sin `widget.info` | `sync-samsung-emulator-app.sh` + **Refresh** |
| Open App no abre / splash eterno | Falta `sendReadyEvent()` | El `index.html` Orsay debe cargar `$MANAGER_WIDGET/Common/API/Widget.js` y llamar `sendReadyEvent` en `onload` |
| Solo se ve el panel debug / negro, log `load native` | Maple no reproduce `<video>` HTML5 | Rebuild con tech `orsay` (plugin SEF/PLAYER). Stop → Refresh → Open. En el log debe aparecer `tech orsay` y `orsay InitPlayer` |
| Plugin SEF + `file:///home/smarttv/Apps/...` y negro | El player nativo no lee el shared folder | En emulador no hay frames igual. En TV: HTTP Range LAN |
| `InitPlayer`/`StartPlayback` **ret 1** y pantalla negra | Aceptó la URL; no hay frames | En este OVA: EMP. Ver [EMP](#video-en-el-emulador-41-emp). En TV: LAN + Baseline |
| `orsay event -50000 E0003` (LOC/LAN/NAT) | Decoder EMP ausente o stream inválido | Emulador: caso cerrado. TV: URL HTTP, Range 206, H.264 |
| `orsay http probe 0` | XHR `file://` → `http://10.0.2.2` en Maple | No concluir que NAT esté caído. El plugin no usa ese XHR |
| `orsay http probe 200` y negro | Maple llegó; el EMP no pide GET | No seguir cambiando la URL en el emulador |
| Log del emulador vacío | El visor no lee `console.log` | Usar `alert()`; en el widget ya va el arranque/error. Panel debug en pantalla |
| Pantalla negra | VMSVGA en guest 2013 | **VBoxVGA** |
| VM lenta al abrir la app | RAM baja | **1024 MB** |
| Open App no lista / Cargar no pide el MP4 | Guest no abre TCP a 3080 | Ver [log HTTP](#log-http-del-host). `tail -f /tmp/legacy-player-media-http.log` |
| `XIO error 11` / `.X0-lock` | TTY F2 mató X | `sudo reboot`; no F7 |

## Referencias

- [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md) — ZIP Orsay / `.wgt` Tizen
- [DEVICE-PROFILES.md](./DEVICE-PROFILES.md) — perfil `samsung-orsay` y UN40ES6800
- [TV SDK Download and Release History](https://developer.samsung.com/smarttv/legacy/tools/history.html)
- [TV Extension archive (Tizen)](https://developer.samsung.com/smarttv/develop/tools/tv-extension/archive.html)
- [Samsung Smart TV Legacy Platform](https://developer.samsung.com/smarttv/legacy/overview.html)
