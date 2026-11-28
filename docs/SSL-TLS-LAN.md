# SSL/TLS y red local (IE8 / Samsung Orsay)

Complementa [TRANSCODING.md](./TRANSCODING.md) (códecs y ejemplos de proxy).  
Objetivo: reproducir en TV/IE8 aunque el cliente **no** negocie TLS moderno.

---

## Lo que JavaScript no puede hacer

- Renovar certificados en el cliente
- Forzar TLS 1.2 en IE8 / Maple
- Ignorar errores de certificado desde `XMLHttpRequest` o `<video src="https://…">`

La solución viable es **terminar TLS fuera del TV** (HTTP en LAN o proxy).

---

## Arquitectura típica

```
Samsung TV / IE8
  Legacy Player (perfil samsung-orsay / ie8)
       │  http://192.168.x.x  (sin TLS viejo)
       ▼
Servidor LAN (nginx / Node)
  · Sirve dist/ + estáticos
  · Proxy /media/* → origen HTTPS (TLS moderno)
  · Opcional: resolución YouTube → URL MP4
```

---

## Estrategias

| Estrategia | Descripción | Uso |
|------------|-------------|-----|
| **HTTP en LAN** | App y videos en `http://IP-LAN/…` | **Principal para Orsay** |
| **Proxy inverso** | nginx/PC: HTTPS origen → HTTP hacia TV | Producción |
| **Proxy de medios** | `GET /proxy?url=…` con whitelist de hosts | CDN / YouTube-derived MP4 |
| **Descarga previa** | MP4 ya en el servidor LAN | Máxima fiabilidad |
| **CA interna en TV** | Instalar cert en firmware | Raro / a menudo imposible |

Orsay: preferir HTTP + Range (`scripts/serve-orsay-media.js`, puerto 3080). Ver [SAMSUNG-WIDGET.md](./SAMSUNG-WIDGET.md) y [DEVICE-PROFILES.md](./DEVICE-PROFILES.md).

---

## Config deseable (backlog)

Pendiente de implementar en código (ver plan.pending):

```javascript
config: {
  media: {
    baseUrl: 'http://<LAN_IP>/media/',
    proxyUrl: 'http://<LAN_IP>/proxy',
    allowHttpLan: true,
    trustedHosts: ['<LAN_IP>']
  }
}
```

- `LegacyUtils.resolveMediaUrl(src, config)` — reescritura según base/proxy
- Script opcional `scripts/lan-proxy-server.js` con whitelist (evitar open proxy)

Ejemplos nginx/Node ya esbozados en [TRANSCODING.md](./TRANSCODING.md#proxy-cors-y-lan).

---

## Casos de prueba

| Caso | Entrada | Esperado |
|------|---------|----------|
| MP4 LAN | `http://IP/a.mp4` | Reproduce en Orsay / IE9+ |
| MP4 vía proxy | proxy → CDN HTTPS | TV solo habla HTTP con el proxy |
| HTTPS directo desde TV vieja | URL https moderna | Puede fallar; documentar → usar proxy |
| YouTube en Orsay | iframe / API | No fiable; priorizar MP4 LAN |

---

## Referencias

- [TRANSCODING.md](./TRANSCODING.md)
- [TESTING-IE-LEGACY.md](../.cursor/docs/TESTING-IE-LEGACY.md)
- [plan.pending.md](../.cursor/plans/plan.pending.md)
