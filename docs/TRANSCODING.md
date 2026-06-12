# Transcodificación en servidor

Legacy Player está pensado para **dispositivos con capacidades limitadas**. Muchos formatos modernos (MKV, HEVC/H.265, AV1, etc.) no reproducen en Android 4, IE9 o Samsung TV antiguos.

## Recomendación general

Transcodificar en el servidor a formatos ampliamente soportados antes de servir al cliente.

| Dispositivo objetivo | Contenedor | Video | Audio |
|---------------------|------------|-------|-------|
| Android 4 / IE9+ | MP4 | H.264 (Baseline/Main) | AAC |
| Samsung TV antiguo | MP4 | H.264 | AAC |
| Navegadores modernos | MP4 o WebM | H.264 / VP8 | AAC / Vorbis |
| Streaming adaptativo | HLS (.m3u8) | H.264 varias calidades | AAC |

## Ejemplo con FFmpeg

MP4 compatible (H.264 + AAC):

```bash
ffmpeg -i entrada.mkv \
  -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -movflags +faststart \
  salida.mp4
```

HLS para perfil `samsung-tv`:

```bash
ffmpeg -i entrada.mp4 \
  -c:v libx264 -c:a aac \
  -hls_time 6 -hls_list_size 0 \
  -f hls playlist.m3u8
```

## Cuándo usar cada tech en Legacy Player

| Fuente | Tech usada |
|--------|------------|
| `.mp4` local o URL | `native` |
| `.m3u8` | `hls` (hls.js lazy-load o HLS nativo Safari/TV) |
| YouTube | `youtube` |
| Vimeo | `vimeo` |

## Detección de codec en el cliente

Con `features.codecCheck: true` (por defecto), la tech `native` emite el evento `formatunsupported` si `canPlayType` no indica soporte. **No sustituye** la transcodificación: solo avisa al usuario.

## Proxy CORS

URLs de otros dominios pueden fallar por CORS. Opciones:

1. Servir el video desde el mismo origen que la página.
2. Proxy en backend que reenvíe el stream con cabeceras CORS correctas.
3. Descarga previa y entrega como archivo estático.

## Referencias

- [PLAN-DESARROLLO.md](../PLAN-DESARROLLO.md) — Fase 2.4
- [docs/VERSION-0.3.0.md](./VERSION-0.3.0.md)
