# Transcodificación en servidor

Legacy Player está pensado para **dispositivos con capacidades limitadas**. Muchos formatos modernos (MKV, HEVC/H.265, AV1, VP9-only, etc.) no reproducen en Android 4, IE9 o Samsung TV antiguos.

## Recomendación general

Transcodificar en el servidor a formatos ampliamente soportados **antes** de servir al cliente. El reproductor no transcodifica en el navegador.

| Dispositivo objetivo | Contenedor | Video | Audio | Notas |
|---------------------|------------|-------|-------|-------|
| Android 4 / IE9+ | MP4 | H.264 Baseline/Main | AAC-LC | `faststart` obligatorio para streaming |
| Samsung TV antiguo (Orsay) | MP4 | H.264 Main @ level 3.1 | AAC | Evitar B-frames agresivos |
| Navegadores modernos | MP4 o WebM | H.264 / VP8 | AAC / Vorbis | WebM opcional en `minimal` |
| Streaming adaptativo | HLS (.m3u8) | H.264 varias calidades | AAC | Tech `hls` (hls.js lazy o nativo Safari) |

## Ejemplo con FFmpeg

### MP4 compatible (H.264 + AAC)

```bash
ffmpeg -i entrada.mkv \
  -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p \
  -c:a aac -b:a 128k -ac 2 \
  -movflags +faststart \
  salida.mp4
```

`-movflags +faststart` mueve el `moov` atom al inicio para que `<video>` pueda reproducir sin descargar el archivo completo.

### Varias calidades (manual)

```bash
ffmpeg -i entrada.mp4 -vf scale=-2:360  -c:v libx264 -profile:v baseline -b:v 800k  -c:a aac -b:a 96k  -movflags +faststart salida_360p.mp4
ffmpeg -i entrada.mp4 -vf scale=-2:720  -c:v libx264 -profile:v main     -b:v 2500k -c:a aac -b:a 128k -movflags +faststart salida_720p.mp4
```

En Legacy Player puede exponerse una playlist con distintas URLs MP4 o un único HLS.

### HLS para perfil `samsung-tv`

```bash
ffmpeg -i entrada.mp4 \
  -c:v libx264 -profile:v main -level 3.1 -c:a aac \
  -hls_time 6 -hls_list_size 0 -hls_segment_filename 'seg_%03d.ts' \
  -f hls playlist.m3u8
```

Activar tech `hls` en config:

```javascript
features: { hls: true },
techOrder: ['native', 'hls', 'youtube']
```

## Cuándo usar cada tech

| Fuente | Tech | Requisito previo |
|--------|------|------------------|
| `.mp4` local o URL | `native` | Transcodificar a H.264/AAC |
| `.m3u8` | `hls` | Segmentos H.264 + playlist válida |
| YouTube | `youtube` | Sin transcodificación (CDN YouTube) |
| Vimeo / Dailymotion | `vimeo` / `dailymotion` | Sin transcodificación |
| IE8 + MP4 local | `flash` | Flash Player + `features.swf` |

## Detección de codec en el cliente

Con `features.codecCheck: true` (por defecto), la tech `native` emite `formatunsupported` si `canPlayType` no indica soporte.

```javascript
player.on('formatunsupported', function(e) {
  console.log('Codec no soportado:', e.detail && e.detail.mime);
});
```

**No sustituye** la transcodificación: solo avisa al usuario.

## Proxy CORS y LAN

Estrategia TLS/HTTP fuera del TV: [SSL-TLS-LAN.md](./SSL-TLS-LAN.md).

| Problema | Solución |
|----------|----------|
| Video en otro dominio sin CORS | Proxy backend mismo origen |
| TV sin acceso a internet | Servir MP4 en LAN (`site/demos/samsung-tv-lan-demo.html`) |
| Config JSON cross-domain en IE8 | `LegacyUtils.loadJson` usa `XDomainRequest` cuando aplica (v0.9.0+) |

### MP4 por HTTP en la LAN (Orsay antiguo)

Maple (incluido el UN40ES6800) reproduce mejor un MP4 progresivo en la misma red que un archivo remoto o `file://`.

```text
http://<LAN_IP>:3000/site/demos/samsung-tv-lan-demo.html?src=http://<LAN_IP>:3000/site/demos/video.mp4
```

O, ya empaquetado, el widget busca `media/video.mp4` junto al `index.html` (`?src=` lo reemplaza).

Requisitos:

- URL **http** (muchos firmware Orsay no piden HTTPS y fallan con TLS moderno)
- Mismo origen que la página, o la IP de la LAN indicada arriba
- H.264 + AAC, `faststart`, sin HEVC
- El contenedor tiene que empezar a reproducir antes de bajar el archivo completo (`-movflags +faststart`)

```bash
ffmpeg -i entrada.mkv \
  -c:v libx264 -profile:v main -level 4.0 -pix_fmt yuv420p \
  -c:a aac -b:a 128k -ac 2 \
  -movflags +faststart \
  video.mp4
```

`level 4.0` cubre 1080p; si el equipo se queda en pantalla negra, baje a `level 3.1` y 720p.

### Proxy nginx (ejemplo)

```nginx
location /media/ {
  proxy_pass https://cdn.ejemplo.com/videos/;
  add_header Access-Control-Allow-Origin *;
}
```

### Node (ejemplo mínimo)

Validar host contra una whitelist (`trustedHosts`); no exponer un open proxy.

```javascript
app.get('/proxy/video', function(req, res) {
  var url = req.query.url;
  // TODO: permitir solo hosts en trustedHosts antes de reenviar
  request(url).pipe(res);
});
```

## Flujo recomendado en producción

```mermaid
flowchart LR
  Upload[Subida MKV/HEVC] --> Transcode[FFmpeg H.264/AAC]
  Transcode --> MP4[MP4 faststart]
  Transcode --> HLS[Opcional HLS]
  MP4 --> CDN[CDN / mismo origen]
  HLS --> CDN
  CDN --> Player[Legacy Player native/hls]
```

## Referencias

- [docs/BUNDLE-SIZE.md](./BUNDLE-SIZE.md) — peso del player vs Video.js
- [docs/DEVICE-PROFILES.md](./DEVICE-PROFILES.md) — perfiles por dispositivo
- [CHANGELOG.md](../CHANGELOG.md) — Fase 2.4
