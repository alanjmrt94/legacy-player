# Emulador Samsung Smart TV 4.1 (Orsay / 2012–2013)

Guía para probar Legacy Player con el **SDK Legacy 4.1** y el OVA **2013 Smart TV Emulator** en **VirtualBox 7.2** (host Linux). No sustituye una TV física (UN40ES6800). El emulador de **Tizen Studio** no sirve para esta generación.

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
| Usuario | `smarttv` / `password` |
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
3. Perfil `samsung-orsay`, panel debug en pantalla, `media/video.mp4`.
4. Flechas = foco; Enter = botón; teclas media = seek. Return llama `sendReturnEvent`.

**Stop** cierra la app.

El visor de logs del emulador muestra **`alert()`**, no `console.log`. El widget manda el arranque y los errores con `alert`. En pantalla aparece el panel **Debug Legacy Player**.

## Qué prueba y qué no

- Sí: widget Orsay, D-pad, bundle ES5, MP4 local, polyfills `orsay`.
- A medias: FPS y RAM (es Ubuntu, no el SoC MStar).
- No: Tizen, YouTube 1080p fiable, firmware real del UN40ES6800.

## Problemas frecuentes

| Síntoma | Causa | Qué hacer |
|---------|--------|-----------|
| `VERR_VMX_MSR_ALL_VMX_DISABLED` | VT-x/AMD-V off en BIOS | Activar en firmware; `--hwvirtex on` |
| UI recortado / “medio emulador” / título `2013 SmartTV Emul` | Guest en **640×480** (Automatic + 12 MB VRAM) | Apagar VM; 64 MB; Hint **1280×800**; VBoxVGA; CustomVideoMode; arrancar de nuevo. **View → Scaled Mode** solo estira, no muestra el resto del UI |
| Hint en Display no se puede editar | Maximum Guest Screen Size = Automatic | Pasar a **Hint** |
| Cambios de Display no hacen efecto | VM estaba **running** | Power off, aplicar, start |
| Open App vacío | Shared folder o app sin `widget.info` | `sync-samsung-emulator-app.sh` + **Refresh** |
| Open App no abre / splash eterno | Falta `sendReadyEvent()` | El `index.html` Orsay debe cargar `$MANAGER_WIDGET/Common/API/Widget.js` y llamar `sendReadyEvent` en `onload` |
| Log del emulador vacío | El visor no lee `console.log` | Usar `alert()`; en el widget ya va el arranque/error. Panel debug en pantalla |
| Pantalla negra | VMSVGA en guest 2013 | **VBoxVGA** |
| VM lenta al abrir la app | RAM baja | **1024 MB** |
| `guestcontrol` falla | GA 4.1 + host 7.2 | Normal; no usar para automatizar el guest |

## Referencias

- [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md) — ZIP Orsay / `.wgt` Tizen
- [DEVICE-PROFILES.md](./DEVICE-PROFILES.md) — perfil `samsung-orsay` y UN40ES6800
- [TV SDK Download and Release History](https://developer.samsung.com/smarttv/legacy/tools/history.html)
- [TV Extension archive (Tizen)](https://developer.samsung.com/smarttv/develop/tools/tv-extension/archive.html)
- [Samsung Smart TV Legacy Platform](https://developer.samsung.com/smarttv/legacy/overview.html)
