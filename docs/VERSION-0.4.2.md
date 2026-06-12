# Legacy Player v0.4.2 — Playlist en controles

**Fecha:** junio 2026  
**Estado:** Parche de playlist

## Problema

Los botones «Anterior» / «Siguiente» estaban fuera del reproductor (panel demo) y no quedaba claro que navegan la **lista del player**. Al avanzar, el siguiente video cargaba en pausa (sobre todo YouTube → YouTube con `loadVideoById`).

## Solución

- Botones **◀ / ▶** y contador **1 / N** integrados en `LegacyUIControls`
- `playlist.playOnAdvance: true` — reproduce al cambiar de pista (next/prev/fin de video)
- Limpieza de listeners al cambiar de tech; vaciado del stage entre techs
- API `currentPlaylistItem()`
- Atajos **Shift+← / Shift+→** para lista
- Demo: playlist de 2 videos YouTube; botones externos del panel eliminados

Ver [VERSION-0.5.0.md](./VERSION-0.5.0.md) para Fase 4 y tests en navegador.
