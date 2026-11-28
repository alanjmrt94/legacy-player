# Emulator — SDK Samsung 4.1 (local, no versionado)

Carpeta de **descargas pesadas** del emulador Orsay (~1 GB). Los ZIP/tar **no** van a git.

## Qué va acá

| Archivo | Origen |
|---------|--------|
| `2013_Smart_TV_Emulator_4_1_VB.zip` | [history.html](https://developer.samsung.com/smarttv/legacy/tools/history.html) → SDK 4.1 → Emulator Image |
| `2013_Samsung_TV_SDK_4_1_LNX.tar.gz` | Mismo bloque → IDE for Linux |

```bash
npm run emulator:install
npm run emulator:run
```

Guía: [docs/SAMSUNG-EMULATOR.md](../docs/SAMSUNG-EMULATOR.md).

## Qué no va acá

- Código del **widget** → [`platforms/samsung/`](../platforms/samsung/)
- Paquete listo → `dist/widgets/` (generado, gitignored)
- Extracción del SDK → `emulator/sdk-4.1/` (gitignored)

`emulator/` = toolchain/VM. `platforms/samsung/` = app. No se mezclan.

Antes la extracción vivía en `tools/samsung-sdk-4.1/` (eliminado).
