# `platforms/` — apps por plataforma

Fuente de empaquetado para dispositivos (no es el emulador ni los demos del browser).

| Ruta | Uso |
|------|-----|
| [`samsung/`](./samsung/) | Widget Orsay + Tizen (versionar; ver su README) |

Futuro posible: `android/` u otros targets, sin mezclar con `emulator/` ni `site/`.

- Emulador SDK/OVA → [`emulator/`](../emulator/)
- Demos en el navegador → [`site/demos/`](../site/demos/)
- Bundles → [`dist/`](../dist/) (`widgets/` gitignored)
