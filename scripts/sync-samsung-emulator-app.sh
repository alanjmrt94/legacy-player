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
	echo "Generando media/video.mp4 de prueba (H.264 Main)..."
	ffmpeg -y -f lavfi -i color=c=blue:s=640x360:d=8 -f lavfi -i sine=f=440:d=8 \
		-c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p \
		-c:a aac -b:a 96k -shortest -movflags +faststart \
		"$DEST/media/video.mp4" >/dev/null 2>&1
fi

echo "App sincronizada: $DEST"
ls -lh "$DEST/config.xml" "$DEST/index.html" "$DEST/widget.info" "$DEST/dist/legacy-player.js" "$DEST/media/video.mp4"
