#!/usr/bin/env bash
# Importa el OVA (si falta) y deja la VM con la config comprobada.
# De cero (paquetes + ZIP + app + VM):  bash scripts/install-samsung-emulator.sh
# Solo reaplicar config (VM apagada):    bash scripts/setup-samsung-emulator.sh
# Arrancar:                              bash scripts/run-samsung-emulator.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK_ROOT="$ROOT/tools/samsung-sdk-4.1"
OVA="$SDK_ROOT/2013_Smart_TV_Emulator_4_1.ova"
APPS_HOST="$SDK_ROOT/Samsung_TV_SDK_4_Linux/Apps"
VM_NAME="2013_Smart_TV_Emulator"

if ! command -v VBoxManage >/dev/null 2>&1; then
	echo "Falta VirtualBox (VBoxManage)."
	echo "Instale con:"
	echo "  sudo apt-get install -y virtualbox virtualbox-qt"
	echo "Luego vuelva a ejecutar: $0"
	exit 1
fi

if [[ ! -f "$OVA" ]]; then
	echo "No se encuentra $OVA"
	echo "Extraiga 2013_Smart_TV_Emulator_4_1_VB.zip en tools/samsung-sdk-4.1/"
	exit 1
fi

if [[ ! -d "$APPS_HOST/LegacyPlayer" ]]; then
	echo "Falta la app LegacyPlayer en Apps/. Ejecute primero:"
	echo "  npm run build && npm run widget"
	echo "  bash scripts/sync-samsung-emulator-app.sh"
	exit 1
fi

if VBoxManage list vms | grep -q "\"$VM_NAME\""; then
	echo "VM ya importada: $VM_NAME"
else
	echo "Importando $OVA ..."
	VBoxManage import "$OVA" --vsys 0 --vmname "$VM_NAME"
fi

VBoxManage controlvm "$VM_NAME" poweroff 2>/dev/null || true
sleep 1

# La OVA trae SharedFolder Apps → D:\Share\Apps (Windows). Reasignar al host Linux.
VBoxManage sharedfolder remove "$VM_NAME" --name Apps 2>/dev/null || true
VBoxManage sharedfolder add "$VM_NAME" --name Apps --hostpath "$APPS_HOST" --automount

# Config documentada en docs/SAMSUNG-EMULATOR.md
VBoxManage modifyvm "$VM_NAME" --memory 1024 --cpus 1 --pae on
VBoxManage modifyvm "$VM_NAME" --vram 64 --graphicscontroller vboxvga --accelerate3d off
VBoxManage modifyvm "$VM_NAME" --hwvirtex on --nested-hw-virt on
VBoxManage modifyvm "$VM_NAME" --clipboard-mode bidirectional
VBoxManage setextradata "$VM_NAME" GUI/AutoresizeGuest true
VBoxManage setextradata "$VM_NAME" GUI/MaxGuestResolution 1280x800
VBoxManage setextradata "$VM_NAME" GUI/LastGuestSizeHint "1280,800"
VBoxManage setextradata "$VM_NAME" GUI/Scale false
VBoxManage setextradata "$VM_NAME" GUI/ScaleFactor 1
VBoxManage setextradata "$VM_NAME" "CustomVideoMode1" "1280x720x32"
VBoxManage setextradata "$VM_NAME" "CustomVideoMode2" "1280x800x32"
VBoxManage setextradata "$VM_NAME" "CustomVideoMode3" "1920x1080x32"

GA_ISO="/usr/share/virtualbox/VBoxGuestAdditions.iso"
if [[ -f "$GA_ISO" ]]; then
	VBoxManage storageattach "$VM_NAME" --storagectl IDE --port 1 --device 0 --type dvddrive --medium "$GA_ISO" 2>/dev/null || true
fi

echo
echo "Listo."
echo "  VM:   $VM_NAME"
echo "  Apps: $APPS_HOST  (carpeta compartida 'Apps')"
echo "  App:  Apps/LegacyPlayer"
echo
echo "Arranque: bash scripts/run-samsung-emulator.sh"
echo "En el emulador: Open App → LegacyPlayer"
