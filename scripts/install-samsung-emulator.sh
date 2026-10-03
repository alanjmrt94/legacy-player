#!/usr/bin/env bash
# Instalación de cero: VirtualBox + paquetes Samsung SDK 4.1 + VM configurada.
# Uso (desde la raíz del repo):
#   bash scripts/install-samsung-emulator.sh
#   bash scripts/install-samsung-emulator.sh --start
#
# Requiere los ZIP en emulator/ (ver docs/SAMSUNG-EMULATOR.md).
# BIOS: Intel VT-x o AMD-V / SVM activado.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

START=0
for arg in "$@"; do
	if [[ "$arg" == "--start" ]]; then
		START=1
	fi
done

SDK_ROOT="$ROOT/tools/samsung-sdk-4.1"
EMU_DIR="$ROOT/emulator"
ZIP_VB="$EMU_DIR/2013_Smart_TV_Emulator_4_1_VB.zip"
TAR_SDK="$EMU_DIR/2013_Samsung_TV_SDK_4_1_LNX.tar.gz"
OVA="$SDK_ROOT/2013_Smart_TV_Emulator_4_1.ova"

apt_install() {
	if command -v VBoxManage >/dev/null 2>&1 && [[ -f /usr/share/virtualbox/VBoxGuestAdditions.iso ]]; then
		echo "VirtualBox y Guest Additions ISO ya están instalados."
		return 0
	fi
	if ! command -v apt-get >/dev/null 2>&1; then
		echo "Instale VirtualBox a mano y vuelva a ejecutar este script."
		exit 1
	fi
	echo "Instalando virtualbox virtualbox-qt virtualbox-dkms virtualbox-guest-additions-iso ..."
	sudo apt-get update
	sudo DEBIAN_FRONTEND=noninteractive apt-get install -y \
		virtualbox virtualbox-qt virtualbox-dkms virtualbox-guest-additions-iso
}

extract_sdk() {
	mkdir -p "$SDK_ROOT"
	if [[ ! -f "$OVA" ]]; then
		if [[ ! -f "$ZIP_VB" ]]; then
			echo "Falta $ZIP_VB"
			echo "Bájelo de https://developer.samsung.com/smarttv/legacy/tools/history.html"
			echo "(SDK 4.1 → Emulator Image for Virtual Box) y cópielo a emulator/"
			exit 1
		fi
		echo "Extrayendo emulador OVA..."
		unzip -n "$ZIP_VB" -d "$SDK_ROOT"
	fi
	if [[ ! -d "$SDK_ROOT/Samsung_TV_SDK_4_Linux" ]]; then
		if [[ ! -f "$TAR_SDK" ]]; then
			echo "Falta $TAR_SDK"
			echo "Bájelo de https://developer.samsung.com/smarttv/legacy/tools/history.html"
			echo "(SDK 4.1 → IDE for Linux) y cópielo a emulator/"
			exit 1
		fi
		echo "Extrayendo SDK Linux..."
		tar -xzf "$TAR_SDK" -C "$SDK_ROOT"
	fi
	if [[ ! -f "$OVA" ]]; then
		echo "No se encontró el OVA tras extraer $ZIP_VB"
		exit 1
	fi
}

prepare_app() {
	if [[ ! -f "$ROOT/node_modules/uglify-js/bin/uglifyjs" ]] && [[ ! -f "$ROOT/node_modules/.bin/uglifyjs" ]]; then
		npm install
	fi
	npm run build
	npm run widget
	bash "$ROOT/scripts/sync-samsung-emulator-app.sh"
}

apt_install
if ! command -v VBoxManage >/dev/null 2>&1; then
	echo "VBoxManage no está en PATH. Cierre sesión o reinicie y vuelva a ejecutar:"
	echo "  bash scripts/install-samsung-emulator.sh"
	exit 1
fi

extract_sdk
prepare_app
bash "$ROOT/scripts/setup-samsung-emulator.sh"

echo
echo "Instalación lista. VT-x/AMD-V debe estar activo en la BIOS."
echo "Arrancar:  bash scripts/run-samsung-emulator.sh"
echo "           npm run emulator:run"
echo "En el emulador: Open App → LegacyPlayer"

if [[ "$START" -eq 1 ]]; then
	bash "$ROOT/scripts/run-samsung-emulator.sh"
fi
