# Legacy Player v1.3.0

**Fecha:** 2026-11-28  
**Tipo:** minor — layout del repo, tooling y deuda P2 de software

## Resumen

Reorganización del árbol (`site/`, `platforms/samsung/`, `emulator/`), política `dist/` con `check:dist`, fixes Orsay/D-pad en tests, demos con media estable y upgrade de tooling (Playwright, uglify-js 3, Testem 3).

## Layout

| Antes | Ahora |
|-------|--------|
| `examples/` | `site/demos/` |
| `samsung/` | `platforms/samsung/` |
| `tools/samsung-sdk-4.1/` | `emulator/sdk-4.1/` (gitignored) |
| `index.html` / `sw.js` / `favicon` en raíz | `site/` (+ redirect en raíz) |
| Notas VERSION / audits en `docs/` | `.cursor/docs/` |

## Software

- Orsay: play gated a eventos plugin 9/7; mensaje UX sin fallback HTML5 engañoso
- Tests Node Orsay/D-pad + specs browser Samsung
- `npm run check:dist`; Playwright runner primario en CI
- uglify-js 3 con `--ie`; Testem ~3.x; Node engines alineados a 20.19+ / 22.12+ / 24+ / 26+
- URLs de demo: clip H.264 en test-videos.co.uk (Peach/GTV caídos)

## Pendiente

Hardware TV/Android/IE8 y secrets CI → [plan.pending.md](../../plans/plan.pending.md)

## Referencias

- [CHANGELOG.md](../../../CHANGELOG.md)
- [docs/PLAN-DESARROLLO.md](../../../docs/PLAN-DESARROLLO.md)
- [docs/DIST.md](../../../docs/DIST.md)
