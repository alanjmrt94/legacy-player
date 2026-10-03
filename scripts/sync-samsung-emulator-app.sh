#!/usr/bin/env bash
# Copia dist/widgets/orsay → SDK Apps/LegacyPlayer (carpeta compartida del emulador).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/dist/widgets/orsay"
DEST="$ROOT/tools/samsung-sdk-4.1/Samsung_TV_SDK_4_Linux/Apps/LegacyPlayer"
MEDIA_SRC="$DEST/media/video.mp4"

if [[ ! -f "$ROOT/dist/legacy-player.js" ]]; then
	npm run build
fi
if [[ ! -d "$SRC" ]]; then
	npm run widget
fi

mkdir -p "$DEST"
# Conservar video de prueba si ya existe
KEEP_VIDEO=""
if [[ -f "$MEDIA_SRC" && -s "$MEDIA_SRC" ]]; then
	KEEP_VIDEO="$(mktemp)"
	cp -a "$MEDIA_SRC" "$KEEP_VIDEO"
fi

rm -rf "$DEST"
mkdir -p "$DEST"
cp -a "$SRC"/. "$DEST/"
printf '%s\n' 'Use Alpha Blending? = Yes' 'Screen Resolution = 1280x720' > "$DEST/widget.info"

mkdir -p "$DEST/media"
if [[ -n "$KEEP_VIDEO" ]]; then
	mv "$KEEP_VIDEO" "$DEST/media/video.mp4"
elif [[ ! -f "$DEST/media/video.mp4" || ! -s "$DEST/media/video.mp4" ]]; then
	echo "Generando media/video.mp4 de prueba (H.264 Baseline)..."
	ffmpeg -y -f lavfi -i testsrc=size=640x360:rate=25 -f lavfi -i sine=f=440:d=8 \
		-t 8 -c:v libx264 -profile:v baseline -level 3.0 -pix_fmt yuv420p -b:v 800k \
		-c:a aac -b:a 96k -ac 2 -ar 44100 -shortest -movflags +faststart \
		"$DEST/media/video.mp4" >/dev/null 2>&1
fi

echo "App sincronizada: $DEST"
LAN_IP="$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{for (i = 1; i <= NF; i++) if ($i == "src") { print $(i + 1); exit }}')"
if [[ -z "$LAN_IP" ]]; then
	LAN_IP="192.168.x.x"
	echo "No se detectó IP LAN; reemplace 192.168.x.x en el campo URL del widget."
fi
cat > "$DEST/http-bases.js" <<EOF
window.LegacyOrsayNatSrc = 'http://10.0.2.2:3080/media/video.mp4';
window.LegacyOrsayLanSrc = 'http://${LAN_IP}:3080/media/video.mp4';
window.LegacyOrsayLocalSrc = 'http://127.0.0.1:8080/media/video.mp4';
EOF
echo "HTTP NAT:  http://10.0.2.2:3080/media/video.mp4"
echo "HTTP LAN:  http://${LAN_IP}:3080/media/video.mp4"
echo "HTTP LOC:  http://127.0.0.1:8080/media/video.mp4"
ls -lh "$DEST/config.xml" "$DEST/index.html" "$DEST/widget.info" "$DEST/dist/legacy-player.js" "$DEST/media/video.mp4"
