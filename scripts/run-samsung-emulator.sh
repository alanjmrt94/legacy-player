#!/usr/bin/env bash
# Arranca el emulador Samsung Smart TV 4.1 ya importado.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VM_NAME="2013_Smart_TV_Emulator"
APPS_HOST="$ROOT/tools/samsung-sdk-4.1/Samsung_TV_SDK_4_Linux/Apps"

if ! command -v VBoxManage >/dev/null 2>&1; then
	echo "Falta VirtualBox. Instale: sudo apt-get install -y virtualbox virtualbox-qt"
	exit 1
fi

if ! VBoxManage list vms | grep -q "\"$VM_NAME\""; then
	echo "La VM no está importada. Ejecute: bash scripts/setup-samsung-emulator.sh"
	exit 1
fi

# Re-sincronizar app por si hubo rebuild
if [[ -x "$ROOT/scripts/sync-samsung-emulator-app.sh" ]]; then
	bash "$ROOT/scripts/sync-samsung-emulator-app.sh"
fi

# Reafirmar shared folder (por si se movió el repo)
VBoxManage sharedfolder remove "$VM_NAME" --name Apps 2>/dev/null || true
VBoxManage sharedfolder add "$VM_NAME" --name Apps --hostpath "$APPS_HOST" --automount

MEDIA_PORT=3080
MEDIA_PID_FILE="$ROOT/tools/samsung-sdk-4.1/media-http.pid"
if [[ -f "$MEDIA_PID_FILE" ]]; then
	kill "$(cat "$MEDIA_PID_FILE")" 2>/dev/null || true
	rm -f "$MEDIA_PID_FILE"
fi
if command -v node >/dev/null 2>&1; then
	node "$ROOT/scripts/serve-orsay-media.js" >/tmp/legacy-player-media-http.log 2>&1 &
	echo $! > "$MEDIA_PID_FILE"
	echo "HTTP media Range (guest → host): http://10.0.2.2:${MEDIA_PORT}/media/video.mp4"
else
	echo "Falta node: el plugin Orsay necesita HTTP Range en el puerto ${MEDIA_PORT}."
fi

STATE="$(VBoxManage showvminfo "$VM_NAME" --machinereadable | awk -F= '/^VMState=/{gsub(/"/,"",$2); print $2}')"
if [[ "$STATE" == "running" ]]; then
	echo "Ya está en ejecución."
else
	echo "Arrancando $VM_NAME ..."
	if ! VBoxManage startvm "$VM_NAME" --type gui; then
		echo
		echo "No arrancó. Si el error es VERR_VMX_MSR_ALL_VMX_DISABLED:"
		echo "  Active Intel VT-x / AMD-V en la BIOS/UEFI y reinicie."
		echo "  VirtualBox 7 no puede emular este guest sin virtualización por hardware."
		exit 1
	fi
fi

echo
echo "Checklist en el emulador:"
echo "  1. Esperar el splash Samsung SMART TV"
echo "  2. Open App → LegacyPlayer  (Refresh si no aparece)"
echo "  3. MP4 de prueba, perfil samsung-orsay, tvNavigation"
echo "  4. Flechas = foco; Enter = botón; teclas media = seek"
echo "  5. Si se ve a 640x480: apagar la VM y reaplicar setup (docs/SAMSUNG-EMULATOR.md). Hint 1280x800, 64 MB VRAM."
echo
echo "Si Open App no lista LegacyPlayer, revise que exista:"
echo "  $APPS_HOST/LegacyPlayer/config.xml"
echo "  $APPS_HOST/LegacyPlayer/widget.info"
echo "  $APPS_HOST/LegacyPlayer/media/video.mp4"
