# `platforms/samsung/` — widget Smart TV

App instalable en el launcher (Orsay / Tizen). **No** es el emulador ([`emulator/`](../../emulator/)).

| Ruta | Uso |
|------|-----|
| `orsay/` | Maple 2012–2014 (`config.xml`, `index.html`, iconos, helpers guest) |
| `tizen/` | Tizen TV 2.3+ |
| `orsay/http-bases.example.js` | Plantilla NAT/LAN/LOC (versionada) |
| `orsay/http-bases.js` | IP real del host — **gitignored** |

## Versionar

**Sí:** HTML, `config.xml`, iconos, scripts guest, plantilla example.  
**No:** `http-bases.js`.

## Empaquetar

```bash
npm run build && npm run icons && npm run widget
# → dist/widgets/orsay y dist/widgets/tizen (gitignored)
```

Vista previa: `http://localhost:3000/platforms/samsung/orsay/`  
Guías: [docs/SAMSUNG-WIDGET.md](../../docs/SAMSUNG-WIDGET.md), [docs/SAMSUNG-EMULATOR.md](../../docs/SAMSUNG-EMULATOR.md).
